import { pgTable, text, serial, integer, boolean, timestamp, jsonb, uuid, varchar, decimal, real, bigint } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Organizations table
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  password: text("password").notNull(),
  role: text("role").default("user"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Projects table
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  name: text("name").notNull(),
  description: text("description"),
  phase: text("phase"),
  therapeuticArea: text("therapeutic_area"),
  status: text("status").default("draft"),
  progress: jsonb("progress"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Protocol documents table
export const protocolDocuments = pgTable("protocol_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  filePath: text("file_path"),
  uploadStatus: text("upload_status").default("pending"),
  analysisStatus: text("analysis_status").default("pending"),
  analysisResults: jsonb("analysis_results"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// CDASH forms table
export const cdashForms = pgTable("cdash_forms", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  formName: text("form_name").notNull(),
  formOid: text("form_oid"),
  domain: text("domain"),
  version: text("version"),
  status: text("status").default("draft"),
  formDefinition: jsonb("form_definition"),
  generatedFields: jsonb("generated_fields"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// SDTM domains table
export const sdtmDomains = pgTable("sdtm_domains", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  domainCode: text("domain_code").notNull(),
  domainName: text("domain_name").notNull(),
  class: text("class"),
  structure: text("structure"),
  keys: jsonb("keys"),
  variables: jsonb("variables"),
  mappingRules: jsonb("mapping_rules"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Validation results table
export const validationResults = pgTable("validation_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  domainId: uuid("domain_id").references(() => sdtmDomains.id),
  runId: uuid("run_id"),
  ruleId: text("rule_id"),
  severity: text("severity"),
  message: text("message"),
  location: jsonb("location"),
  fixAvailable: boolean("fix_available").default(false),
  fixApplied: boolean("fix_applied").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// File uploads table
export const fileUploads = pgTable("file_uploads", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  fileName: text("file_name").notNull(),
  fileSize: integer("file_size"),
  mimeType: text("mime_type"),
  filePath: text("file_path"),
  uploadStatus: text("upload_status").default("pending"),
  processingStatus: text("processing_status").default("pending"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// SEND-specific tables for nonclinical data
export const sendDomains = pgTable("send_domains", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  domainCode: text("domain_code").notNull(), // DM, EX, CL, BW, LB, MA, MI, etc.
  domainName: text("domain_name").notNull(),
  species: text("species").notNull(), // rat, mouse, dog, monkey, rabbit
  strain: text("strain"),
  studyPhase: text("study_phase").notNull(), // main, recovery, satellite
  dataStatus: text("data_status").default("draft").notNull(), // draft, validated, locked
  recordCount: integer("record_count").default(0),
  lastValidated: timestamp("last_validated"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sendAnimals = pgTable("send_animals", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  usubjid: text("usubjid").notNull().unique(), // unique subject identifier
  species: text("species").notNull(),
  strain: text("strain"),
  sex: text("sex").notNull(), // M, F
  age: integer("age"), // in days
  ageUnit: text("age_unit").default("DAYS"),
  bodyWeight: decimal("body_weight"),
  weightUnit: text("weight_unit").default("g"),
  treatmentGroup: text("treatment_group").notNull(),
  doseLevel: text("dose_level"),
  doseUnit: text("dose_unit"),
  route: text("route"), // IV, PO, SC, IM, etc.
  studyDay: integer("study_day"),
  animalStatus: text("animal_status").default("alive"), // alive, dead, sacrificed
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sendFindings = pgTable("send_findings", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  animalId: uuid("animal_id").references(() => sendAnimals.id),
  usubjid: text("usubjid").notNull(), // for reporting but not FK
  domain: text("domain").notNull(), // MA, MI
  organ: text("organ").notNull(),
  tissue: text("tissue"),
  finding: text("finding").notNull(),
  severity: text("severity"), // minimal, mild, moderate, severe
  distribution: text("distribution"), // focal, multifocal, diffuse
  inhandTerm: text("inhand_term"), // standardized INHAND terminology
  morphology: text("morphology"),
  treatmentRelated: boolean("treatment_related").default(false),
  backgroundLesion: boolean("background_lesion").default(false),
  studyDay: integer("study_day"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sendLabData = pgTable("send_lab_data", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  animalId: uuid("animal_id").references(() => sendAnimals.id),
  usubjid: text("usubjid").notNull(), // for reporting but not FK
  testName: text("test_name").notNull(),
  testCode: text("test_code"),
  category: text("category").notNull(), // HEMATOLOGY, CHEMISTRY, URINALYSIS, etc.
  specimen: text("specimen").notNull(), // BLOOD, SERUM, PLASMA, URINE
  result: text("result"),
  unit: text("unit"),
  referenceRange: text("reference_range"),
  abnormalFlag: text("abnormal_flag"), // L, H, N
  studyDay: integer("study_day"),
  timePoint: text("time_point"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const sendValidation = pgTable("send_validation", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  domain: text("domain").notNull(),
  ruleId: text("rule_id").notNull(),
  ruleDescription: text("rule_description").notNull(),
  severity: text("severity").notNull(), // error, warning, info
  recordId: text("record_id"),
  message: text("message").notNull(),
  status: text("status").default("open").notNull(), // open, resolved, ignored
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ADaM datasets table
export const adamDatasets = pgTable("adam_datasets", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  datasetName: text("dataset_name").notNull(),
  datasetLabel: text("dataset_label"),
  datasetType: text("dataset_type").notNull(), // BDS, OCCDS, BASIC, OTHER
  class: text("class"), // ADSL, ADAE, ADCM, ADVS, ADLB, etc.
  structure: text("structure"), // One record per subject, One record per subject per parameter, etc.
  purpose: text("purpose"),
  population: text("population"), // ITT, PP, Safety, etc.
  sourceDomains: text("source_domains").array(),
  variables: jsonb("variables"),
  recordsCount: integer("records_count").default(0),
  generationStatus: text("generation_status").default("pending"),
  generationLog: jsonb("generation_log"),
  specifications: jsonb("specifications"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ADaM variables table
export const adamVariables = pgTable("adam_variables", {
  id: uuid("id").primaryKey().defaultRandom(),
  datasetId: uuid("dataset_id").references(() => adamDatasets.id),
  variableName: text("variable_name").notNull(),
  variableLabel: text("variable_label"),
  variableType: text("variable_type"), // Numeric, Character, Date, DateTime
  variableLength: integer("variable_length"),
  variableFormat: text("variable_format"),
  derivationMethod: text("derivation_method"),
  sourceVariables: text("source_variables").array(),
  controlledTerminology: text("controlled_terminology"),
  significance: text("significance"),
  mandatory: boolean("mandatory").default(false),
  core: text("core"), // Required, Expected, Permissible
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ADaM derivations table
export const adamDerivations = pgTable("adam_derivations", {
  id: uuid("id").primaryKey().defaultRandom(),
  datasetId: uuid("dataset_id").references(() => adamDatasets.id),
  derivationName: text("derivation_name").notNull(),
  derivationType: text("derivation_type"), // Parameter, Flag, Population, Visit, etc.
  derivationLogic: text("derivation_logic"),
  sourceDatasets: text("source_datasets").array(),
  sourceVariables: text("source_variables").array(),
  targetVariables: text("target_variables").array(),
  conditions: jsonb("conditions"),
  executionOrder: integer("execution_order"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ADaM validation table
export const adamValidation = pgTable("adam_validation", {
  id: uuid("id").primaryKey().defaultRandom(),
  datasetId: uuid("dataset_id").references(() => adamDatasets.id),
  validationType: text("validation_type"), // Programming, Statistical, Clinical
  checkName: text("check_name"),
  checkDescription: text("check_description"),
  checkLogic: text("check_logic"),
  severity: text("severity"), // Error, Warning, Info
  status: text("status"), // Pass, Fail, Warning
  affectedRecords: integer("affected_records"),
  validationResults: jsonb("validation_results"),
  validationDate: timestamp("validation_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const organizationsRelations = relations(organizations, ({ many }) => ({
  users: many(users),
  projects: many(projects),
}));

export const usersRelations = relations(users, ({ one }) => ({
  organization: one(organizations, {
    fields: [users.organizationId],
    references: [organizations.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [projects.organizationId],
    references: [organizations.id],
  }),
  protocolDocuments: many(protocolDocuments),
  cdashForms: many(cdashForms),
  sdtmDomains: many(sdtmDomains),
  validationResults: many(validationResults),
  fileUploads: many(fileUploads),
  sendDomains: many(sendDomains),
  sendAnimals: many(sendAnimals),
  sendFindings: many(sendFindings),
  sendLabData: many(sendLabData),
  sendValidation: many(sendValidation),
  adamDatasets: many(adamDatasets),
}));

export const protocolDocumentsRelations = relations(protocolDocuments, ({ one }) => ({
  project: one(projects, {
    fields: [protocolDocuments.projectId],
    references: [projects.id],
  }),
}));

export const cdashFormsRelations = relations(cdashForms, ({ one }) => ({
  project: one(projects, {
    fields: [cdashForms.projectId],
    references: [projects.id],
  }),
}));

export const sdtmDomainsRelations = relations(sdtmDomains, ({ one, many }) => ({
  project: one(projects, {
    fields: [sdtmDomains.projectId],
    references: [projects.id],
  }),
  validationResults: many(validationResults),
}));

export const validationResultsRelations = relations(validationResults, ({ one }) => ({
  project: one(projects, {
    fields: [validationResults.projectId],
    references: [projects.id],
  }),
  domain: one(sdtmDomains, {
    fields: [validationResults.domainId],
    references: [sdtmDomains.id],
  }),
}));

export const fileUploadsRelations = relations(fileUploads, ({ one }) => ({
  project: one(projects, {
    fields: [fileUploads.projectId],
    references: [projects.id],
  }),
}));

// SEND Relations
export const sendDomainsRelations = relations(sendDomains, ({ one }) => ({
  project: one(projects, {
    fields: [sendDomains.projectId],
    references: [projects.id],
  }),
}));

export const sendAnimalsRelations = relations(sendAnimals, ({ one, many }) => ({
  project: one(projects, {
    fields: [sendAnimals.projectId],
    references: [projects.id],
  }),
  findings: many(sendFindings),
  labData: many(sendLabData),
}));

export const sendFindingsRelations = relations(sendFindings, ({ one }) => ({
  project: one(projects, {
    fields: [sendFindings.projectId],
    references: [projects.id],
  }),
  animal: one(sendAnimals, {
    fields: [sendFindings.animalId],
    references: [sendAnimals.id],
  }),
}));

export const sendLabDataRelations = relations(sendLabData, ({ one }) => ({
  project: one(projects, {
    fields: [sendLabData.projectId],
    references: [projects.id],
  }),
  animal: one(sendAnimals, {
    fields: [sendLabData.animalId],
    references: [sendAnimals.id],
  }),
}));

export const sendValidationRelations = relations(sendValidation, ({ one }) => ({
  project: one(projects, {
    fields: [sendValidation.projectId],
    references: [projects.id],
  }),
}));

// ADaM Relations
export const adamDatasetsRelations = relations(adamDatasets, ({ one, many }) => ({
  project: one(projects, {
    fields: [adamDatasets.projectId],
    references: [projects.id],
  }),
  variables: many(adamVariables),
  derivations: many(adamDerivations),
  validation: many(adamValidation),
}));

export const adamVariablesRelations = relations(adamVariables, ({ one }) => ({
  dataset: one(adamDatasets, {
    fields: [adamVariables.datasetId],
    references: [adamDatasets.id],
  }),
}));

export const adamDerivationsRelations = relations(adamDerivations, ({ one }) => ({
  dataset: one(adamDatasets, {
    fields: [adamDerivations.datasetId],
    references: [adamDatasets.id],
  }),
}));

export const adamValidationRelations = relations(adamValidation, ({ one }) => ({
  dataset: one(adamDatasets, {
    fields: [adamValidation.datasetId],
    references: [adamDatasets.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProtocolDocumentSchema = createInsertSchema(protocolDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCdashFormSchema = createInsertSchema(cdashForms).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSdtmDomainSchema = createInsertSchema(sdtmDomains).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertValidationResultSchema = createInsertSchema(validationResults).omit({
  id: true,
  createdAt: true,
});

export const insertFileUploadSchema = createInsertSchema(fileUploads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// SEND Insert schemas
export const insertSendDomainSchema = createInsertSchema(sendDomains).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSendAnimalSchema = createInsertSchema(sendAnimals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSendFindingSchema = createInsertSchema(sendFindings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSendLabDataSchema = createInsertSchema(sendLabData).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSendValidationSchema = createInsertSchema(sendValidation).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// ADaM Insert schemas
export const insertAdamDatasetSchema = createInsertSchema(adamDatasets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdamVariableSchema = createInsertSchema(adamVariables).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdamDerivationSchema = createInsertSchema(adamDerivations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAdamValidationSchema = createInsertSchema(adamValidation).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type Organization = typeof organizations.$inferSelect;
export type User = typeof users.$inferSelect;

// Audit Trail System - 21 CFR Part 11 Compliance
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  userId: integer("user_id").references(() => users.id),
  tableName: varchar("table_name").notNull(),
  recordId: varchar("record_id").notNull(),
  action: varchar("action").notNull(), // CREATE, UPDATE, DELETE
  fieldName: varchar("field_name"),
  oldValue: text("old_value"),
  newValue: text("new_value"),
  reasonForChange: text("reason_for_change"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  electronicSignature: text("electronic_signature"),
  signatureTimestamp: timestamp("signature_timestamp"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  project: one(projects, {
    fields: [auditLogs.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

// System Access Logs
export const systemAccessLog = pgTable("system_access_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").references(() => users.id),
  accessType: varchar("access_type").notNull(), // LOGIN, LOGOUT, ACCESS_DENIED
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  sessionId: varchar("session_id"),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const systemAccessLogRelations = relations(systemAccessLog, ({ one }) => ({
  user: one(users, {
    fields: [systemAccessLog.userId],
    references: [users.id],
  }),
}));

export type SystemAccessLog = typeof systemAccessLog.$inferSelect;
export type InsertSystemAccessLog = typeof systemAccessLog.$inferInsert;

// Electronic Signatures
export const electronicSignatures = pgTable("electronic_signatures", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  userId: integer("user_id").references(() => users.id),
  documentType: varchar("document_type").notNull(), // PROTOCOL, DATASET, VALIDATION, etc.
  documentId: varchar("document_id").notNull(),
  signatureType: varchar("signature_type").notNull(), // APPROVAL, REVIEW, ELECTRONIC_SIGNATURE
  signatureValue: text("signature_value").notNull(), // Encrypted signature
  signatureTimestamp: timestamp("signature_timestamp").defaultNow().notNull(),
  reasonForSigning: text("reason_for_signing"),
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  isValid: boolean("is_valid").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const electronicSignaturesRelations = relations(electronicSignatures, ({ one }) => ({
  project: one(projects, {
    fields: [electronicSignatures.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [electronicSignatures.userId],
    references: [users.id],
  }),
}));

export type ElectronicSignature = typeof electronicSignatures.$inferSelect;
export type InsertElectronicSignature = typeof electronicSignatures.$inferInsert;

// ODM Integration Tables
export const edmSystems = pgTable("edm_systems", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // MEDIDATA, ORACLE, VEEVA, CUSTOM
  endpoint: varchar("endpoint").notNull(),
  version: varchar("version"),
  authType: varchar("auth_type").notNull(), // BASIC, OAUTH, API_KEY
  credentials: text("credentials"), // Encrypted credentials
  isActive: boolean("is_active").default(true),
  lastSync: timestamp("last_sync"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const odmStudies = pgTable("odm_studies", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  edmSystemId: uuid("edm_system_id").references(() => edmSystems.id),
  studyOid: varchar("study_oid").notNull(),
  studyName: varchar("study_name").notNull(),
  studyDescription: text("study_description"),
  protocolName: varchar("protocol_name"),
  studyStatus: varchar("study_status"), // DRAFT, ACTIVE, COMPLETED
  odmXml: text("odm_xml"), // Full ODM XML content
  lastImport: timestamp("last_import"),
  lastExport: timestamp("last_export"),
  syncStatus: varchar("sync_status").default("PENDING"), // PENDING, SYNCING, SYNCED, ERROR
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const odmForms = pgTable("odm_forms", {
  id: uuid("id").primaryKey().defaultRandom(),
  studyId: uuid("study_id").references(() => odmStudies.id),
  formOid: varchar("form_oid").notNull(),
  formName: varchar("form_name").notNull(),
  formType: varchar("form_type"), // CRF, LOG, DERIVED
  repeating: boolean("repeating").default(false),
  formXml: text("form_xml"),
  cdashFormId: uuid("cdash_form_id").references(() => cdashForms.id),
  mappingStatus: varchar("mapping_status").default("UNMAPPED"), // UNMAPPED, MAPPED, VALIDATED
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const odmFields = pgTable("odm_fields", {
  id: uuid("id").primaryKey().defaultRandom(),
  formId: uuid("form_id").references(() => odmForms.id),
  itemOid: varchar("item_oid").notNull(),
  itemName: varchar("item_name").notNull(),
  dataType: varchar("data_type").notNull(), // TEXT, INTEGER, FLOAT, DATE, DATETIME, BOOLEAN
  length: integer("length"),
  significantDigits: integer("significant_digits"),
  mandatory: boolean("mandatory").default(false),
  keySequence: integer("key_sequence"),
  codelist: text("codelist"),
  fieldXml: text("field_xml"),
  sdtmVariable: varchar("sdtm_variable"),
  sdtmDomain: varchar("sdtm_domain"),
  mappingStatus: varchar("mapping_status").default("UNMAPPED"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const odmSyncHistory = pgTable("odm_sync_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  studyId: uuid("study_id").references(() => odmStudies.id),
  syncType: varchar("sync_type").notNull(), // IMPORT, EXPORT, BIDIRECTIONAL
  direction: varchar("direction").notNull(), // INBOUND, OUTBOUND
  status: varchar("status").notNull(), // SUCCESS, FAILED, PARTIAL
  recordsProcessed: integer("records_processed").default(0),
  recordsSuccess: integer("records_success").default(0),
  recordsError: integer("records_error").default(0),
  errorLog: text("error_log"),
  syncDetails: text("sync_details"),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const edmSystemsRelations = relations(edmSystems, ({ many }) => ({
  studies: many(odmStudies),
}));

export const odmStudiesRelations = relations(odmStudies, ({ one, many }) => ({
  project: one(projects, {
    fields: [odmStudies.projectId],
    references: [projects.id],
  }),
  edmSystem: one(edmSystems, {
    fields: [odmStudies.edmSystemId],
    references: [edmSystems.id],
  }),
  forms: many(odmForms),
  syncHistory: many(odmSyncHistory),
}));

export const odmFormsRelations = relations(odmForms, ({ one, many }) => ({
  study: one(odmStudies, {
    fields: [odmForms.studyId],
    references: [odmStudies.id],
  }),
  cdashForm: one(cdashForms, {
    fields: [odmForms.cdashFormId],
    references: [cdashForms.id],
  }),
  fields: many(odmFields),
}));

export const odmFieldsRelations = relations(odmFields, ({ one }) => ({
  form: one(odmForms, {
    fields: [odmFields.formId],
    references: [odmForms.id],
  }),
}));

export const odmSyncHistoryRelations = relations(odmSyncHistory, ({ one }) => ({
  study: one(odmStudies, {
    fields: [odmSyncHistory.studyId],
    references: [odmStudies.id],
  }),
}));

// Types
export type EdmSystem = typeof edmSystems.$inferSelect;
export type InsertEdmSystem = typeof edmSystems.$inferInsert;
export type OdmStudy = typeof odmStudies.$inferSelect;
export type InsertOdmStudy = typeof odmStudies.$inferInsert;
export type OdmForm = typeof odmForms.$inferSelect;
export type InsertOdmForm = typeof odmForms.$inferInsert;
export type OdmField = typeof odmFields.$inferSelect;
export type InsertOdmField = typeof odmFields.$inferInsert;
export type OdmSyncHistory = typeof odmSyncHistory.$inferSelect;
export type InsertOdmSyncHistory = typeof odmSyncHistory.$inferInsert;


export type Project = typeof projects.$inferSelect;
export type ProtocolDocument = typeof protocolDocuments.$inferSelect;
export type CdashForm = typeof cdashForms.$inferSelect;
export type SdtmDomain = typeof sdtmDomains.$inferSelect;
export type ValidationResult = typeof validationResults.$inferSelect;
export type FileUpload = typeof fileUploads.$inferSelect;

// SEND Types
export type SendDomain = typeof sendDomains.$inferSelect;
export type SendAnimal = typeof sendAnimals.$inferSelect;
export type SendFinding = typeof sendFindings.$inferSelect;
export type SendLabData = typeof sendLabData.$inferSelect;
export type SendValidation = typeof sendValidation.$inferSelect;

// ADaM Types
export type AdamDataset = typeof adamDatasets.$inferSelect;
export type AdamVariable = typeof adamVariables.$inferSelect;
export type AdamDerivation = typeof adamDerivations.$inferSelect;
export type AdamValidation = typeof adamValidation.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type InsertProtocolDocument = z.infer<typeof insertProtocolDocumentSchema>;
export type InsertCdashForm = z.infer<typeof insertCdashFormSchema>;
export type InsertSdtmDomain = z.infer<typeof insertSdtmDomainSchema>;
export type InsertValidationResult = z.infer<typeof insertValidationResultSchema>;
export type InsertFileUpload = z.infer<typeof insertFileUploadSchema>;

// SEND Insert Types
export type InsertSendDomain = z.infer<typeof insertSendDomainSchema>;
export type InsertSendAnimal = z.infer<typeof insertSendAnimalSchema>;
export type InsertSendFinding = z.infer<typeof insertSendFindingSchema>;
export type InsertSendLabData = z.infer<typeof insertSendLabDataSchema>;
export type InsertSendValidation = z.infer<typeof insertSendValidationSchema>;

// ADaM Insert Types
export type InsertAdamDataset = z.infer<typeof insertAdamDatasetSchema>;
export type InsertAdamVariable = z.infer<typeof insertAdamVariableSchema>;
export type InsertAdamDerivation = z.infer<typeof insertAdamDerivationSchema>;
export type InsertAdamValidation = z.infer<typeof insertAdamValidationSchema>;

// Collaboration Tables
export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").references(() => organizations.id),
  name: varchar("name").notNull(),
  description: text("description"),
  teamType: varchar("team_type").default("STUDY_TEAM"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  teamId: uuid("team_id").references(() => teams.id),
  userId: integer("user_id").references(() => users.id),
  role: varchar("role").notNull().default("MEMBER"),
  permissions: text("permissions").array(),
  joinedAt: timestamp("joined_at").defaultNow(),
  status: varchar("status").default("ACTIVE"),
});

export const projectCollaborators = pgTable("project_collaborators", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  userId: integer("user_id").references(() => users.id),
  role: varchar("role").notNull().default("VIEWER"),
  permissions: text("permissions").array(),
  invitedBy: integer("invited_by").references(() => users.id),
  invitedAt: timestamp("invited_at").defaultNow(),
  joinedAt: timestamp("joined_at"),
  status: varchar("status").default("PENDING"),
});

export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  userId: integer("user_id").references(() => users.id),
  entityType: varchar("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  content: text("content").notNull(),
  parentId: uuid("parent_id").references(() => comments.id),
  status: varchar("status").default("ACTIVE"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const approvalWorkflows = pgTable("approval_workflows", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  name: varchar("name").notNull(),
  description: text("description"),
  workflowType: varchar("workflow_type").notNull(),
  steps: jsonb("steps").notNull(),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const approvalRequests = pgTable("approval_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  workflowId: uuid("workflow_id").references(() => approvalWorkflows.id),
  projectId: uuid("project_id").references(() => projects.id),
  entityType: varchar("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  requestedBy: integer("requested_by").references(() => users.id),
  currentStep: integer("current_step").default(1),
  status: varchar("status").default("PENDING"),
  requestData: jsonb("request_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const approvalActions = pgTable("approval_actions", {
  id: uuid("id").primaryKey().defaultRandom(),
  requestId: uuid("request_id").references(() => approvalRequests.id),
  userId: integer("user_id").references(() => users.id),
  action: varchar("action").notNull(),
  stepNumber: integer("step_number").notNull(),
  comment: text("comment"),
  actionData: jsonb("action_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Collaboration Relations
export const teamsRelations = relations(teams, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [teams.organizationId],
    references: [organizations.id],
  }),
  creator: one(users, {
    fields: [teams.createdBy],
    references: [users.id],
  }),
  members: many(teamMembers),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [teamMembers.userId],
    references: [users.id],
  }),
}));

export const projectCollaboratorsRelations = relations(projectCollaborators, ({ one }) => ({
  project: one(projects, {
    fields: [projectCollaborators.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [projectCollaborators.userId],
    references: [users.id],
  }),
  inviter: one(users, {
    fields: [projectCollaborators.invitedBy],
    references: [users.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  project: one(projects, {
    fields: [comments.projectId],
    references: [projects.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id],
  }),
  replies: many(comments),
}));

export const approvalWorkflowsRelations = relations(approvalWorkflows, ({ one, many }) => ({
  project: one(projects, {
    fields: [approvalWorkflows.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [approvalWorkflows.createdBy],
    references: [users.id],
  }),
  requests: many(approvalRequests),
}));

export const approvalRequestsRelations = relations(approvalRequests, ({ one, many }) => ({
  workflow: one(approvalWorkflows, {
    fields: [approvalRequests.workflowId],
    references: [approvalWorkflows.id],
  }),
  project: one(projects, {
    fields: [approvalRequests.projectId],
    references: [projects.id],
  }),
  requester: one(users, {
    fields: [approvalRequests.requestedBy],
    references: [users.id],
  }),
  actions: many(approvalActions),
}));

export const approvalActionsRelations = relations(approvalActions, ({ one }) => ({
  request: one(approvalRequests, {
    fields: [approvalActions.requestId],
    references: [approvalRequests.id],
  }),
  user: one(users, {
    fields: [approvalActions.userId],
    references: [users.id],
  }),
}));

// Collaboration Insert Schemas
export const insertTeamSchema = createInsertSchema(teams).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertProjectCollaboratorSchema = createInsertSchema(projectCollaborators).omit({
  id: true,
  invitedAt: true,
  joinedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApprovalWorkflowSchema = createInsertSchema(approvalWorkflows).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApprovalRequestSchema = createInsertSchema(approvalRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertApprovalActionSchema = createInsertSchema(approvalActions).omit({
  id: true,
  createdAt: true,
});

// Collaboration Types
export type Team = typeof teams.$inferSelect;
export type InsertTeam = z.infer<typeof insertTeamSchema>;
export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;
export type ProjectCollaborator = typeof projectCollaborators.$inferSelect;
export type InsertProjectCollaborator = z.infer<typeof insertProjectCollaboratorSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;
export type InsertApprovalWorkflow = z.infer<typeof insertApprovalWorkflowSchema>;
export type ApprovalRequest = typeof approvalRequests.$inferSelect;
export type InsertApprovalRequest = z.infer<typeof insertApprovalRequestSchema>;
export type ApprovalAction = typeof approvalActions.$inferSelect;
export type InsertApprovalAction = z.infer<typeof insertApprovalActionSchema>;

// Import/Export Tables
export const importJobs = pgTable("import_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  jobName: varchar("job_name").notNull(),
  importType: varchar("import_type").notNull(),
  sourceFormat: varchar("source_format").notNull(),
  targetFormat: varchar("target_format").notNull(),
  filePath: varchar("file_path"),
  status: varchar("status").default("PENDING"),
  progressPercentage: integer("progress_percentage").default(0),
  totalRecords: integer("total_records").default(0),
  processedRecords: integer("processed_records").default(0),
  errorCount: integer("error_count").default(0),
  importOptions: jsonb("import_options"),
  mappingConfig: jsonb("mapping_config"),
  validationResults: jsonb("validation_results"),
  errorLog: jsonb("error_log"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

export const exportJobs = pgTable("export_jobs", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  jobName: varchar("job_name").notNull(),
  exportType: varchar("export_type").notNull(),
  sourceFormat: varchar("source_format").notNull(),
  targetFormat: varchar("target_format").notNull(),
  outputPath: varchar("output_path"),
  status: varchar("status").default("PENDING"),
  progressPercentage: integer("progress_percentage").default(0),
  totalRecords: integer("total_records").default(0),
  processedRecords: integer("processed_records").default(0),
  exportOptions: jsonb("export_options"),
  filterCriteria: jsonb("filter_criteria"),
  transformationRules: jsonb("transformation_rules"),
  outputMetadata: jsonb("output_metadata"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
});

export const dataMappings = pgTable("data_mappings", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  mappingName: varchar("mapping_name").notNull(),
  mappingType: varchar("mapping_type").notNull(),
  sourceSchema: jsonb("source_schema").notNull(),
  targetSchema: jsonb("target_schema").notNull(),
  fieldMappings: jsonb("field_mappings").notNull(),
  transformationRules: jsonb("transformation_rules"),
  validationRules: jsonb("validation_rules"),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const dataTransformationTemplates = pgTable("data_transformation_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  templateName: varchar("template_name").notNull(),
  templateType: varchar("template_type").notNull(),
  description: text("description"),
  sourceFormat: varchar("source_format").notNull(),
  targetFormat: varchar("target_format").notNull(),
  transformationConfig: jsonb("transformation_config").notNull(),
  validationRules: jsonb("validation_rules"),
  isPublic: boolean("is_public").default(false),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Import/Export Relations
export const importJobsRelations = relations(importJobs, ({ one }) => ({
  project: one(projects, {
    fields: [importJobs.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [importJobs.createdBy],
    references: [users.id],
  }),
}));

export const exportJobsRelations = relations(exportJobs, ({ one }) => ({
  project: one(projects, {
    fields: [exportJobs.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [exportJobs.createdBy],
    references: [users.id],
  }),
}));

export const dataMappingsRelations = relations(dataMappings, ({ one }) => ({
  project: one(projects, {
    fields: [dataMappings.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [dataMappings.createdBy],
    references: [users.id],
  }),
}));

export const dataTransformationTemplatesRelations = relations(dataTransformationTemplates, ({ one }) => ({
  creator: one(users, {
    fields: [dataTransformationTemplates.createdBy],
    references: [users.id],
  }),
}));

// Import/Export Insert Schemas
export const insertImportJobSchema = createInsertSchema(importJobs).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  completedAt: true,
});

export const insertExportJobSchema = createInsertSchema(exportJobs).omit({
  id: true,
  createdAt: true,
  startedAt: true,
  completedAt: true,
});

export const insertDataMappingSchema = createInsertSchema(dataMappings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDataTransformationTemplateSchema = createInsertSchema(dataTransformationTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Import/Export Types
export type ImportJob = typeof importJobs.$inferSelect;
export type InsertImportJob = z.infer<typeof insertImportJobSchema>;
export type ExportJob = typeof exportJobs.$inferSelect;
export type InsertExportJob = z.infer<typeof insertExportJobSchema>;
export type DataMapping = typeof dataMappings.$inferSelect;
export type InsertDataMapping = z.infer<typeof insertDataMappingSchema>;
export type DataTransformationTemplate = typeof dataTransformationTemplates.$inferSelect;
export type InsertDataTransformationTemplate = z.infer<typeof insertDataTransformationTemplateSchema>;

// Regulatory Submission Tables
export const submissionPackages = pgTable("submission_packages", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  packageName: varchar("package_name").notNull(),
  packageType: varchar("package_type").notNull(),
  regulatoryAgency: varchar("regulatory_agency").notNull(),
  submissionType: varchar("submission_type").notNull(),
  studyPhase: varchar("study_phase"),
  indication: varchar("indication"),
  status: varchar("status").default("DRAFT"),
  version: varchar("version").default("1.0"),
  packageConfig: jsonb("package_config"),
  includedDomains: jsonb("included_domains"),
  validationResults: jsonb("validation_results"),
  packageMetadata: jsonb("package_metadata"),
  fileStructure: jsonb("file_structure"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  submittedAt: timestamp("submitted_at"),
  approvedAt: timestamp("approved_at"),
});

export const submissionDocuments = pgTable("submission_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  packageId: uuid("package_id").references(() => submissionPackages.id),
  documentName: varchar("document_name").notNull(),
  documentType: varchar("document_type").notNull(),
  filePath: varchar("file_path"),
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type"),
  documentMetadata: jsonb("document_metadata"),
  validationStatus: varchar("validation_status").default("PENDING"),
  validationResults: jsonb("validation_results"),
  generatedAt: timestamp("generated_at").defaultNow(),
  isRequired: boolean("is_required").default(true),
  sortOrder: integer("sort_order").default(0),
});

export const submissionValidations = pgTable("submission_validations", {
  id: uuid("id").primaryKey().defaultRandom(),
  packageId: uuid("package_id").references(() => submissionPackages.id),
  validationType: varchar("validation_type").notNull(),
  validationRule: varchar("validation_rule").notNull(),
  validationStatus: varchar("validation_status").notNull(),
  validationMessage: text("validation_message"),
  validationDetails: jsonb("validation_details"),
  severity: varchar("severity").default("ERROR"),
  entityType: varchar("entity_type"),
  entityId: varchar("entity_id"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: integer("resolved_by").references(() => users.id),
});

export const submissionTemplates = pgTable("submission_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  templateName: varchar("template_name").notNull(),
  templateType: varchar("template_type").notNull(),
  regulatoryAgency: varchar("regulatory_agency").notNull(),
  submissionType: varchar("submission_type").notNull(),
  templateConfig: jsonb("template_config").notNull(),
  requiredDocuments: jsonb("required_documents").notNull(),
  validationRules: jsonb("validation_rules"),
  fileStructure: jsonb("file_structure"),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Regulatory Submission Relations
export const submissionPackagesRelations = relations(submissionPackages, ({ one, many }) => ({
  project: one(projects, {
    fields: [submissionPackages.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [submissionPackages.createdBy],
    references: [users.id],
  }),
  documents: many(submissionDocuments),
  validations: many(submissionValidations),
}));

export const submissionDocumentsRelations = relations(submissionDocuments, ({ one }) => ({
  package: one(submissionPackages, {
    fields: [submissionDocuments.packageId],
    references: [submissionPackages.id],
  }),
}));

export const submissionValidationsRelations = relations(submissionValidations, ({ one }) => ({
  package: one(submissionPackages, {
    fields: [submissionValidations.packageId],
    references: [submissionPackages.id],
  }),
  resolver: one(users, {
    fields: [submissionValidations.resolvedBy],
    references: [users.id],
  }),
}));

export const submissionTemplatesRelations = relations(submissionTemplates, ({ one }) => ({
  creator: one(users, {
    fields: [submissionTemplates.createdBy],
    references: [users.id],
  }),
}));

// Regulatory Submission Insert Schemas
export const insertSubmissionPackageSchema = createInsertSchema(submissionPackages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  submittedAt: true,
  approvedAt: true,
});

export const insertSubmissionDocumentSchema = createInsertSchema(submissionDocuments).omit({
  id: true,
  generatedAt: true,
});

export const insertSubmissionValidationSchema = createInsertSchema(submissionValidations).omit({
  id: true,
  createdAt: true,
  resolvedAt: true,
});

export const insertSubmissionTemplateSchema = createInsertSchema(submissionTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Regulatory Submission Types
export type SubmissionPackage = typeof submissionPackages.$inferSelect;
export type InsertSubmissionPackage = z.infer<typeof insertSubmissionPackageSchema>;
export type SubmissionDocument = typeof submissionDocuments.$inferSelect;
export type InsertSubmissionDocument = z.infer<typeof insertSubmissionDocumentSchema>;
export type SubmissionValidation = typeof submissionValidations.$inferSelect;
export type InsertSubmissionValidation = z.infer<typeof insertSubmissionValidationSchema>;

// Analytics and Dashboard Tables
export const studyMetrics = pgTable("study_metrics", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  metricType: varchar("metric_type").notNull(), // 'progress', 'quality', 'timeline', 'cost', 'compliance'
  metricName: varchar("metric_name").notNull(),
  metricValue: real("metric_value").notNull(),
  metricUnit: varchar("metric_unit"), // 'percentage', 'days', 'dollars', 'count'
  measurementDate: timestamp("measurement_date").notNull().defaultNow(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const costTracking = pgTable("cost_tracking", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  costCategory: varchar("cost_category").notNull(), // 'personnel', 'technology', 'regulatory', 'data_management'
  costType: varchar("cost_type").notNull(), // 'planned', 'actual', 'forecast'
  amount: real("amount").notNull(),
  currency: varchar("currency").notNull().default('USD'),
  description: text("description"),
  dateIncurred: timestamp("date_incurred").notNull(),
  budgetAllocation: real("budget_allocation"),
  resourceId: varchar("resource_id"),
  approvedBy: integer("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const timelineTracking = pgTable("timeline_tracking", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  taskName: varchar("task_name").notNull(),
  taskType: varchar("task_type").notNull(), // 'milestone', 'activity', 'deliverable'
  plannedStartDate: timestamp("planned_start_date"),
  plannedEndDate: timestamp("planned_end_date"),
  actualStartDate: timestamp("actual_start_date"),
  actualEndDate: timestamp("actual_end_date"),
  status: varchar("status").notNull().default('PLANNED'), // 'PLANNED', 'IN_PROGRESS', 'COMPLETED', 'DELAYED', 'CANCELLED'
  completionPercentage: real("completion_percentage").default(0),
  dependencies: jsonb("dependencies"),
  assignedTo: integer("assigned_to"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Custom Validation Rules
export const customValidationRules = pgTable("custom_validation_rules", {
  id: uuid("id").primaryKey().defaultRandom(),
  ruleName: varchar("rule_name").notNull(),
  ruleType: varchar("rule_type").notNull(), // 'DATA_QUALITY', 'CDISC_COMPLIANCE', 'REGULATORY', 'CUSTOM'
  ruleCategory: varchar("rule_category").notNull(), // 'SDTM', 'ADaM', 'SEND', 'DEFINE_XML'
  ruleDescription: text("rule_description"),
  ruleLogic: jsonb("rule_logic").notNull(),
  severity: varchar("severity").notNull().default('WARNING'), // 'ERROR', 'WARNING', 'INFO'
  regulatoryAgency: varchar("regulatory_agency"), // 'FDA', 'EMA', 'PMDA', 'ALL'
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by"),
  approvedBy: integer("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const validationRulesets = pgTable("validation_rulesets", {
  id: uuid("id").primaryKey().defaultRandom(),
  rulesetName: varchar("ruleset_name").notNull(),
  rulesetType: varchar("ruleset_type").notNull(), // 'SPONSOR', 'REGULATORY', 'STANDARD', 'CUSTOM'
  description: text("description"),
  regulatoryAgency: varchar("regulatory_agency"),
  sponsorId: varchar("sponsor_id"),
  rules: jsonb("rules"), // Array of rule IDs
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  createdBy: integer("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Version Control and Change Management
export const datasetVersions = pgTable("dataset_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  datasetName: varchar("dataset_name").notNull(),
  datasetType: varchar("dataset_type").notNull(), // 'SDTM', 'ADaM', 'SEND', 'RAW'
  versionNumber: varchar("version_number").notNull(),
  versionType: varchar("version_type").notNull(), // 'MAJOR', 'MINOR', 'PATCH', 'HOTFIX'
  changeDescription: text("change_description"),
  changeReason: varchar("change_reason"), // 'BUG_FIX', 'ENHANCEMENT', 'REGULATORY_CHANGE', 'DATA_UPDATE'
  filePath: varchar("file_path"),
  fileSize: bigint("file_size", { mode: "number" }),
  checksum: varchar("checksum"),
  recordCount: integer("record_count"),
  previousVersionId: varchar("previous_version_id"),
  status: varchar("status").notNull().default('DRAFT'), // 'DRAFT', 'REVIEW', 'APPROVED', 'RELEASED', 'ARCHIVED'
  createdBy: integer("created_by"),
  approvedBy: integer("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const changeRequests = pgTable("change_requests", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id").references(() => projects.id),
  requestType: varchar("request_type").notNull(), // 'DATA_CHANGE', 'SCHEMA_CHANGE', 'VALIDATION_CHANGE', 'PROCESS_CHANGE'
  title: varchar("title").notNull(),
  description: text("description"),
  priority: varchar("priority").notNull().default('MEDIUM'), // 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
  status: varchar("status").notNull().default('PENDING'), // 'PENDING', 'APPROVED', 'REJECTED', 'IMPLEMENTED', 'CANCELLED'
  impactAssessment: jsonb("impact_assessment"),
  affectedDatasets: jsonb("affected_datasets"),
  requestedBy: integer("requested_by"),
  assignedTo: integer("assigned_to"),
  approvedBy: integer("approved_by"),
  implementedBy: integer("implemented_by"),
  requestDate: timestamp("request_date").defaultNow(),
  approvalDate: timestamp("approval_date"),
  implementationDate: timestamp("implementation_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

// Performance Benchmarks
export const performanceBenchmarks = pgTable("performance_benchmarks", {
  id: uuid("id").primaryKey().defaultRandom(),
  benchmarkName: varchar("benchmark_name").notNull(),
  benchmarkType: varchar("benchmark_type").notNull(), // 'INDUSTRY', 'INTERNAL', 'REGULATORY'
  category: varchar("category").notNull(), // 'TIMELINE', 'COST', 'QUALITY', 'COMPLIANCE'
  therapeuticArea: varchar("therapeutic_area"),
  studyPhase: varchar("study_phase"),
  benchmarkValue: real("benchmark_value").notNull(),
  benchmarkUnit: varchar("benchmark_unit"),
  confidenceLevel: real("confidence_level"),
  dataSource: varchar("data_source"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow()
});

// Analytics Relations
export const studyMetricsRelations = relations(studyMetrics, ({ one }) => ({
  project: one(projects, {
    fields: [studyMetrics.projectId],
    references: [projects.id],
  }),
}));

export const costTrackingRelations = relations(costTracking, ({ one }) => ({
  project: one(projects, {
    fields: [costTracking.projectId],
    references: [projects.id],
  }),
}));

export const timelineTrackingRelations = relations(timelineTracking, ({ one }) => ({
  project: one(projects, {
    fields: [timelineTracking.projectId],
    references: [projects.id],
  }),
  assignee: one(users, {
    fields: [timelineTracking.assignedTo],
    references: [users.id],
  }),
}));

export const customValidationRulesRelations = relations(customValidationRules, ({ one }) => ({
  creator: one(users, {
    fields: [customValidationRules.createdBy],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [customValidationRules.approvedBy],
    references: [users.id],
  }),
}));

export const validationRulesetsRelations = relations(validationRulesets, ({ one }) => ({
  creator: one(users, {
    fields: [validationRulesets.createdBy],
    references: [users.id],
  }),
}));

export const datasetVersionsRelations = relations(datasetVersions, ({ one }) => ({
  project: one(projects, {
    fields: [datasetVersions.projectId],
    references: [projects.id],
  }),
  creator: one(users, {
    fields: [datasetVersions.createdBy],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [datasetVersions.approvedBy],
    references: [users.id],
  }),
}));

export const changeRequestsRelations = relations(changeRequests, ({ one }) => ({
  project: one(projects, {
    fields: [changeRequests.projectId],
    references: [projects.id],
  }),
  requester: one(users, {
    fields: [changeRequests.requestedBy],
    references: [users.id],
  }),
  assignee: one(users, {
    fields: [changeRequests.assignedTo],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [changeRequests.approvedBy],
    references: [users.id],
  }),
  implementer: one(users, {
    fields: [changeRequests.implementedBy],
    references: [users.id],
  }),
}));

// Insert Schemas
export const insertStudyMetricSchema = createInsertSchema(studyMetrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCostTrackingSchema = createInsertSchema(costTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTimelineTrackingSchema = createInsertSchema(timelineTracking).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomValidationRuleSchema = createInsertSchema(customValidationRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertValidationRulesetSchema = createInsertSchema(validationRulesets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDatasetVersionSchema = createInsertSchema(datasetVersions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChangeRequestSchema = createInsertSchema(changeRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPerformanceBenchmarkSchema = createInsertSchema(performanceBenchmarks).omit({
  id: true,
  createdAt: true,
});

// Export Types
export type StudyMetric = typeof studyMetrics.$inferSelect;
export type InsertStudyMetric = z.infer<typeof insertStudyMetricSchema>;

export type CostTracking = typeof costTracking.$inferSelect;
export type InsertCostTracking = z.infer<typeof insertCostTrackingSchema>;

export type TimelineTracking = typeof timelineTracking.$inferSelect;
export type InsertTimelineTracking = z.infer<typeof insertTimelineTrackingSchema>;

export type CustomValidationRule = typeof customValidationRules.$inferSelect;
export type InsertCustomValidationRule = z.infer<typeof insertCustomValidationRuleSchema>;

export type ValidationRuleset = typeof validationRulesets.$inferSelect;
export type InsertValidationRuleset = z.infer<typeof insertValidationRulesetSchema>;

export type DatasetVersion = typeof datasetVersions.$inferSelect;
export type InsertDatasetVersion = z.infer<typeof insertDatasetVersionSchema>;

export type ChangeRequest = typeof changeRequests.$inferSelect;
export type InsertChangeRequest = z.infer<typeof insertChangeRequestSchema>;

export type PerformanceBenchmark = typeof performanceBenchmarks.$inferSelect;
export type InsertPerformanceBenchmark = z.infer<typeof insertPerformanceBenchmarkSchema>;
export type SubmissionTemplate = typeof submissionTemplates.$inferSelect;
export type InsertSubmissionTemplate = z.infer<typeof insertSubmissionTemplateSchema>;
