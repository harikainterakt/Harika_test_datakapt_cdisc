import { db } from "./db";
import { edmSystems, odmStudies, odmForms, odmFields, odmSyncHistory } from "@shared/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import xml2js from "xml2js";
import crypto from "crypto";

export interface OdmImportOptions {
  studyId: string;
  odmXml: string;
  mapToCdash?: boolean;
  validateStructure?: boolean;
}

export interface OdmExportOptions {
  studyId: string;
  includeData?: boolean;
  includeMetadata?: boolean;
  formatVersion?: "1.3" | "2.0";
}

export interface SyncResult {
  success: boolean;
  recordsProcessed: number;
  recordsSuccess: number;
  recordsError: number;
  errors: string[];
  syncId: string;
}

export class OdmService {
  private xmlParser = new xml2js.Parser({
    explicitArray: false,
    ignoreAttrs: false,
    mergeAttrs: true
  });

  private xmlBuilder = new xml2js.Builder({
    rootName: 'ODM',
    xmldec: { version: '1.0', encoding: 'UTF-8' }
  });

  /**
   * Import ODM XML into the system
   */
  async importOdmXml(options: OdmImportOptions): Promise<SyncResult> {
    const syncId = nanoid();
    let recordsProcessed = 0;
    let recordsSuccess = 0;
    let recordsError = 0;
    const errors: string[] = [];

    try {
      // Parse ODM XML
      const odmData = await this.parseOdmXml(options.odmXml);
      
      // Validate structure if requested
      if (options.validateStructure) {
        const validationResult = await this.validateOdmStructure(odmData);
        if (!validationResult.valid) {
          errors.push(...validationResult.errors);
        }
      }

      // Import study metadata
      const study = await this.importStudyMetadata(options.studyId, odmData);
      recordsProcessed++;
      recordsSuccess++;

      // Import forms
      if (odmData.Study?.MetaDataVersion?.FormDef) {
        const forms = Array.isArray(odmData.Study.MetaDataVersion.FormDef) 
          ? odmData.Study.MetaDataVersion.FormDef 
          : [odmData.Study.MetaDataVersion.FormDef];

        for (const formDef of forms) {
          try {
            await this.importFormDefinition(study.id, formDef);
            recordsProcessed++;
            recordsSuccess++;
          } catch (error) {
            recordsError++;
            errors.push(`Form ${formDef.OID}: ${error.message}`);
          }
        }
      }

      // Import item definitions (fields)
      if (odmData.Study?.MetaDataVersion?.ItemDef) {
        const items = Array.isArray(odmData.Study.MetaDataVersion.ItemDef) 
          ? odmData.Study.MetaDataVersion.ItemDef 
          : [odmData.Study.MetaDataVersion.ItemDef];

        for (const itemDef of items) {
          try {
            await this.importItemDefinition(study.id, itemDef);
            recordsProcessed++;
            recordsSuccess++;
          } catch (error) {
            recordsError++;
            errors.push(`Item ${itemDef.OID}: ${error.message}`);
          }
        }
      }

      // Map to CDASH if requested
      if (options.mapToCdash) {
        await this.mapToCdashForms(study.id);
      }

      // Record sync history
      await this.recordSyncHistory({
        studyId: study.id,
        syncType: "IMPORT",
        direction: "INBOUND",
        status: recordsError > 0 ? "PARTIAL" : "SUCCESS",
        recordsProcessed,
        recordsSuccess,
        recordsError,
        errorLog: errors.join('\n'),
        syncDetails: `ODM import completed. Forms: ${recordsSuccess - 1}, Items: ${recordsProcessed - recordsSuccess}`,
      });

      return {
        success: recordsError === 0,
        recordsProcessed,
        recordsSuccess,
        recordsError,
        errors,
        syncId
      };

    } catch (error) {
      await this.recordSyncHistory({
        studyId: options.studyId,
        syncType: "IMPORT",
        direction: "INBOUND",
        status: "FAILED",
        recordsProcessed,
        recordsSuccess,
        recordsError: recordsProcessed,
        errorLog: error.message,
        syncDetails: "ODM import failed",
      });

      throw error;
    }
  }

  /**
   * Export data to ODM XML format
   */
  async exportToOdmXml(options: OdmExportOptions): Promise<string> {
    try {
      const study = await db.select().from(odmStudies).where(eq(odmStudies.id, options.studyId)).limit(1);
      if (!study.length) {
        throw new Error("Study not found");
      }

      const studyData = study[0];
      const forms = await db.select().from(odmForms).where(eq(odmForms.studyId, options.studyId));
      
      const odmStructure = {
        $: {
          'xmlns': 'http://www.cdisc.org/ns/odm/v1.3',
          'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance',
          'xsi:schemaLocation': 'http://www.cdisc.org/ns/odm/v1.3 ODM1-3-2.xsd',
          'ODMVersion': options.formatVersion || '1.3',
          'FileType': 'Snapshot',
          'CreationDateTime': new Date().toISOString(),
          'FileOID': nanoid(),
          'Granularity': 'Metadata'
        },
        Study: {
          $: {
            OID: studyData.studyOid
          },
          GlobalVariables: {
            StudyName: studyData.studyName,
            StudyDescription: studyData.studyDescription,
            ProtocolName: studyData.protocolName
          },
          MetaDataVersion: {
            $: {
              OID: `${studyData.studyOid}.MDV.001`,
              Name: 'Metadata Version 1'
            }
          }
        }
      };

      // Add forms if including metadata
      if (options.includeMetadata) {
        const formDefs = [];
        for (const form of forms) {
          const fields = await db.select().from(odmFields).where(eq(odmFields.formId, form.id));
          
          const formDef = {
            $: {
              OID: form.formOid,
              Name: form.formName,
              Repeating: form.repeating ? 'Yes' : 'No'
            },
            ItemGroupRef: fields.map(field => ({
              $: {
                ItemGroupOID: `${form.formOid}.IG`,
                Mandatory: field.mandatory ? 'Yes' : 'No'
              }
            }))
          };
          
          formDefs.push(formDef);
        }
        
        odmStructure.Study.MetaDataVersion.FormDef = formDefs;
      }

      // Record export history
      await this.recordSyncHistory({
        studyId: options.studyId,
        syncType: "EXPORT",
        direction: "OUTBOUND",
        status: "SUCCESS",
        recordsProcessed: forms.length,
        recordsSuccess: forms.length,
        recordsError: 0,
        syncDetails: "ODM export completed successfully",
      });

      return this.xmlBuilder.buildObject(odmStructure);

    } catch (error) {
      await this.recordSyncHistory({
        studyId: options.studyId,
        syncType: "EXPORT",
        direction: "OUTBOUND",
        status: "FAILED",
        recordsProcessed: 0,
        recordsSuccess: 0,
        recordsError: 1,
        errorLog: error.message,
        syncDetails: "ODM export failed",
      });

      throw error;
    }
  }

  /**
   * Bidirectional sync with EDC system
   */
  async syncWithEdcSystem(studyId: string, edmSystemId: string): Promise<SyncResult> {
    try {
      const study = await db.select().from(odmStudies).where(eq(odmStudies.id, studyId)).limit(1);
      const edmSystem = await db.select().from(edmSystems).where(eq(edmSystems.id, edmSystemId)).limit(1);

      if (!study.length || !edmSystem.length) {
        throw new Error("Study or EDM system not found");
      }

      const studyData = study[0];
      const systemData = edmSystem[0];

      // Get latest ODM from EDC system
      const latestOdm = await this.fetchOdmFromEdcSystem(systemData, studyData.studyOid);
      
      // Import updates
      const importResult = await this.importOdmXml({
        studyId,
        odmXml: latestOdm,
        mapToCdash: true,
        validateStructure: true
      });

      // Export our changes back
      const exportXml = await this.exportToOdmXml({
        studyId,
        includeData: true,
        includeMetadata: true
      });

      await this.pushOdmToEdcSystem(systemData, studyData.studyOid, exportXml);

      // Update last sync time
      await db.update(odmStudies)
        .set({ 
          lastSync: new Date(),
          syncStatus: "SYNCED"
        })
        .where(eq(odmStudies.id, studyId));

      return importResult;

    } catch (error) {
      await db.update(odmStudies)
        .set({ syncStatus: "ERROR" })
        .where(eq(odmStudies.id, studyId));

      throw error;
    }
  }

  /**
   * Parse ODM XML structure
   */
  private async parseOdmXml(xmlString: string): Promise<any> {
    try {
      return await this.xmlParser.parseStringPromise(xmlString);
    } catch (error) {
      throw new Error(`Failed to parse ODM XML: ${error.message}`);
    }
  }

  /**
   * Validate ODM structure
   */
  private async validateOdmStructure(odmData: any): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    // Check required elements
    if (!odmData.ODM) {
      errors.push("Missing ODM root element");
    }

    if (!odmData.ODM?.Study) {
      errors.push("Missing Study element");
    }

    if (!odmData.ODM?.Study?.GlobalVariables) {
      errors.push("Missing GlobalVariables element");
    }

    if (!odmData.ODM?.Study?.MetaDataVersion) {
      errors.push("Missing MetaDataVersion element");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Import study metadata
   */
  private async importStudyMetadata(studyId: string, odmData: any): Promise<any> {
    const study = odmData.ODM.Study;
    const globalVars = study.GlobalVariables;

    return await db.update(odmStudies)
      .set({
        studyName: globalVars.StudyName,
        studyDescription: globalVars.StudyDescription,
        protocolName: globalVars.ProtocolName,
        odmXml: JSON.stringify(odmData),
        lastImport: new Date(),
        syncStatus: "SYNCED"
      })
      .where(eq(odmStudies.id, studyId))
      .returning();
  }

  /**
   * Import form definition
   */
  private async importFormDefinition(studyId: string, formDef: any): Promise<void> {
    const [form] = await db.insert(odmForms).values({
      studyId,
      formOid: formDef.OID,
      formName: formDef.Name,
      formType: formDef.Type || "CRF",
      repeating: formDef.Repeating === "Yes",
      formXml: JSON.stringify(formDef)
    }).onConflictDoUpdate({
      target: [odmForms.studyId, odmForms.formOid],
      set: {
        formName: formDef.Name,
        formType: formDef.Type || "CRF",
        repeating: formDef.Repeating === "Yes",
        formXml: JSON.stringify(formDef),
        updatedAt: new Date()
      }
    }).returning();

    return form;
  }

  /**
   * Import item definition
   */
  private async importItemDefinition(studyId: string, itemDef: any): Promise<void> {
    // Find the form this item belongs to
    const forms = await db.select().from(odmForms).where(eq(odmForms.studyId, studyId));
    
    // For simplicity, associate with first form - in real implementation, 
    // this would be based on ItemGroupRef relationships
    if (forms.length > 0) {
      await db.insert(odmFields).values({
        formId: forms[0].id,
        itemOid: itemDef.OID,
        itemName: itemDef.Name,
        dataType: itemDef.DataType || "TEXT",
        length: itemDef.Length ? parseInt(itemDef.Length) : null,
        mandatory: itemDef.Mandatory === "Yes",
        fieldXml: JSON.stringify(itemDef)
      }).onConflictDoUpdate({
        target: [odmFields.formId, odmFields.itemOid],
        set: {
          itemName: itemDef.Name,
          dataType: itemDef.DataType || "TEXT",
          length: itemDef.Length ? parseInt(itemDef.Length) : null,
          mandatory: itemDef.Mandatory === "Yes",
          fieldXml: JSON.stringify(itemDef),
          updatedAt: new Date()
        }
      });
    }
  }

  /**
   * Map ODM forms to CDASH
   */
  private async mapToCdashForms(studyId: string): Promise<void> {
    const forms = await db.select().from(odmForms).where(eq(odmForms.studyId, studyId));
    
    for (const form of forms) {
      // Auto-mapping logic based on form names and field patterns
      const mappingScore = this.calculateCdashMappingScore(form.formName);
      
      if (mappingScore > 0.8) {
        await db.update(odmForms)
          .set({ mappingStatus: "MAPPED" })
          .where(eq(odmForms.id, form.id));
      }
    }
  }

  /**
   * Calculate CDASH mapping score
   */
  private calculateCdashMappingScore(formName: string): number {
    const cdashKeywords = ['demographics', 'vital signs', 'adverse events', 'concomitant medications', 'medical history'];
    const lowerFormName = formName.toLowerCase();
    
    let score = 0;
    for (const keyword of cdashKeywords) {
      if (lowerFormName.includes(keyword)) {
        score += 0.3;
      }
    }
    
    return Math.min(score, 1.0);
  }

  /**
   * Fetch ODM from EDC system
   */
  private async fetchOdmFromEdcSystem(edmSystem: any, studyOid: string): Promise<string> {
    // Implementation depends on EDC system type
    // This is a placeholder for the actual API calls
    
    const credentials = this.decryptCredentials(edmSystem.credentials);
    
    switch (edmSystem.type) {
      case 'MEDIDATA':
        return await this.fetchFromMedidata(edmSystem.endpoint, credentials, studyOid);
      case 'ORACLE':
        return await this.fetchFromOracle(edmSystem.endpoint, credentials, studyOid);
      case 'VEEVA':
        return await this.fetchFromVeeva(edmSystem.endpoint, credentials, studyOid);
      default:
        throw new Error(`Unsupported EDC system type: ${edmSystem.type}`);
    }
  }

  /**
   * Push ODM to EDC system
   */
  private async pushOdmToEdcSystem(edmSystem: any, studyOid: string, odmXml: string): Promise<void> {
    const credentials = this.decryptCredentials(edmSystem.credentials);
    
    switch (edmSystem.type) {
      case 'MEDIDATA':
        return await this.pushToMedidata(edmSystem.endpoint, credentials, studyOid, odmXml);
      case 'ORACLE':
        return await this.pushToOracle(edmSystem.endpoint, credentials, studyOid, odmXml);
      case 'VEEVA':
        return await this.pushToVeeva(edmSystem.endpoint, credentials, studyOid, odmXml);
      default:
        throw new Error(`Unsupported EDC system type: ${edmSystem.type}`);
    }
  }

  /**
   * Convert CSV data to ODM format
   */
  async convertCsvToOdm(options: {
    headers: string[];
    records: string[][];
    fileName: string;
  }): Promise<any> {
    const { headers, records, fileName } = options;
    
    // Generate study and form metadata from CSV structure
    const studyOid = `CSV_STUDY_${nanoid()}`;
    const formOid = `CSV_FORM_${nanoid()}`;
    
    const odmStructure = {
      ODM: {
        $: {
          'xmlns': 'http://www.cdisc.org/ns/odm/v1.3',
          'ODMVersion': '1.3',
          'FileType': 'Snapshot',
          'CreationDateTime': new Date().toISOString(),
          'FileOID': nanoid(),
          'Granularity': 'Metadata'
        },
        Study: {
          $: { OID: studyOid },
          GlobalVariables: {
            StudyName: `CSV Import: ${fileName}`,
            StudyDescription: `Study imported from CSV file: ${fileName}`,
            ProtocolName: fileName.replace('.csv', '')
          },
          MetaDataVersion: {
            $: {
              OID: `${studyOid}.MDV.001`,
              Name: 'CSV Metadata Version 1'
            },
            FormDef: {
              $: {
                OID: formOid,
                Name: `CSV Form: ${fileName}`,
                Repeating: 'No'
              },
              ItemGroupDef: {
                $: {
                  OID: `${formOid}.IG`,
                  Name: 'CSV Item Group',
                  Repeating: 'No'
                },
                ItemRef: headers.map((header, index) => ({
                  $: {
                    ItemOID: `${formOid}.${header.replace(/\s+/g, '_').toUpperCase()}`,
                    Mandatory: 'No'
                  }
                }))
              }
            }
          }
        }
      }
    };

    // Add item definitions
    const itemDefs = headers.map(header => ({
      $: {
        OID: `${formOid}.${header.replace(/\s+/g, '_').toUpperCase()}`,
        Name: header,
        DataType: 'text'
      }
    }));

    odmStructure.ODM.Study.MetaDataVersion.ItemDef = itemDefs;

    return odmStructure;
  }

  /**
   * Process EDC export files
   */
  async processEdcExport(options: {
    fileContent: string;
    fileName: string;
    fileType: string;
  }): Promise<SyncResult> {
    const { fileContent, fileName, fileType } = options;
    const syncId = nanoid();
    let recordsProcessed = 0;
    let recordsSuccess = 0;
    let recordsError = 0;
    const errors: string[] = [];

    try {
      // Handle different EDC export formats
      if (fileType === 'application/xml' || fileName.endsWith('.xml')) {
        // Try to parse as ODM XML first
        try {
          const odmData = await this.parseOdmXml(fileContent);
          const importResult = await this.importOdmXml({
            studyId: `EDC_IMPORT_${nanoid()}`,
            odmXml: fileContent,
            mapToCdash: true,
            validateStructure: true
          });
          
          return importResult;
        } catch (xmlError) {
          // If not ODM, try other XML formats
          errors.push(`XML parsing failed: ${xmlError.message}`);
          recordsError++;
        }
      } else if (fileType === 'text/csv' || fileName.endsWith('.csv')) {
        // Process CSV files
        const csvData = fileContent.split('\n').map(line => line.split(','));
        const headers = csvData[0];
        const records = csvData.slice(1).filter(row => row.length > 1);
        
        recordsProcessed = records.length;
        recordsSuccess = records.length;
        
        // Convert to ODM format
        const odmResult = await this.convertCsvToOdm({
          headers,
          records,
          fileName
        });
        
        return {
          success: true,
          recordsProcessed,
          recordsSuccess,
          recordsError,
          errors,
          syncId
        };
      } else if (fileType === 'application/json' || fileName.endsWith('.json')) {
        // Handle JSON exports (common for API-based EDCs)
        try {
          const jsonData = JSON.parse(fileContent);
          recordsProcessed = Array.isArray(jsonData) ? jsonData.length : 1;
          recordsSuccess = recordsProcessed;
          
          // Convert JSON to ODM structure
          // This would depend on the specific EDC format
          return {
            success: true,
            recordsProcessed,
            recordsSuccess,
            recordsError,
            errors,
            syncId
          };
        } catch (jsonError) {
          errors.push(`JSON parsing failed: ${jsonError.message}`);
          recordsError++;
        }
      } else {
        errors.push(`Unsupported file type: ${fileType}`);
        recordsError++;
      }

      return {
        success: recordsError === 0,
        recordsProcessed,
        recordsSuccess,
        recordsError,
        errors,
        syncId
      };

    } catch (error) {
      errors.push(`Processing failed: ${error.message}`);
      return {
        success: false,
        recordsProcessed,
        recordsSuccess,
        recordsError: recordsProcessed,
        errors,
        syncId
      };
    }
  }

  /**
   * Record sync history
   */
  private async recordSyncHistory(historyData: any): Promise<void> {
    await db.insert(odmSyncHistory).values({
      ...historyData,
      id: nanoid(),
      endTime: new Date()
    });
  }

  /**
   * Decrypt credentials
   */
  private decryptCredentials(encryptedCredentials: string): any {
    // Implementation for credential decryption
    const algorithm = 'aes-256-cbc';
    const key = process.env.ENCRYPTION_KEY || 'default-key-change-in-production';
    
    try {
      const textParts = encryptedCredentials.split(':');
      const iv = Buffer.from(textParts.shift()!, 'hex');
      const encryptedText = textParts.join(':');
      
      const decipher = crypto.createDecipher(algorithm, key);
      let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return JSON.parse(decrypted);
    } catch (error) {
      throw new Error('Failed to decrypt credentials');
    }
  }

  /**
   * EDC System-specific implementations
   */
  private async fetchFromMedidata(endpoint: string, credentials: any, studyOid: string): Promise<string> {
    // Medidata Rave API implementation
    throw new Error('Medidata integration not yet implemented');
  }

  private async fetchFromOracle(endpoint: string, credentials: any, studyOid: string): Promise<string> {
    // Oracle Clinical integration
    throw new Error('Oracle Clinical integration not yet implemented');
  }

  private async fetchFromVeeva(endpoint: string, credentials: any, studyOid: string): Promise<string> {
    // Veeva Vault integration
    throw new Error('Veeva Vault integration not yet implemented');
  }

  private async pushToMedidata(endpoint: string, credentials: any, studyOid: string, odmXml: string): Promise<void> {
    // Medidata push implementation
    throw new Error('Medidata push not yet implemented');
  }

  private async pushToOracle(endpoint: string, credentials: any, studyOid: string, odmXml: string): Promise<void> {
    // Oracle push implementation
    throw new Error('Oracle push not yet implemented');
  }

  private async pushToVeeva(endpoint: string, credentials: any, studyOid: string, odmXml: string): Promise<void> {
    // Veeva push implementation
    throw new Error('Veeva push not yet implemented');
  }
}

export const odmService = new OdmService();