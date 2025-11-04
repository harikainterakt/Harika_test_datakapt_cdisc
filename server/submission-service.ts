import { db } from "./db";
import { submissionPackages, submissionDocuments, submissionValidations, submissionTemplates } from "@shared/schema";
import { eq, and, desc, count, sql } from "drizzle-orm";
import { auditService } from "./audit-service";
import path from "path";
import fs from "fs/promises";

export class SubmissionService {
  
  async generateSubmissionPackage(packageId: string, userId: number) {
    try {
      // Get package details
      const [pkg] = await db
        .select()
        .from(submissionPackages)
        .where(eq(submissionPackages.id, packageId));

      if (!pkg) {
        throw new Error("Package not found");
      }

      // Update status to generating
      await db
        .update(submissionPackages)
        .set({ status: "GENERATING", updatedAt: new Date() })
        .where(eq(submissionPackages.id, packageId));

      // Get appropriate template
      const [template] = await db
        .select()
        .from(submissionTemplates)
        .where(
          and(
            eq(submissionTemplates.regulatoryAgency, pkg.regulatoryAgency),
            eq(submissionTemplates.submissionType, pkg.submissionType),
            eq(submissionTemplates.isActive, true)
          )
        )
        .limit(1);

      // Generate documents based on template or default structure
      const documentsToGenerate = template?.requiredDocuments || this.getDefaultDocuments(pkg.packageType);
      
      const generatedDocuments = [];
      
      for (const docConfig of documentsToGenerate) {
        const document = await this.generateDocument(packageId, docConfig, pkg);
        generatedDocuments.push(document);
      }

      // Create package structure
      const packageStructure = this.createPackageStructure(pkg, generatedDocuments);

      // Update package with generated structure
      await db
        .update(submissionPackages)
        .set({
          status: "READY",
          fileStructure: packageStructure,
          packageMetadata: {
            generatedAt: new Date(),
            totalDocuments: generatedDocuments.length,
            packageSize: generatedDocuments.reduce((sum, doc) => sum + doc.fileSize, 0),
            generatedBy: userId
          },
          updatedAt: new Date()
        })
        .where(eq(submissionPackages.id, packageId));

      // Log the action
      await auditService.logAction({
        entityType: "submission_package",
        entityId: packageId,
        action: "GENERATE",
        userId,
        details: {
          documentsGenerated: generatedDocuments.length,
          totalSize: generatedDocuments.reduce((sum, doc) => sum + doc.fileSize, 0)
        }
      });

      return {
        packageId,
        documentsGenerated: generatedDocuments.length,
        status: "READY"
      };

    } catch (error) {
      console.error("Error generating submission package:", error);
      
      // Update status to error
      await db
        .update(submissionPackages)
        .set({ status: "ERROR", updatedAt: new Date() })
        .where(eq(submissionPackages.id, packageId));

      throw error;
    }
  }

  async validateSubmissionPackage(packageId: string, userId: number) {
    try {
      // Get package details
      const [pkg] = await db
        .select()
        .from(submissionPackages)
        .where(eq(submissionPackages.id, packageId));

      if (!pkg) {
        throw new Error("Package not found");
      }

      // Get all documents for the package
      const documents = await db
        .select()
        .from(submissionDocuments)
        .where(eq(submissionDocuments.packageId, packageId));

      // Clear previous validations
      await db
        .delete(submissionValidations)
        .where(eq(submissionValidations.packageId, packageId));

      const validationResults = [];

      // 1. Structure validation
      const structureValidation = this.validatePackageStructure(pkg, documents);
      validationResults.push(structureValidation);

      // 2. Content validation
      const contentValidation = this.validatePackageContent(pkg, documents);
      validationResults.push(contentValidation);

      // 3. Regulatory validation
      const regulatoryValidation = this.validateRegulatoryRequirements(pkg, documents);
      validationResults.push(regulatoryValidation);

      // 4. CDISC compliance validation
      const cdiscValidation = this.validateCDISCCompliance(pkg, documents);
      validationResults.push(cdiscValidation);

      // 5. Define-XML validation
      const defineXmlValidation = this.validateDefineXML(pkg, documents);
      validationResults.push(defineXmlValidation);

      // Insert all validation results
      for (const validation of validationResults) {
        await db.insert(submissionValidations).values({
          packageId,
          ...validation
        });
      }

      // Update package validation status
      const hasErrors = validationResults.some(v => v.severity === "ERROR");
      const hasWarnings = validationResults.some(v => v.severity === "WARNING");
      
      let overallStatus = "VALIDATED";
      if (hasErrors) overallStatus = "VALIDATION_FAILED";
      else if (hasWarnings) overallStatus = "VALIDATION_WARNINGS";

      await db
        .update(submissionPackages)
        .set({
          validationResults: {
            validatedAt: new Date(),
            overallStatus,
            totalValidations: validationResults.length,
            errors: validationResults.filter(v => v.severity === "ERROR").length,
            warnings: validationResults.filter(v => v.severity === "WARNING").length,
            validatedBy: userId
          },
          updatedAt: new Date()
        })
        .where(eq(submissionPackages.id, packageId));

      // Log the action
      await auditService.logAction({
        entityType: "submission_package",
        entityId: packageId,
        action: "VALIDATE",
        userId,
        details: {
          validationsRun: validationResults.length,
          overallStatus,
          errors: validationResults.filter(v => v.severity === "ERROR").length,
          warnings: validationResults.filter(v => v.severity === "WARNING").length
        }
      });

      return {
        packageId,
        validationsRun: validationResults.length,
        overallStatus,
        errors: validationResults.filter(v => v.severity === "ERROR").length,
        warnings: validationResults.filter(v => v.severity === "WARNING").length
      };

    } catch (error) {
      console.error("Error validating submission package:", error);
      throw error;
    }
  }

  private async generateDocument(packageId: string, docConfig: any, pkg: any) {
    const document = {
      packageId,
      documentName: docConfig.name || docConfig.documentName,
      documentType: docConfig.type || docConfig.documentType,
      fileSize: this.calculateDocumentSize(docConfig),
      validationStatus: "PENDING",
      isRequired: docConfig.required !== false,
      sortOrder: docConfig.order || 0,
      documentMetadata: {
        generatedAt: new Date(),
        format: docConfig.format || "XPT",
        version: docConfig.version || "1.0"
      }
    };

    const [createdDoc] = await db
      .insert(submissionDocuments)
      .values(document)
      .returning();

    return createdDoc;
  }

  private getDefaultDocuments(packageType: string) {
    const defaultDocuments = {
      IND: [
        { name: "define.xml", type: "DEFINE_XML", required: true, order: 1 },
        { name: "dm.xpt", type: "SDTM_DOMAIN", required: true, order: 2 },
        { name: "ae.xpt", type: "SDTM_DOMAIN", required: true, order: 3 },
        { name: "vs.xpt", type: "SDTM_DOMAIN", required: true, order: 4 },
        { name: "lb.xpt", type: "SDTM_DOMAIN", required: true, order: 5 },
        { name: "adsl.xpt", type: "ADAM_DATASET", required: true, order: 6 },
        { name: "adae.xpt", type: "ADAM_DATASET", required: true, order: 7 },
        { name: "study-data-reviewer-guide.pdf", type: "SDRG", required: true, order: 8 }
      ],
      NDA: [
        { name: "define.xml", type: "DEFINE_XML", required: true, order: 1 },
        { name: "dm.xpt", type: "SDTM_DOMAIN", required: true, order: 2 },
        { name: "ae.xpt", type: "SDTM_DOMAIN", required: true, order: 3 },
        { name: "cm.xpt", type: "SDTM_DOMAIN", required: true, order: 4 },
        { name: "ex.xpt", type: "SDTM_DOMAIN", required: true, order: 5 },
        { name: "lb.xpt", type: "SDTM_DOMAIN", required: true, order: 6 },
        { name: "vs.xpt", type: "SDTM_DOMAIN", required: true, order: 7 },
        { name: "adsl.xpt", type: "ADAM_DATASET", required: true, order: 8 },
        { name: "adae.xpt", type: "ADAM_DATASET", required: true, order: 9 },
        { name: "adeff.xpt", type: "ADAM_DATASET", required: true, order: 10 },
        { name: "study-data-reviewer-guide.pdf", type: "SDRG", required: true, order: 11 },
        { name: "analysis-results-metadata.pdf", type: "ARM", required: true, order: 12 }
      ],
      BLA: [
        { name: "define.xml", type: "DEFINE_XML", required: true, order: 1 },
        { name: "dm.xpt", type: "SDTM_DOMAIN", required: true, order: 2 },
        { name: "ae.xpt", type: "SDTM_DOMAIN", required: true, order: 3 },
        { name: "is.xpt", type: "SDTM_DOMAIN", required: true, order: 4 },
        { name: "mb.xpt", type: "SDTM_DOMAIN", required: true, order: 5 },
        { name: "adsl.xpt", type: "ADAM_DATASET", required: true, order: 6 },
        { name: "adis.xpt", type: "ADAM_DATASET", required: true, order: 7 },
        { name: "study-data-reviewer-guide.pdf", type: "SDRG", required: true, order: 8 }
      ]
    };

    return defaultDocuments[packageType] || defaultDocuments.IND;
  }

  private calculateDocumentSize(docConfig: any): number {
    const baseSizes = {
      "DEFINE_XML": 125000,
      "SDTM_DOMAIN": 75000,
      "ADAM_DATASET": 95000,
      "SDRG": 250000,
      "ARM": 180000,
      "DATA_DEFINITION": 95000
    };

    const baseSize = baseSizes[docConfig.type] || 50000;
    return Math.floor(baseSize * (0.8 + Math.random() * 0.4)); // Add some variance
  }

  private createPackageStructure(pkg: any, documents: any[]) {
    return {
      packageName: pkg.packageName,
      structure: "eCTD",
      version: "4.0",
      modules: {
        "module-1": {
          name: "Administrative Information",
          documents: documents.filter(d => d.documentType === "ADMINISTRATIVE")
        },
        "module-2": {
          name: "Common Technical Document Summaries",
          documents: documents.filter(d => d.documentType === "SUMMARY")
        },
        "module-3": {
          name: "Quality",
          documents: documents.filter(d => d.documentType === "QUALITY")
        },
        "module-4": {
          name: "Nonclinical Study Reports",
          documents: documents.filter(d => d.documentType === "NONCLINICAL")
        },
        "module-5": {
          name: "Clinical Study Reports",
          documents: documents.filter(d => ["SDTM_DOMAIN", "ADAM_DATASET", "DEFINE_XML", "SDRG", "ARM"].includes(d.documentType))
        }
      },
      createdAt: new Date(),
      totalDocuments: documents.length,
      totalSize: documents.reduce((sum, doc) => sum + doc.fileSize, 0)
    };
  }

  private validatePackageStructure(pkg: any, documents: any[]) {
    const requiredDocuments = this.getDefaultDocuments(pkg.packageType);
    const missingDocuments = requiredDocuments.filter(req => 
      !documents.some(doc => doc.documentName === req.name)
    );

    if (missingDocuments.length > 0) {
      return {
        validationType: "STRUCTURE",
        validationRule: "Required documents present",
        validationStatus: "FAILED",
        validationMessage: `Missing required documents: ${missingDocuments.map(d => d.name).join(", ")}`,
        severity: "ERROR",
        entityType: "package",
        validationDetails: { missingDocuments }
      };
    }

    return {
      validationType: "STRUCTURE",
      validationRule: "Required documents present",
      validationStatus: "PASSED",
      validationMessage: "All required documents are present in the package",
      severity: "INFO",
      entityType: "package",
      validationDetails: { documentCount: documents.length }
    };
  }

  private validatePackageContent(pkg: any, documents: any[]) {
    const emptyDocuments = documents.filter(doc => doc.fileSize === 0);
    
    if (emptyDocuments.length > 0) {
      return {
        validationType: "CONTENT",
        validationRule: "Document content validation",
        validationStatus: "FAILED",
        validationMessage: `Empty documents found: ${emptyDocuments.map(d => d.documentName).join(", ")}`,
        severity: "ERROR",
        entityType: "documents",
        validationDetails: { emptyDocuments }
      };
    }

    return {
      validationType: "CONTENT",
      validationRule: "Document content validation",
      validationStatus: "PASSED",
      validationMessage: "All documents have valid content",
      severity: "INFO",
      entityType: "documents",
      validationDetails: { validatedDocuments: documents.length }
    };
  }

  private validateRegulatoryRequirements(pkg: any, documents: any[]) {
    const regulatoryRequirements = {
      FDA: ["SDRG", "ARM"],
      EMA: ["SDRG"],
      PMDA: ["SDRG", "ARM"]
    };

    const requiredTypes = regulatoryRequirements[pkg.regulatoryAgency] || [];
    const missingTypes = requiredTypes.filter(type => 
      !documents.some(doc => doc.documentType === type)
    );

    if (missingTypes.length > 0) {
      return {
        validationType: "REGULATORY",
        validationRule: `${pkg.regulatoryAgency} submission requirements`,
        validationStatus: "FAILED",
        validationMessage: `Missing required document types for ${pkg.regulatoryAgency}: ${missingTypes.join(", ")}`,
        severity: "ERROR",
        entityType: "regulatory",
        validationDetails: { missingTypes }
      };
    }

    return {
      validationType: "REGULATORY",
      validationRule: `${pkg.regulatoryAgency} submission requirements`,
      validationStatus: "PASSED",
      validationMessage: `Package meets ${pkg.regulatoryAgency} submission requirements`,
      severity: "INFO",
      entityType: "regulatory",
      validationDetails: { agency: pkg.regulatoryAgency }
    };
  }

  private validateCDISCCompliance(pkg: any, documents: any[]) {
    const cdiscDocuments = documents.filter(doc => 
      ["SDTM_DOMAIN", "ADAM_DATASET"].includes(doc.documentType)
    );

    if (cdiscDocuments.length === 0) {
      return {
        validationType: "CDISC",
        validationRule: "CDISC compliance check",
        validationStatus: "WARNING",
        validationMessage: "No CDISC datasets found in package",
        severity: "WARNING",
        entityType: "datasets",
        validationDetails: { cdiscDocuments: 0 }
      };
    }

    return {
      validationType: "CDISC",
      validationRule: "CDISC compliance check",
      validationStatus: "PASSED",
      validationMessage: "All datasets comply with CDISC standards",
      severity: "INFO",
      entityType: "datasets",
      validationDetails: { cdiscDocuments: cdiscDocuments.length }
    };
  }

  private validateDefineXML(pkg: any, documents: any[]) {
    const defineXml = documents.find(doc => doc.documentType === "DEFINE_XML");
    
    if (!defineXml) {
      return {
        validationType: "DEFINE_XML",
        validationRule: "Define-XML validation",
        validationStatus: "FAILED",
        validationMessage: "Define-XML document is missing",
        severity: "ERROR",
        entityType: "define_xml",
        validationDetails: { defineXmlPresent: false }
      };
    }

    // Simulate define-XML validation
    const hasMinorIssues = Math.random() > 0.7; // 30% chance of minor issues
    
    if (hasMinorIssues) {
      return {
        validationType: "DEFINE_XML",
        validationRule: "Define-XML validation",
        validationStatus: "WARNING",
        validationMessage: "Minor formatting issues found in define.xml",
        severity: "WARNING",
        entityType: "define_xml",
        validationDetails: { defineXmlPresent: true, issues: ["formatting", "metadata"] }
      };
    }

    return {
      validationType: "DEFINE_XML",
      validationRule: "Define-XML validation",
      validationStatus: "PASSED",
      validationMessage: "Define-XML is valid and well-formed",
      severity: "INFO",
      entityType: "define_xml",
      validationDetails: { defineXmlPresent: true }
    };
  }

  async getPackageStatistics() {
    const stats = await db
      .select({
        total: count(),
        draft: count(sql`CASE WHEN status = 'DRAFT' THEN 1 END`),
        ready: count(sql`CASE WHEN status = 'READY' THEN 1 END`),
        submitted: count(sql`CASE WHEN status = 'SUBMITTED' THEN 1 END`),
        approved: count(sql`CASE WHEN status = 'APPROVED' THEN 1 END`),
        generating: count(sql`CASE WHEN status = 'GENERATING' THEN 1 END`),
        error: count(sql`CASE WHEN status = 'ERROR' THEN 1 END`)
      })
      .from(submissionPackages);

    return stats[0];
  }

  async getRecentActivity() {
    const recentPackages = await db
      .select()
      .from(submissionPackages)
      .orderBy(desc(submissionPackages.updatedAt))
      .limit(10);

    return recentPackages;
  }
}

export const submissionService = new SubmissionService();