import {
  users,
  projects,
  protocolDocuments,
  cdashForms,
  sdtmDomains,
  validationResults,
  fileUploads,
  sendDomains,
  sendAnimals,
  sendFindings,
  sendLabData,
  sendValidation,
  adamDatasets,
  adamVariables,
  adamDerivations,
  adamValidation,
  electronicSignatures,
  type User,
  type Project,
  type ProtocolDocument,
  type CdashForm,
  type SdtmDomain,
  type ValidationResult,
  type FileUpload,
  type SendDomain,
  type SendAnimal,
  type SendFinding,
  type SendLabData,
  type SendValidation,
  type AdamDataset,
  type AdamVariable,
  type AdamDerivation,
  type AdamValidation,
  type ElectronicSignature,
  type InsertUser,
  type InsertProject,
  type InsertProtocolDocument,
  type InsertCdashForm,
  type InsertSdtmDomain,
  type InsertValidationResult,
  type InsertFileUpload,
  type InsertSendDomain,
  type InsertSendAnimal,
  type InsertSendFinding,
  type InsertSendLabData,
  type InsertSendValidation,
  type InsertAdamDataset,
  type InsertAdamVariable,
  type InsertAdamDerivation,
  type InsertAdamValidation,
  type InsertElectronicSignature,
  edmSystems,
  odmStudies,
  odmSyncHistory,
  type EdmSystem,
  type InsertEdmSystem,
  type OdmStudy,
  type InsertOdmStudy,
  type OdmSyncHistory,
  type InsertOdmSyncHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Project operations
  getProjects(organizationId: string): Promise<Project[]>;
  getProject(id: string): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: string, updates: Partial<Project>): Promise<Project>;

  // Protocol document operations
  getProtocolDocuments(projectId: string): Promise<ProtocolDocument[]>;
  getProtocolDocument(id: string): Promise<ProtocolDocument | undefined>;
  createProtocolDocument(document: InsertProtocolDocument): Promise<ProtocolDocument>;
  updateProtocolDocument(id: string, updates: Partial<ProtocolDocument>): Promise<ProtocolDocument>;

  // CDASH form operations
  getCdashForms(projectId: string): Promise<CdashForm[]>;
  getCdashForm(id: string): Promise<CdashForm | undefined>;
  createCdashForm(form: InsertCdashForm): Promise<CdashForm>;
  updateCdashForm(id: string, updates: Partial<CdashForm>): Promise<CdashForm>;

  // SDTM domain operations
  getSdtmDomains(projectId: string): Promise<SdtmDomain[]>;
  getSdtmDomain(id: string): Promise<SdtmDomain | undefined>;
  createSdtmDomain(domain: InsertSdtmDomain): Promise<SdtmDomain>;
  updateSdtmDomain(id: string, updates: Partial<SdtmDomain>): Promise<SdtmDomain>;

  // Validation operations
  getValidationResults(projectId: string): Promise<ValidationResult[]>;
  createValidationResult(result: InsertValidationResult): Promise<ValidationResult>;
  updateValidationResult(id: string, updates: Partial<ValidationResult>): Promise<ValidationResult>;

  // File upload operations
  getFileUploads(projectId: string): Promise<FileUpload[]>;
  getFileUpload(id: string): Promise<FileUpload | undefined>;
  createFileUpload(upload: InsertFileUpload): Promise<FileUpload>;
  updateFileUpload(id: string, updates: Partial<FileUpload>): Promise<FileUpload>;

  // SEND operations
  getSendDomains(projectId: string): Promise<SendDomain[]>;
  getSendDomain(id: string): Promise<SendDomain | undefined>;
  createSendDomain(domain: InsertSendDomain): Promise<SendDomain>;
  updateSendDomain(id: string, updates: Partial<SendDomain>): Promise<SendDomain>;

  getSendAnimals(projectId: string): Promise<SendAnimal[]>;
  getSendAnimal(id: string): Promise<SendAnimal | undefined>;
  createSendAnimal(animal: InsertSendAnimal): Promise<SendAnimal>;
  updateSendAnimal(id: string, updates: Partial<SendAnimal>): Promise<SendAnimal>;

  getSendFindings(projectId: string): Promise<SendFinding[]>;
  getSendFinding(id: string): Promise<SendFinding | undefined>;
  createSendFinding(finding: InsertSendFinding): Promise<SendFinding>;
  updateSendFinding(id: string, updates: Partial<SendFinding>): Promise<SendFinding>;

  getSendLabData(projectId: string): Promise<SendLabData[]>;
  getSendLabDataItem(id: string): Promise<SendLabData | undefined>;
  createSendLabData(labData: InsertSendLabData): Promise<SendLabData>;
  updateSendLabData(id: string, updates: Partial<SendLabData>): Promise<SendLabData>;

  getSendValidation(projectId: string): Promise<SendValidation[]>;
  getSendValidationItem(id: string): Promise<SendValidation | undefined>;
  createSendValidation(validation: InsertSendValidation): Promise<SendValidation>;
  updateSendValidation(id: string, updates: Partial<SendValidation>): Promise<SendValidation>;

  // ADaM operations
  getAdamDatasets(projectId: string): Promise<AdamDataset[]>;
  getAdamDataset(id: string): Promise<AdamDataset | undefined>;
  createAdamDataset(dataset: InsertAdamDataset): Promise<AdamDataset>;
  updateAdamDataset(id: string, updates: Partial<AdamDataset>): Promise<AdamDataset>;
  deleteAdamDataset(id: string): Promise<void>;

  getAdamVariables(datasetId: string): Promise<AdamVariable[]>;
  getAdamVariable(id: string): Promise<AdamVariable | undefined>;
  createAdamVariable(variable: InsertAdamVariable): Promise<AdamVariable>;
  updateAdamVariable(id: string, updates: Partial<AdamVariable>): Promise<AdamVariable>;
  deleteAdamVariable(id: string): Promise<void>;

  getAdamDerivations(datasetId: string): Promise<AdamDerivation[]>;
  getAdamDerivation(id: string): Promise<AdamDerivation | undefined>;
  createAdamDerivation(derivation: InsertAdamDerivation): Promise<AdamDerivation>;
  updateAdamDerivation(id: string, updates: Partial<AdamDerivation>): Promise<AdamDerivation>;
  deleteAdamDerivation(id: string): Promise<void>;

  getAdamValidations(datasetId: string): Promise<AdamValidation[]>;
  getAdamValidation(id: string): Promise<AdamValidation | undefined>;
  createAdamValidation(validation: InsertAdamValidation): Promise<AdamValidation>;
  updateAdamValidation(id: string, updates: Partial<AdamValidation>): Promise<AdamValidation>;
  deleteAdamValidation(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Project operations
  async getProjects(organizationId: string): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.organizationId, organizationId)).orderBy(desc(projects.createdAt));
  }

  async getProject(id: string): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project || undefined;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<Project> {
    const [project] = await db.update(projects).set({ ...updates, updatedAt: new Date() }).where(eq(projects.id, id)).returning();
    return project;
  }

  // Protocol document operations
  async getProtocolDocuments(projectId: string): Promise<ProtocolDocument[]> {
    return await db.select().from(protocolDocuments).where(eq(protocolDocuments.projectId, projectId)).orderBy(desc(protocolDocuments.createdAt));
  }

  async getProtocolDocument(id: string): Promise<ProtocolDocument | undefined> {
    const [document] = await db.select().from(protocolDocuments).where(eq(protocolDocuments.id, id));
    return document || undefined;
  }

  async createProtocolDocument(insertDocument: InsertProtocolDocument): Promise<ProtocolDocument> {
    const [document] = await db.insert(protocolDocuments).values(insertDocument).returning();
    return document;
  }

  async updateProtocolDocument(id: string, updates: Partial<ProtocolDocument>): Promise<ProtocolDocument> {
    const [document] = await db.update(protocolDocuments).set({ ...updates, updatedAt: new Date() }).where(eq(protocolDocuments.id, id)).returning();
    return document;
  }

  // CDASH form operations
  async getCdashForms(projectId: string): Promise<CdashForm[]> {
    return await db.select().from(cdashForms).where(eq(cdashForms.projectId, projectId)).orderBy(desc(cdashForms.createdAt));
  }

  async getCdashForm(id: string): Promise<CdashForm | undefined> {
    const [form] = await db.select().from(cdashForms).where(eq(cdashForms.id, id));
    return form || undefined;
  }

  async createCdashForm(insertForm: InsertCdashForm): Promise<CdashForm> {
    const [form] = await db.insert(cdashForms).values(insertForm).returning();
    return form;
  }

  async updateCdashForm(id: string, updates: Partial<CdashForm>): Promise<CdashForm> {
    const [form] = await db.update(cdashForms).set({ ...updates, updatedAt: new Date() }).where(eq(cdashForms.id, id)).returning();
    return form;
  }

  // SDTM domain operations
  async getSdtmDomains(projectId: string): Promise<SdtmDomain[]> {
    return await db.select().from(sdtmDomains).where(eq(sdtmDomains.projectId, projectId)).orderBy(desc(sdtmDomains.createdAt));
  }

  async getSdtmDomain(id: string): Promise<SdtmDomain | undefined> {
    const [domain] = await db.select().from(sdtmDomains).where(eq(sdtmDomains.id, id));
    return domain || undefined;
  }

  async createSdtmDomain(insertDomain: InsertSdtmDomain): Promise<SdtmDomain> {
    const [domain] = await db.insert(sdtmDomains).values(insertDomain).returning();
    return domain;
  }

  async updateSdtmDomain(id: string, updates: Partial<SdtmDomain>): Promise<SdtmDomain> {
    const [domain] = await db.update(sdtmDomains).set({ ...updates, updatedAt: new Date() }).where(eq(sdtmDomains.id, id)).returning();
    return domain;
  }

  // Validation operations
  async getValidationResults(projectId: string): Promise<ValidationResult[]> {
    return await db.select().from(validationResults).where(eq(validationResults.projectId, projectId)).orderBy(desc(validationResults.createdAt));
  }

  async createValidationResult(insertResult: InsertValidationResult): Promise<ValidationResult> {
    const [result] = await db.insert(validationResults).values(insertResult).returning();
    return result;
  }

  async updateValidationResult(id: string, updates: Partial<ValidationResult>): Promise<ValidationResult> {
    const [result] = await db.update(validationResults).set(updates).where(eq(validationResults.id, id)).returning();
    return result;
  }

  // File upload operations
  async getFileUploads(projectId: string): Promise<FileUpload[]> {
    return await db.select().from(fileUploads).where(eq(fileUploads.projectId, projectId)).orderBy(desc(fileUploads.createdAt));
  }

  async getFileUpload(id: string): Promise<FileUpload | undefined> {
    const [upload] = await db.select().from(fileUploads).where(eq(fileUploads.id, id));
    return upload || undefined;
  }

  async createFileUpload(insertUpload: InsertFileUpload): Promise<FileUpload> {
    const [upload] = await db.insert(fileUploads).values(insertUpload).returning();
    return upload;
  }

  async updateFileUpload(id: string, updates: Partial<FileUpload>): Promise<FileUpload> {
    const [upload] = await db.update(fileUploads).set({ ...updates, updatedAt: new Date() }).where(eq(fileUploads.id, id)).returning();
    return upload;
  }

  // SEND operations
  async getSendDomains(projectId: string): Promise<SendDomain[]> {
    return await db.select().from(sendDomains).where(eq(sendDomains.projectId, projectId));
  }

  async getSendDomain(id: string): Promise<SendDomain | undefined> {
    const [domain] = await db.select().from(sendDomains).where(eq(sendDomains.id, id));
    return domain;
  }

  async createSendDomain(insertDomain: InsertSendDomain): Promise<SendDomain> {
    const [domain] = await db.insert(sendDomains).values(insertDomain).returning();
    return domain;
  }

  async updateSendDomain(id: string, updates: Partial<SendDomain>): Promise<SendDomain> {
    const [domain] = await db
      .update(sendDomains)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sendDomains.id, id))
      .returning();
    return domain;
  }

  async getSendAnimals(projectId: string): Promise<SendAnimal[]> {
    return await db.select().from(sendAnimals).where(eq(sendAnimals.projectId, projectId));
  }

  async getSendAnimal(id: string): Promise<SendAnimal | undefined> {
    const [animal] = await db.select().from(sendAnimals).where(eq(sendAnimals.id, id));
    return animal;
  }

  async createSendAnimal(insertAnimal: InsertSendAnimal): Promise<SendAnimal> {
    const [animal] = await db.insert(sendAnimals).values(insertAnimal).returning();
    return animal;
  }

  async updateSendAnimal(id: string, updates: Partial<SendAnimal>): Promise<SendAnimal> {
    const [animal] = await db
      .update(sendAnimals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sendAnimals.id, id))
      .returning();
    return animal;
  }

  async getSendFindings(projectId: string): Promise<SendFinding[]> {
    return await db.select().from(sendFindings).where(eq(sendFindings.projectId, projectId));
  }

  async getSendFinding(id: string): Promise<SendFinding | undefined> {
    const [finding] = await db.select().from(sendFindings).where(eq(sendFindings.id, id));
    return finding;
  }

  async createSendFinding(insertFinding: InsertSendFinding): Promise<SendFinding> {
    const [finding] = await db.insert(sendFindings).values(insertFinding).returning();
    return finding;
  }

  async updateSendFinding(id: string, updates: Partial<SendFinding>): Promise<SendFinding> {
    const [finding] = await db
      .update(sendFindings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sendFindings.id, id))
      .returning();
    return finding;
  }

  async getSendLabData(projectId: string): Promise<SendLabData[]> {
    return await db.select().from(sendLabData).where(eq(sendLabData.projectId, projectId));
  }

  async getSendLabDataItem(id: string): Promise<SendLabData | undefined> {
    const [labData] = await db.select().from(sendLabData).where(eq(sendLabData.id, id));
    return labData;
  }

  async createSendLabData(insertLabData: InsertSendLabData): Promise<SendLabData> {
    const [labData] = await db.insert(sendLabData).values(insertLabData).returning();
    return labData;
  }

  async updateSendLabData(id: string, updates: Partial<SendLabData>): Promise<SendLabData> {
    const [labData] = await db
      .update(sendLabData)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sendLabData.id, id))
      .returning();
    return labData;
  }

  async getSendValidation(projectId: string): Promise<SendValidation[]> {
    return await db.select().from(sendValidation).where(eq(sendValidation.projectId, projectId));
  }

  async getSendValidationItem(id: string): Promise<SendValidation | undefined> {
    const [validation] = await db.select().from(sendValidation).where(eq(sendValidation.id, id));
    return validation;
  }

  async createSendValidation(insertValidation: InsertSendValidation): Promise<SendValidation> {
    const [validation] = await db.insert(sendValidation).values(insertValidation).returning();
    return validation;
  }

  async updateSendValidation(id: string, updates: Partial<SendValidation>): Promise<SendValidation> {
    const [validation] = await db
      .update(sendValidation)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sendValidation.id, id))
      .returning();
    return validation;
  }

  // ADaM operations
  async getAdamDatasets(projectId: string): Promise<AdamDataset[]> {
    console.log("DB Query: Getting ADaM datasets for project:", projectId);
    const result = await db.select().from(adamDatasets).where(eq(adamDatasets.projectId, projectId));
    console.log("DB Query result:", result);
    return result;
  }

  async getAdamDataset(id: string): Promise<AdamDataset | undefined> {
    const [dataset] = await db.select().from(adamDatasets).where(eq(adamDatasets.id, id));
    return dataset;
  }

  async createAdamDataset(insertDataset: InsertAdamDataset): Promise<AdamDataset> {
    const [dataset] = await db.insert(adamDatasets).values(insertDataset).returning();
    return dataset;
  }

  async updateAdamDataset(id: string, updates: Partial<AdamDataset>): Promise<AdamDataset> {
    const [dataset] = await db
      .update(adamDatasets)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adamDatasets.id, id))
      .returning();
    return dataset;
  }

  async deleteAdamDataset(id: string): Promise<void> {
    await db.delete(adamDatasets).where(eq(adamDatasets.id, id));
  }

  async getAdamVariables(datasetId: string): Promise<AdamVariable[]> {
    return await db.select().from(adamVariables).where(eq(adamVariables.datasetId, datasetId));
  }

  async getAdamVariable(id: string): Promise<AdamVariable | undefined> {
    const [variable] = await db.select().from(adamVariables).where(eq(adamVariables.id, id));
    return variable;
  }

  async createAdamVariable(insertVariable: InsertAdamVariable): Promise<AdamVariable> {
    const [variable] = await db.insert(adamVariables).values(insertVariable).returning();
    return variable;
  }

  async updateAdamVariable(id: string, updates: Partial<AdamVariable>): Promise<AdamVariable> {
    const [variable] = await db
      .update(adamVariables)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adamVariables.id, id))
      .returning();
    return variable;
  }

  async deleteAdamVariable(id: string): Promise<void> {
    await db.delete(adamVariables).where(eq(adamVariables.id, id));
  }

  async getAdamDerivations(datasetId: string): Promise<AdamDerivation[]> {
    return await db.select().from(adamDerivations).where(eq(adamDerivations.datasetId, datasetId));
  }

  async getAdamDerivation(id: string): Promise<AdamDerivation | undefined> {
    const [derivation] = await db.select().from(adamDerivations).where(eq(adamDerivations.id, id));
    return derivation;
  }

  async createAdamDerivation(insertDerivation: InsertAdamDerivation): Promise<AdamDerivation> {
    const [derivation] = await db.insert(adamDerivations).values(insertDerivation).returning();
    return derivation;
  }

  async updateAdamDerivation(id: string, updates: Partial<AdamDerivation>): Promise<AdamDerivation> {
    const [derivation] = await db
      .update(adamDerivations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adamDerivations.id, id))
      .returning();
    return derivation;
  }

  async deleteAdamDerivation(id: string): Promise<void> {
    await db.delete(adamDerivations).where(eq(adamDerivations.id, id));
  }

  async getAdamValidations(datasetId: string): Promise<AdamValidation[]> {
    return await db.select().from(adamValidation).where(eq(adamValidation.datasetId, datasetId));
  }

  async getAdamValidation(id: string): Promise<AdamValidation | undefined> {
    const [validation] = await db.select().from(adamValidation).where(eq(adamValidation.id, id));
    return validation;
  }

  async createAdamValidation(insertValidation: InsertAdamValidation): Promise<AdamValidation> {
    const [validation] = await db.insert(adamValidation).values(insertValidation).returning();
    return validation;
  }

  async updateAdamValidation(id: string, updates: Partial<AdamValidation>): Promise<AdamValidation> {
    const [validation] = await db
      .update(adamValidation)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(adamValidation.id, id))
      .returning();
    return validation;
  }

  async deleteAdamValidation(id: string): Promise<void> {
    await db.delete(adamValidation).where(eq(adamValidation.id, id));
  }

  // Electronic Signatures operations
  async getElectronicSignatures(projectId: string): Promise<ElectronicSignature[]> {
    return await db.select().from(electronicSignatures).where(eq(electronicSignatures.projectId, projectId));
  }

  async createElectronicSignature(signature: InsertElectronicSignature): Promise<ElectronicSignature> {
    const [created] = await db.insert(electronicSignatures).values(signature).returning();
    return created;
  }

  async updateElectronicSignature(id: string, signature: Partial<InsertElectronicSignature>): Promise<ElectronicSignature> {
    const [updated] = await db.update(electronicSignatures)
      .set(signature)
      .where(eq(electronicSignatures.id, id))
      .returning();
    return updated;
  }

  // ODM Integration methods
  async getEdmSystems(): Promise<EdmSystem[]> {
    return await db.select().from(edmSystems).orderBy(desc(edmSystems.createdAt));
  }

  async createEdmSystem(systemData: InsertEdmSystem): Promise<EdmSystem> {
    const [result] = await db.insert(edmSystems).values(systemData).returning();
    return result;
  }

  async getOdmStudies(): Promise<OdmStudy[]> {
    return await db.select().from(odmStudies).orderBy(desc(odmStudies.createdAt));
  }

  async createOdmStudy(studyData: InsertOdmStudy): Promise<OdmStudy> {
    const [result] = await db.insert(odmStudies).values(studyData).returning();
    return result;
  }

  async getOdmSyncHistory(studyId?: string): Promise<OdmSyncHistory[]> {
    if (studyId) {
      return await db
        .select()
        .from(odmSyncHistory)
        .where(eq(odmSyncHistory.studyId, studyId))
        .orderBy(desc(odmSyncHistory.createdAt));
    }
    return await db
      .select()
      .from(odmSyncHistory)
      .orderBy(desc(odmSyncHistory.createdAt));
  }

  async createOdmSyncHistory(historyData: InsertOdmSyncHistory): Promise<OdmSyncHistory> {
    const [result] = await db.insert(odmSyncHistory).values(historyData).returning();
    return result;
  }
}

export const storage = new DatabaseStorage();
