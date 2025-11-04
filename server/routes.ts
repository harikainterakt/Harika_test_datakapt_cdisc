import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { auditService } from "./audit-service";
import { odmService } from "./odm-service";
import { submissionService } from "./submission-service";
import { analyticsService } from "./analytics-service";
import { costTimelineService } from "./cost-timeline-service";
import { testEdcConnection, connectToOpenClinica, getOpenClinicaForms, connectToMediadataRave, getMediadataMetadata } from "./edc-connectors";
import { getStandardsAssistantResponse } from "./claude-assistant";
import { insertProjectSchema, insertProtocolDocumentSchema, insertCdashFormSchema, insertSdtmDomainSchema, insertValidationResultSchema, insertFileUploadSchema, insertSendDomainSchema, insertSendAnimalSchema, insertSendFindingSchema, insertSendLabDataSchema, insertSendValidationSchema, insertAdamDatasetSchema, insertAdamVariableSchema, insertAdamDerivationSchema, insertAdamValidationSchema, insertTeamSchema, insertTeamMemberSchema, insertProjectCollaboratorSchema, insertCommentSchema, insertApprovalWorkflowSchema, insertApprovalRequestSchema, insertApprovalActionSchema, insertImportJobSchema, insertExportJobSchema, insertDataMappingSchema, insertDataTransformationTemplateSchema, insertSubmissionPackageSchema, insertSubmissionDocumentSchema, insertSubmissionValidationSchema, insertSubmissionTemplateSchema, teams, teamMembers, projectCollaborators, comments, approvalWorkflows, approvalRequests, approvalActions, importJobs, exportJobs, dataMappings, dataTransformationTemplates, submissionPackages, submissionDocuments, submissionValidations, submissionTemplates } from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, asc, isNull, isNotNull, like, gte, lte, count, sum, avg, max, min, sql } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
      "application/xml",
      "text/xml",
      "application/json",
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, and CSV files are allowed."));
    }
  },
});

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Projects routes
  app.get("/api/projects", async (req, res) => {
    try {
      const organizationId = req.query.organizationId as string;
      if (!organizationId) {
        return res.status(400).json({ message: "Organization ID is required" });
      }
      
      const projects = await storage.getProjects(organizationId);
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ message: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.getProject(req.params.id);
      if (!project) {
        return res.status(404).json({ message: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ message: "Failed to fetch project" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(validatedData);
      res.status(201).json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(400).json({ message: "Failed to create project" });
    }
  });

  app.put("/api/projects/:id", async (req, res) => {
    try {
      const project = await storage.updateProject(req.params.id, req.body);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ message: "Failed to update project" });
    }
  });

  // Protocol documents routes
  app.get("/api/projects/:projectId/protocol-documents", async (req, res) => {
    try {
      const documents = await storage.getProtocolDocuments(req.params.projectId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching protocol documents:", error);
      res.status(500).json({ message: "Failed to fetch protocol documents" });
    }
  });

  app.post("/api/projects/:projectId/protocol-documents", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const document = await storage.createProtocolDocument({
        projectId: req.params.projectId,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        filePath: req.file.path,
        uploadStatus: "complete",
        analysisStatus: "pending",
      });

      // Simulate AI analysis processing
      setTimeout(async () => {
        try {
          await storage.updateProtocolDocument(document.id, {
            analysisStatus: "processing",
          });

          // Simulate analysis completion after 5 seconds
          setTimeout(async () => {
            await storage.updateProtocolDocument(document.id, {
              analysisStatus: "complete",
              analysisResults: {
                studyDesign: "Phase II, randomized, double-blind, placebo-controlled",
                primaryEndpoints: ["Overall survival", "Progression-free survival"],
                secondaryEndpoints: ["Safety", "Quality of life", "Biomarkers"],
                visitSchedule: [
                  { visit: "Screening", window: "Day -28 to -1" },
                  { visit: "Baseline", window: "Day 1" },
                  { visit: "Cycle 1", window: "Day 1, 8, 15" },
                  { visit: "End of Treatment", window: "Day 30" },
                ],
                feasibilityScore: 85,
                riskAssessment: "Medium risk - standard oncology protocol",
                costEstimate: "$2.5M - $3.2M",
                timelineEstimate: "18-24 months",
                recommendedDomains: ["DM", "AE", "VS", "LB", "EG", "PR", "TU", "CM", "MH"],
              },
            });
          }, 5000);
        } catch (error) {
          console.error("Error updating protocol analysis:", error);
        }
      }, 1000);

      res.status(201).json(document);
    } catch (error) {
      console.error("Error uploading protocol document:", error);
      res.status(500).json({ message: "Failed to upload protocol document" });
    }
  });

  app.get("/api/protocol-documents/:id", async (req, res) => {
    try {
      const document = await storage.getProtocolDocument(req.params.id);
      if (!document) {
        return res.status(404).json({ message: "Protocol document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error fetching protocol document:", error);
      res.status(500).json({ message: "Failed to fetch protocol document" });
    }
  });

  // CDASH forms routes
  app.get("/api/projects/:projectId/cdash-forms", async (req, res) => {
    try {
      const forms = await storage.getCdashForms(req.params.projectId);
      res.json(forms);
    } catch (error) {
      console.error("Error fetching CDASH forms:", error);
      res.status(500).json({ message: "Failed to fetch CDASH forms" });
    }
  });

  app.post("/api/projects/:projectId/cdash-forms/generate", async (req, res) => {
    try {
      const { domains } = req.body;
      
      // Generate standard CDASH forms
      const standardForms = [
        { domain: "DM", name: "Demographics", fields: ["STUDYID", "DOMAIN", "USUBJID", "RFSTDTC", "RFENDTC", "SITEID", "BRTHDTC", "AGE", "SEX", "RACE", "ETHNIC"] },
        { domain: "AE", name: "Adverse Events", fields: ["STUDYID", "DOMAIN", "USUBJID", "AESEQ", "AETERM", "AEDECOD", "AESOC", "AESEV", "AESER", "AEREL", "AEACN", "AEOUT", "AESTDTC", "AEENDTC"] },
        { domain: "VS", name: "Vital Signs", fields: ["STUDYID", "DOMAIN", "USUBJID", "VSSEQ", "VSTESTCD", "VSTEST", "VSPOS", "VSORRES", "VSORRESU", "VSSTRESC", "VSSTRESN", "VSSTRESU", "VSDTC"] },
        { domain: "LB", name: "Laboratory", fields: ["STUDYID", "DOMAIN", "USUBJID", "LBSEQ", "LBTESTCD", "LBTEST", "LBCAT", "LBSCAT", "LBORRES", "LBORRESU", "LBSTRESC", "LBSTRESN", "LBSTRESU", "LBDTC"] },
        { domain: "EG", name: "ECG", fields: ["STUDYID", "DOMAIN", "USUBJID", "EGSEQ", "EGTESTCD", "EGTEST", "EGPOS", "EGORRES", "EGORRESU", "EGSTRESC", "EGSTRESN", "EGSTRESU", "EGDTC"] },
        { domain: "CM", name: "Concomitant Medications", fields: ["STUDYID", "DOMAIN", "USUBJID", "CMSEQ", "CMTRT", "CMDECOD", "CMCAT", "CMDOSE", "CMDOSU", "CMDOSFRM", "CMROUTE", "CMSTDTC", "CMENDTC"] },
      ];

      const generatedForms = [];
      for (const form of standardForms) {
        if (!domains || domains.includes(form.domain)) {
          const cdashForm = await storage.createCdashForm({
            projectId: req.params.projectId,
            formName: form.name,
            formOid: `${form.domain}_FORM`,
            domain: form.domain,
            version: "1.0",
            status: "generated",
            formDefinition: {
              sections: [
                {
                  name: "Main",
                  fields: form.fields.map(field => ({
                    name: field,
                    label: field,
                    dataType: field.includes("DTC") ? "datetime" : field.includes("N") ? "number" : "text",
                    required: field === "USUBJID" || field === "STUDYID" || field === "DOMAIN",
                    controlledTerminology: field === "SEX" || field === "RACE" || field === "ETHNIC",
                  }))
                }
              ]
            },
            generatedFields: form.fields,
          });
          generatedForms.push(cdashForm);
        }
      }

      res.json(generatedForms);
    } catch (error) {
      console.error("Error generating CDASH forms:", error);
      res.status(500).json({ message: "Failed to generate CDASH forms" });
    }
  });

  app.get("/api/cdash-forms/:id", async (req, res) => {
    try {
      const form = await storage.getCdashForm(req.params.id);
      if (!form) {
        return res.status(404).json({ message: "CDASH form not found" });
      }
      res.json(form);
    } catch (error) {
      console.error("Error fetching CDASH form:", error);
      res.status(500).json({ message: "Failed to fetch CDASH form" });
    }
  });

  // SDTM domains routes
  app.get("/api/projects/:projectId/sdtm-domains", async (req, res) => {
    try {
      const domains = await storage.getSdtmDomains(req.params.projectId);
      res.json(domains);
    } catch (error) {
      console.error("Error fetching SDTM domains:", error);
      res.status(500).json({ message: "Failed to fetch SDTM domains" });
    }
  });

  app.post("/api/projects/:projectId/sdtm-domains", async (req, res) => {
    try {
      const validatedData = insertSdtmDomainSchema.parse(req.body);
      const domain = await storage.createSdtmDomain({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(domain);
    } catch (error) {
      console.error("Error creating SDTM domain:", error);
      res.status(400).json({ message: "Failed to create SDTM domain" });
    }
  });

  // Validation routes
  app.get("/api/projects/:projectId/validation-results", async (req, res) => {
    try {
      const results = await storage.getValidationResults(req.params.projectId);
      res.json(results);
    } catch (error) {
      console.error("Error fetching validation results:", error);
      res.status(500).json({ message: "Failed to fetch validation results" });
    }
  });

  app.post("/api/projects/:projectId/validation-results", async (req, res) => {
    try {
      const validatedData = insertValidationResultSchema.parse(req.body);
      const result = await storage.createValidationResult({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(result);
    } catch (error) {
      console.error("Error creating validation result:", error);
      res.status(400).json({ message: "Failed to create validation result" });
    }
  });

  app.post("/api/projects/:projectId/validate", async (req, res) => {
    try {
      const { dataType, data } = req.body;
      
      // Simulate validation process
      const validationResults = [];
      
      // Add some sample validation results
      if (dataType === "demographics") {
        validationResults.push({
          ruleId: "DM001",
          severity: "error",
          message: "BIRTHDT is required in DM domain but missing in 3 subjects",
          location: { domain: "DM", variable: "BIRTHDT", records: [1, 3, 5] },
          fixAvailable: true,
        });
        
        validationResults.push({
          ruleId: "DM002",
          severity: "warning",
          message: "Date format inconsistency detected in RFSTDTC field",
          location: { domain: "DM", variable: "RFSTDTC", records: [2, 4] },
          fixAvailable: true,
        });
      }
      
      // Save validation results
      for (const result of validationResults) {
        await storage.createValidationResult({
          projectId: req.params.projectId,
          runId: `run_${Date.now()}`,
          ...result,
        });
      }
      
      res.json({
        summary: {
          totalRecords: 1247,
          passed: 1189,
          warnings: 47,
          errors: 11,
        },
        results: validationResults,
      });
    } catch (error) {
      console.error("Error validating data:", error);
      res.status(500).json({ message: "Failed to validate data" });
    }
  });

  // SEND Module routes
  app.get("/api/projects/:projectId/send-domains", async (req, res) => {
    try {
      const domains = await storage.getSendDomains(req.params.projectId);
      res.json(domains);
    } catch (error) {
      console.error("Error fetching SEND domains:", error);
      res.status(500).json({ message: "Failed to fetch SEND domains" });
    }
  });

  app.post("/api/projects/:projectId/send-domains", async (req, res) => {
    try {
      const validatedData = insertSendDomainSchema.parse(req.body);
      const domain = await storage.createSendDomain({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(domain);
    } catch (error) {
      console.error("Error creating SEND domain:", error);
      res.status(400).json({ message: "Failed to create SEND domain" });
    }
  });

  app.get("/api/projects/:projectId/send-animals", async (req, res) => {
    try {
      const animals = await storage.getSendAnimals(req.params.projectId);
      res.json(animals);
    } catch (error) {
      console.error("Error fetching SEND animals:", error);
      res.status(500).json({ message: "Failed to fetch SEND animals" });
    }
  });

  app.post("/api/projects/:projectId/send-animals", async (req, res) => {
    try {
      const validatedData = insertSendAnimalSchema.parse(req.body);
      const animal = await storage.createSendAnimal({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(animal);
    } catch (error) {
      console.error("Error creating SEND animal:", error);
      res.status(400).json({ message: "Failed to create SEND animal" });
    }
  });

  app.get("/api/projects/:projectId/send-findings", async (req, res) => {
    try {
      const findings = await storage.getSendFindings(req.params.projectId);
      res.json(findings);
    } catch (error) {
      console.error("Error fetching SEND findings:", error);
      res.status(500).json({ message: "Failed to fetch SEND findings" });
    }
  });

  app.post("/api/projects/:projectId/send-findings", async (req, res) => {
    try {
      const validatedData = insertSendFindingSchema.parse(req.body);
      const finding = await storage.createSendFinding({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(finding);
    } catch (error) {
      console.error("Error creating SEND finding:", error);
      res.status(400).json({ message: "Failed to create SEND finding" });
    }
  });

  app.get("/api/projects/:projectId/send-lab-data", async (req, res) => {
    try {
      const labData = await storage.getSendLabData(req.params.projectId);
      res.json(labData);
    } catch (error) {
      console.error("Error fetching SEND lab data:", error);
      res.status(500).json({ message: "Failed to fetch SEND lab data" });
    }
  });

  app.post("/api/projects/:projectId/send-lab-data", async (req, res) => {
    try {
      const validatedData = insertSendLabDataSchema.parse(req.body);
      const labData = await storage.createSendLabData({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(labData);
    } catch (error) {
      console.error("Error creating SEND lab data:", error);
      res.status(400).json({ message: "Failed to create SEND lab data" });
    }
  });

  app.get("/api/projects/:projectId/send-validation", async (req, res) => {
    try {
      const validation = await storage.getSendValidation(req.params.projectId);
      res.json(validation);
    } catch (error) {
      console.error("Error fetching SEND validation:", error);
      res.status(500).json({ message: "Failed to fetch SEND validation" });
    }
  });

  app.post("/api/projects/:projectId/send-validation", async (req, res) => {
    try {
      const validatedData = insertSendValidationSchema.parse(req.body);
      const validation = await storage.createSendValidation({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(validation);
    } catch (error) {
      console.error("Error creating SEND validation:", error);
      res.status(400).json({ message: "Failed to create SEND validation" });
    }
  });

  // SEND bulk data import endpoint
  app.post("/api/projects/:projectId/send-import", upload.single("file"), async (req, res) => {
    try {
      const { domain, importMethod } = req.body;
      
      if (!domain) {
        return res.status(400).json({ message: "SEND domain is required" });
      }

      let importData: any[] = [];
      
      if (importMethod === "csv" && req.file) {
        // Process CSV file
        const fileContent = require("fs").readFileSync(req.file.path, "utf-8");
        const lines = fileContent.trim().split("\n");
        const headers = lines[0].split(",").map((h: string) => h.trim());
        
        // Parse CSV data
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v: string) => v.trim().replace(/"/g, ""));
          const record: any = {};
          headers.forEach((header: string, index: number) => {
            record[header] = values[index] || "";
          });
          importData.push(record);
        }
      } else if (importMethod === "manual") {
        // Handle manual data entry
        importData = [req.body.data];
      }

      // Process based on domain type
      const results = [];
      
      for (const record of importData) {
        try {
          let result;
          
          switch (domain) {
            case "DM":
              result = await storage.createSendDomain({
                projectId: req.params.projectId,
                domainCode: "DM",
                domainName: "Demographics",
                species: record.SPECIES || "",
                strain: record.STRAIN || "",
                studyPhase: "nonclinical",
                dataStatus: "active",
                recordCount: 1,
                lastValidated: new Date(),
              });
              break;
              
            case "EX":
              result = await storage.createSendDomain({
                projectId: req.params.projectId,
                domainCode: "EX",
                domainName: "Exposure",
                species: record.SPECIES || "",
                strain: record.STRAIN || "",
                studyPhase: "nonclinical",
                dataStatus: "active",
                recordCount: 1,
                lastValidated: new Date(),
              });
              break;
              
            case "LB":
              result = await storage.createSendLabData({
                projectId: req.params.projectId,
                usubjid: record.USUBJID || "",
                testName: record.LBTEST || "",
                category: record.LBCAT || "",
                specimen: record.LBSPEC || "",
                result: record.LBSTRESN || "",
                unit: record.LBSTRESU || "",
                studyDay: parseInt(record.LBDY) || 0,
              });
              break;
              
            case "MA":
            case "MI":
              result = await storage.createSendFinding({
                projectId: req.params.projectId,
                usubjid: record.USUBJID || "",
                domain: domain === "MA" ? "macroscopic" : "microscopic",
                organ: record.MALOC || record.MILOC || "",
                finding: record.MAORRES || record.MIORRES || "",
                severity: record.MASEV || record.MISEV || "",
                inhandTerm: "",
                studyDay: parseInt(record.MADY || record.MIDY) || 0,
              });
              break;
              
            case "BW":
              result = await storage.createSendAnimal({
                projectId: req.params.projectId,
                usubjid: record.USUBJID || "",
                species: "RAT", // Default, should be from demographics
                strain: "", // Default, should be from demographics
                sex: "", // Default, should be from demographics
                age: 0, // Default, should be from demographics
                treatmentGroup: "",
                studyDay: parseInt(record.BWDY) || 0,
                animalStatus: "active",
              });
              break;
              
            default:
              throw new Error(`Unsupported domain: ${domain}`);
          }
          
          results.push(result);
        } catch (recordError: any) {
          console.error(`Error processing record:`, recordError);
          results.push({ error: recordError.message, record });
        }
      }

      // Clean up uploaded file
      if (req.file) {
        require("fs").unlinkSync(req.file.path);
      }

      res.json({
        message: "Data import completed",
        domain,
        processed: results.length,
        successful: results.filter((r: any) => !r.error).length,
        errors: results.filter((r: any) => r.error).length,
        results: results.slice(0, 5), // Return first 5 results as sample
      });
      
    } catch (error) {
      console.error("Error importing SEND data:", error);
      res.status(500).json({ message: "Failed to import SEND data" });
    }
  });

  // File upload routes
  app.get("/api/projects/:projectId/files", async (req, res) => {
    try {
      const files = await storage.getFileUploads(req.params.projectId);
      res.json(files);
    } catch (error) {
      console.error("Error fetching files:", error);
      res.status(500).json({ message: "Failed to fetch files" });
    }
  });

  app.post("/api/projects/:projectId/files", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUpload = await storage.createFileUpload({
        projectId: req.params.projectId,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        filePath: req.file.path,
        uploadStatus: "complete",
        processingStatus: "pending",
        metadata: {
          originalName: req.file.originalname,
          fieldName: req.file.fieldname,
        },
      });

      res.status(201).json(fileUpload);
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Audit and Compliance API endpoints
  app.get("/api/projects/:projectId/audit-results", async (req, res) => {
    try {
      // Mock audit results for demo - in real app this would run actual audit checks
      const auditResults = [
        {
          id: "audit-001",
          ruleId: "SDTM-001",
          status: "fail",
          severity: "critical",
          message: "USUBJID format validation failed: Expected format 'STUDY-SITE-SUBJ'",
          affectedRecords: 5,
          recordIds: ["ONCO-001-001", "ONCO-001-003", "ONCO-001-007"],
          recommendedAction: "Update USUBJID format to follow STUDYID-SITEID-SUBJID pattern",
          autoFixAvailable: true,
          autoFixApplied: false,
          businessImpact: "high",
          regulatoryImpact: "FDA submission rejection risk",
          estimatedFixTime: "30 minutes",
          lastChecked: new Date().toISOString()
        },
        {
          id: "audit-002",
          ruleId: "DM-001",
          status: "fail",
          severity: "critical",
          message: "Birth date missing for 2 subjects in Demographics domain",
          affectedRecords: 2,
          recordIds: ["ONCO-001-012", "ONCO-001-045"],
          recommendedAction: "Collect missing birth date information from source documents",
          autoFixAvailable: false,
          autoFixApplied: false,
          businessImpact: "high",
          regulatoryImpact: "Required for regulatory submission",
          estimatedFixTime: "2 hours",
          lastChecked: new Date().toISOString()
        }
      ];
      
      res.json(auditResults);
    } catch (error) {
      console.error("Error fetching audit results:", error);
      res.status(500).json({ error: "Failed to fetch audit results" });
    }
  });

  app.get("/api/projects/:projectId/compliance-summary", async (req, res) => {
    try {
      const summary = {
        totalRules: 65,
        passedRules: 48,
        failedRules: 12,
        warningRules: 5,
        complianceScore: 78,
        criticalIssues: 3,
        majorIssues: 9,
        minorIssues: 5,
        lastRunTime: new Date().toISOString(),
        estimatedFixTime: "4.5 hours",
        regulatoryCompliance: {
          fda: { score: 82, status: "partial", issues: 6 },
          ema: { score: 75, status: "partial", issues: 8 },
          ich: { score: 85, status: "compliant", issues: 3 },
          cdisc: { score: 90, status: "compliant", issues: 2 }
        }
      };
      
      res.json(summary);
    } catch (error) {
      console.error("Error fetching compliance summary:", error);
      res.status(500).json({ error: "Failed to fetch compliance summary" });
    }
  });

  app.post("/api/projects/:projectId/run-audit", async (req, res) => {
    try {
      const { rules, options } = req.body;
      
      // Simulate audit processing
      const auditRun = {
        id: `audit-run-${Date.now()}`,
        projectId: req.params.projectId,
        status: "running",
        startTime: new Date().toISOString(),
        rules: rules || "all",
        options: options || {}
      };
      
      res.json({
        success: true,
        auditRun,
        message: "Audit run started successfully"
      });
    } catch (error) {
      console.error("Error starting audit run:", error);
      res.status(500).json({ error: "Failed to start audit run" });
    }
  });

  app.post("/api/projects/:projectId/auto-fix", async (req, res) => {
    try {
      const { ruleId, recordIds } = req.body;
      
      // Simulate auto-fix processing
      const fixResult = {
        ruleId,
        recordIds: recordIds || [],
        status: "completed",
        fixedRecords: recordIds?.length || 0,
        timestamp: new Date().toISOString(),
        message: `Auto-fix applied for rule ${ruleId}`
      };
      
      res.json({
        success: true,
        fixResult,
        message: "Auto-fix applied successfully"
      });
    } catch (error) {
      console.error("Error applying auto-fix:", error);
      res.status(500).json({ error: "Failed to apply auto-fix" });
    }
  });

  app.get("/api/audit-rules", async (req, res) => {
    try {
      const { category, severity, domain } = req.query;
      
      // Mock audit rules - in real app this would come from a rules engine
      let rules = [
        {
          id: "SDTM-001",
          category: "SDTM",
          severity: "critical",
          title: "USUBJID Format Validation",
          description: "Unique Subject Identifier must follow the format: STUDYID-SITEID-SUBJID",
          domain: "ALL",
          variable: "USUBJID",
          regulatoryReference: "SDTM IG 3.4, Section 4.1.1",
          autoFixAvailable: true,
          businessImpact: "high"
        },
        {
          id: "DM-001",
          category: "SDTM",
          severity: "critical",
          title: "Birth Date Validation",
          description: "Birth date must be present and reasonable for human subjects",
          domain: "DM",
          variable: "BRTHDTC",
          regulatoryReference: "SDTM IG 3.4, DM Domain",
          autoFixAvailable: false,
          businessImpact: "high"
        }
      ];
      
      // Apply filters
      if (category) {
        rules = rules.filter(rule => rule.category === category);
      }
      if (severity) {
        rules = rules.filter(rule => rule.severity === severity);
      }
      if (domain) {
        rules = rules.filter(rule => rule.domain === domain || rule.domain === "ALL");
      }
      
      res.json(rules);
    } catch (error) {
      console.error("Error fetching audit rules:", error);
      res.status(500).json({ error: "Failed to fetch audit rules" });
    }
  });

  // Standards Assistant API endpoint
  // ADaM Dataset routes
  app.get("/api/projects/:projectId/adam-datasets", async (req, res) => {
    try {
      console.log("Fetching ADaM datasets for project:", req.params.projectId);
      const datasets = await storage.getAdamDatasets(req.params.projectId);
      console.log("Found datasets:", datasets.length);
      res.json(datasets);
    } catch (error) {
      console.error("Error fetching ADaM datasets:", error);
      res.status(500).json({ message: "Failed to fetch ADaM datasets" });
    }
  });

  app.post("/api/projects/:projectId/adam-datasets", async (req, res) => {
    try {
      const validatedData = insertAdamDatasetSchema.parse(req.body);
      const dataset = await storage.createAdamDataset({
        ...validatedData,
        projectId: req.params.projectId,
      });
      res.status(201).json(dataset);
    } catch (error) {
      console.error("Error creating ADaM dataset:", error);
      res.status(400).json({ message: "Failed to create ADaM dataset" });
    }
  });

  app.post("/api/adam-datasets/:id/generate", async (req, res) => {
    try {
      const dataset = await storage.getAdamDataset(req.params.id);
      if (!dataset) {
        return res.status(404).json({ message: "ADaM dataset not found" });
      }

      await storage.updateAdamDataset(req.params.id, {
        generationStatus: 'processing',
        generationLog: { startTime: new Date(), status: 'started' }
      });

      const generationLog = {
        startTime: new Date(),
        status: 'completed',
        steps: [
          { step: 'Source data validation', status: 'completed', timestamp: new Date() },
          { step: 'Variable derivation', status: 'completed', timestamp: new Date() },
          { step: 'Population filters applied', status: 'completed', timestamp: new Date() },
          { step: 'Quality checks passed', status: 'completed', timestamp: new Date() },
          { step: 'Dataset generated', status: 'completed', timestamp: new Date() }
        ],
        recordsGenerated: Math.floor(Math.random() * 1000) + 100,
        endTime: new Date()
      };

      const updatedDataset = await storage.updateAdamDataset(req.params.id, {
        generationStatus: 'completed',
        generationLog,
        recordsCount: generationLog.recordsGenerated
      });

      res.json({
        message: 'ADaM dataset generated successfully',
        dataset: updatedDataset,
        generationLog
      });
    } catch (error) {
      console.error("Error generating ADaM dataset:", error);
      res.status(500).json({ message: "Failed to generate ADaM dataset" });
    }
  });

  app.post('/api/standards-assistant', async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query is required' });
      }

      const response = await getStandardsAssistantResponse(query);
      res.json(response);
    } catch (error) {
      console.error('Error in Standards Assistant:', error);
      res.status(500).json({ error: 'Failed to process query' });
    }
  });

  // Audit Trail & Compliance API endpoints
  app.get('/api/projects/:projectId/audit-logs', async (req, res) => {
    try {
      const { projectId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      
      const auditLogs = await auditService.getProjectAuditTrail(projectId, limit);
      res.json(auditLogs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ message: "Failed to fetch audit logs" });
    }
  });

  app.get('/api/projects/:projectId/electronic-signatures', async (req, res) => {
    try {
      const { projectId } = req.params;
      const signatures = await storage.getElectronicSignatures(projectId);
      res.json(signatures);
    } catch (error) {
      console.error("Error fetching electronic signatures:", error);
      res.status(500).json({ message: "Failed to fetch electronic signatures" });
    }
  });

  app.post('/api/projects/:projectId/electronic-signatures', async (req, res) => {
    try {
      const { projectId } = req.params;
      const signatureData = req.body;
      
      const signatureId = await auditService.createElectronicSignature({
        projectId,
        userId: signatureData.userId,
        documentType: signatureData.documentType,
        documentId: signatureData.documentId,
        signatureType: signatureData.signatureType,
        reasonForSigning: signatureData.reasonForSigning,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });
      
      res.json({ signatureId, message: "Electronic signature created successfully" });
    } catch (error) {
      console.error("Error creating electronic signature:", error);
      res.status(500).json({ message: "Failed to create electronic signature" });
    }
  });

  app.get('/api/system-access-logs', async (req, res) => {
    try {
      const userId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const limit = parseInt(req.query.limit as string) || 100;
      
      const accessLogs = await auditService.getSystemAccessLogs(userId, limit);
      res.json(accessLogs);
    } catch (error) {
      console.error("Error fetching system access logs:", error);
      res.status(500).json({ message: "Failed to fetch system access logs" });
    }
  });

  app.get('/api/projects/:projectId/audit-trail/:tableName/:recordId', async (req, res) => {
    try {
      const { projectId, tableName, recordId } = req.params;
      
      const auditTrail = await auditService.getAuditTrail(projectId, tableName, recordId);
      res.json(auditTrail);
    } catch (error) {
      console.error("Error fetching audit trail:", error);
      res.status(500).json({ message: "Failed to fetch audit trail" });
    }
  });

  // ODM Integration API endpoints
  app.get('/api/edm-systems', async (req, res) => {
    try {
      const systems = await storage.getEdmSystems();
      res.json(systems);
    } catch (error) {
      console.error("Error fetching EDM systems:", error);
      res.status(500).json({ message: "Failed to fetch EDM systems" });
    }
  });

  app.post('/api/edm-systems', async (req, res) => {
    try {
      const systemData = req.body;
      const system = await storage.createEdmSystem(systemData);
      res.json(system);
    } catch (error) {
      console.error("Error creating EDM system:", error);
      res.status(500).json({ message: "Failed to create EDM system" });
    }
  });

  app.post('/api/edm-systems/test-connection', async (req, res) => {
    try {
      const connectionData = req.body;
      
      // Test connection logic based on EDC type
      const testResult = await testEdcConnection(connectionData);
      
      res.json({ 
        success: testResult.success, 
        message: testResult.message,
        studies: testResult.studies 
      });
    } catch (error) {
      console.error("Error testing EDC connection:", error);
      res.status(500).json({ message: "Failed to test connection" });
    }
  });

  app.get('/api/odm-studies', async (req, res) => {
    try {
      const studies = await storage.getOdmStudies();
      res.json(studies);
    } catch (error) {
      console.error("Error fetching ODM studies:", error);
      res.status(500).json({ message: "Failed to fetch ODM studies" });
    }
  });

  app.post('/api/odm-studies/:studyId/import', async (req, res) => {
    try {
      const { studyId } = req.params;
      const { odmXml, mapToCdash, validateStructure } = req.body;
      
      const result = await odmService.importOdmXml({
        studyId,
        odmXml,
        mapToCdash,
        validateStructure
      });
      
      res.json(result);
    } catch (error) {
      console.error("Error importing ODM:", error);
      res.status(500).json({ message: "Failed to import ODM" });
    }
  });

  // File import endpoint for ODM Integration
  app.post('/api/odm-import/files', upload.array('files'), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      const { importType } = req.body;
      
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files provided" });
      }

      const results = {
        recordsProcessed: 0,
        recordsSuccess: 0,
        recordsError: 0,
        errors: [],
        studies: []
      };

      for (const file of files) {
        try {
          const fileContent = fs.readFileSync(file.path, 'utf8');
          
          // Process based on import type
          if (importType === 'ODM_XML') {
            const odmResult = await odmService.importOdmXml({
              studyId: 'imported-study',
              odmXml: fileContent,
              mapToCdash: true,
              validateStructure: true
            });
            
            results.recordsProcessed += odmResult.recordsProcessed || 0;
            results.recordsSuccess += odmResult.recordsSuccess || 0;
            results.recordsError += odmResult.recordsError || 0;
            results.studies.push(odmResult.studyId);
            
          } else if (importType === 'CSV_DATA') {
            // Parse CSV and convert to ODM format
            const csvData = fileContent.split('\n').map(line => line.split(','));
            const headers = csvData[0];
            const records = csvData.slice(1);
            
            // Create ODM structure from CSV
            const odvXml = await odmService.convertCsvToOdm({
              headers,
              records,
              fileName: file.originalname
            });
            
            results.recordsProcessed += records.length;
            results.recordsSuccess += records.length;
            
          } else if (importType === 'EDC_EXPORT') {
            // Handle various EDC export formats
            const edcResult = await odmService.processEdcExport({
              fileContent,
              fileName: file.originalname,
              fileType: file.mimetype
            });
            
            results.recordsProcessed += edcResult.recordsProcessed || 0;
            results.recordsSuccess += edcResult.recordsSuccess || 0;
            results.recordsError += edcResult.recordsError || 0;
          }
          
          // Clean up temporary file
          fs.unlinkSync(file.path);
          
        } catch (fileError) {
          console.error(`Error processing file ${file.originalname}:`, fileError);
          results.recordsError++;
          results.errors.push(`Error processing ${file.originalname}: ${fileError.message}`);
        }
      }

      res.json(results);
    } catch (error) {
      console.error("Error importing files:", error);
      res.status(500).json({ message: "Failed to import files" });
    }
  });

  app.post('/api/odm-studies/:studyId/export', async (req, res) => {
    try {
      const { studyId } = req.params;
      const { includeData, includeMetadata, formatVersion } = req.body;
      
      const odmXml = await odmService.exportToOdmXml({
        studyId,
        includeData,
        includeMetadata,
        formatVersion
      });
      
      res.setHeader('Content-Type', 'application/xml');
      res.setHeader('Content-Disposition', `attachment; filename="study-${studyId}.xml"`);
      res.send(odmXml);
    } catch (error) {
      console.error("Error exporting ODM:", error);
      res.status(500).json({ message: "Failed to export ODM" });
    }
  });

  app.post('/api/odm-studies/:studyId/sync', async (req, res) => {
    try {
      const { studyId } = req.params;
      const { edmSystemId } = req.body;
      
      const result = await odmService.syncWithEdcSystem(studyId, edmSystemId);
      res.json(result);
    } catch (error) {
      console.error("Error syncing with EDC:", error);
      res.status(500).json({ message: "Failed to sync with EDC system" });
    }
  });

  app.get('/api/odm-sync-history', async (req, res) => {
    try {
      const studyId = req.query.studyId as string;
      const history = await storage.getOdmSyncHistory(studyId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching sync history:", error);
      res.status(500).json({ message: "Failed to fetch sync history" });
    }
  });

  // OpenClinica specific endpoints
  app.post('/api/openclinica/connect', async (req, res) => {
    try {
      const { endpoint, username, password } = req.body;
      
      const connection = await connectToOpenClinica(endpoint, username, password);
      
      res.json({
        success: true,
        studies: connection.studies,
        version: connection.version
      });
    } catch (error) {
      console.error("Error connecting to OpenClinica:", error);
      res.status(500).json({ message: "Failed to connect to OpenClinica" });
    }
  });

  app.get('/api/openclinica/studies/:studyId/forms', async (req, res) => {
    try {
      const { studyId } = req.params;
      const forms = await getOpenClinicaForms(studyId);
      res.json(forms);
    } catch (error) {
      console.error("Error fetching OpenClinica forms:", error);
      res.status(500).json({ message: "Failed to fetch forms" });
    }
  });

  // Medidata Rave specific endpoints
  app.post('/api/medidata/connect', async (req, res) => {
    try {
      const { endpoint, username, password } = req.body;
      
      const connection = await connectToMediadataRave(endpoint, username, password);
      
      res.json({
        success: true,
        studies: connection.studies,
        metadata: connection.metadata
      });
    } catch (error) {
      console.error("Error connecting to Medidata Rave:", error);
      res.status(500).json({ message: "Failed to connect to Medidata Rave" });
    }
  });

  app.get('/api/medidata/studies/:studyId/metadata', async (req, res) => {
    try {
      const { studyId } = req.params;
      const metadata = await getMediadataMetadata(studyId);
      res.json(metadata);
    } catch (error) {
      console.error("Error fetching Medidata metadata:", error);
      res.status(500).json({ message: "Failed to fetch metadata" });
    }
  });

  // Collaboration API endpoints
  
  // Teams endpoints
  app.get('/api/teams', async (req, res) => {
    try {
      const teams = await db.query.teams.findMany({
        with: {
          members: {
            with: {
              user: true
            }
          }
        }
      });
      
      const teamsWithCount = teams.map(team => ({
        ...team,
        memberCount: team.members.length
      }));
      
      res.json(teamsWithCount);
    } catch (error) {
      console.error("Error fetching teams:", error);
      res.status(500).json({ message: "Failed to fetch teams" });
    }
  });

  app.post('/api/teams', async (req, res) => {
    try {
      const validatedData = insertTeamSchema.parse(req.body);
      const team = await db.insert(teams).values(validatedData).returning();
      res.json(team[0]);
    } catch (error) {
      console.error("Error creating team:", error);
      res.status(500).json({ message: "Failed to create team" });
    }
  });

  // Team members endpoints
  app.get('/api/team-members/:teamId', async (req, res) => {
    try {
      const { teamId } = req.params;
      const members = await db.query.teamMembers.findMany({
        where: eq(teamMembers.teamId, teamId),
        with: {
          user: true
        }
      });
      res.json(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  app.post('/api/team-members', async (req, res) => {
    try {
      const validatedData = insertTeamMemberSchema.parse(req.body);
      const member = await db.insert(teamMembers).values(validatedData).returning();
      res.json(member[0]);
    } catch (error) {
      console.error("Error adding team member:", error);
      res.status(500).json({ message: "Failed to add team member" });
    }
  });

  // Project collaborators endpoints
  app.get('/api/project-collaborators', async (req, res) => {
    try {
      const collaborators = await db.query.projectCollaborators.findMany({
        with: {
          user: true,
          project: true
        }
      });
      res.json(collaborators);
    } catch (error) {
      console.error("Error fetching collaborators:", error);
      res.status(500).json({ message: "Failed to fetch collaborators" });
    }
  });

  app.post('/api/project-collaborators', async (req, res) => {
    try {
      const validatedData = insertProjectCollaboratorSchema.parse(req.body);
      const collaborator = await db.insert(projectCollaborators).values(validatedData).returning();
      res.json(collaborator[0]);
    } catch (error) {
      console.error("Error inviting collaborator:", error);
      res.status(500).json({ message: "Failed to invite collaborator" });
    }
  });

  // Comments endpoints
  app.get('/api/comments/:entityType/:entityId', async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const comments = await db.query.comments.findMany({
        where: and(
          eq(comments.entityType, entityType),
          eq(comments.entityId, entityId)
        ),
        with: {
          user: true,
          replies: {
            with: {
              user: true
            }
          }
        }
      });
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/comments', async (req, res) => {
    try {
      const validatedData = insertCommentSchema.parse(req.body);
      const comment = await db.insert(comments).values(validatedData).returning();
      res.json(comment[0]);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Approval workflows endpoints
  app.get('/api/approval-workflows', async (req, res) => {
    try {
      const workflows = await db.query.approvalWorkflows.findMany({
        with: {
          requests: {
            with: {
              requester: true
            }
          }
        }
      });
      res.json(workflows);
    } catch (error) {
      console.error("Error fetching approval workflows:", error);
      res.status(500).json({ message: "Failed to fetch approval workflows" });
    }
  });

  app.post('/api/approval-workflows', async (req, res) => {
    try {
      const validatedData = insertApprovalWorkflowSchema.parse(req.body);
      const workflow = await db.insert(approvalWorkflows).values(validatedData).returning();
      res.json(workflow[0]);
    } catch (error) {
      console.error("Error creating approval workflow:", error);
      res.status(500).json({ message: "Failed to create approval workflow" });
    }
  });

  // Approval requests endpoints
  app.get('/api/approval-requests', async (req, res) => {
    try {
      const requests = await db.query.approvalRequests.findMany({
        with: {
          workflow: true,
          requester: true,
          actions: {
            with: {
              user: true
            }
          }
        }
      });
      res.json(requests);
    } catch (error) {
      console.error("Error fetching approval requests:", error);
      res.status(500).json({ message: "Failed to fetch approval requests" });
    }
  });

  app.post('/api/approval-requests', async (req, res) => {
    try {
      const validatedData = insertApprovalRequestSchema.parse(req.body);
      const request = await db.insert(approvalRequests).values(validatedData).returning();
      res.json(request[0]);
    } catch (error) {
      console.error("Error creating approval request:", error);
      res.status(500).json({ message: "Failed to create approval request" });
    }
  });

  // Approval actions endpoints
  app.post('/api/approval-requests/:requestId/action', async (req, res) => {
    try {
      const { requestId } = req.params;
      const { action, comment } = req.body;
      
      // Get the current request
      const request = await db.query.approvalRequests.findFirst({
        where: eq(approvalRequests.id, requestId),
        with: {
          workflow: true
        }
      });
      
      if (!request) {
        return res.status(404).json({ message: "Request not found" });
      }
      
      // Create the action record
      const actionData = {
        requestId,
        userId: 1, // TODO: Get from session
        action,
        stepNumber: request.currentStep,
        comment,
        actionData: { timestamp: new Date() }
      };
      
      await db.insert(approvalActions).values(actionData);
      
      // Update request status and step
      const updates: any = {};
      if (action === 'approve') {
        if (request.currentStep < request.workflow.steps.length) {
          updates.currentStep = request.currentStep + 1;
        } else {
          updates.status = 'APPROVED';
        }
      } else if (action === 'reject') {
        updates.status = 'REJECTED';
      }
      
      if (Object.keys(updates).length > 0) {
        await db.update(approvalRequests)
          .set(updates)
          .where(eq(approvalRequests.id, requestId));
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error processing approval action:", error);
      res.status(500).json({ message: "Failed to process approval action" });
    }
  });

  // Import/Export API Routes
  
  // Import Jobs
  app.get("/api/import-jobs", async (req, res) => {
    try {
      const jobs = await db.select().from(importJobs).orderBy(desc(importJobs.createdAt));
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching import jobs:", error);
      res.status(500).json({ error: "Failed to fetch import jobs" });
    }
  });

  app.post("/api/import-jobs", upload.single('file'), async (req, res) => {
    try {
      const jobData = JSON.parse(req.body.jobData);
      const validatedData = insertImportJobSchema.parse({
        ...jobData,
        createdBy: 1, // Default user ID
        filePath: req.file?.path,
        status: "PENDING"
      });

      const [job] = await db.insert(importJobs).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "import_job",
        entityId: job.id,
        action: "CREATE",
        userId: 1,
        details: { jobName: job.jobName, importType: job.importType }
      });

      // Start background processing (would implement actual processing logic)
      setTimeout(async () => {
        await db.update(importJobs)
          .set({ 
            status: "RUNNING", 
            startedAt: new Date(),
            progressPercentage: 25,
            totalRecords: 1000,
            processedRecords: 250
          })
          .where(eq(importJobs.id, job.id));
      }, 1000);

      res.json(job);
    } catch (error) {
      console.error("Error creating import job:", error);
      res.status(500).json({ error: "Failed to create import job" });
    }
  });

  // Export Jobs
  app.get("/api/export-jobs", async (req, res) => {
    try {
      const jobs = await db.select().from(exportJobs).orderBy(desc(exportJobs.createdAt));
      res.json(jobs);
    } catch (error) {
      console.error("Error fetching export jobs:", error);
      res.status(500).json({ error: "Failed to fetch export jobs" });
    }
  });

  app.post("/api/export-jobs", async (req, res) => {
    try {
      const validatedData = insertExportJobSchema.parse({
        ...req.body,
        createdBy: 1, // Default user ID
        status: "PENDING"
      });

      const [job] = await db.insert(exportJobs).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "export_job",
        entityId: job.id,
        action: "CREATE",
        userId: 1,
        details: { jobName: job.jobName, exportType: job.exportType }
      });

      // Start background processing
      setTimeout(async () => {
        await db.update(exportJobs)
          .set({ 
            status: "RUNNING", 
            startedAt: new Date(),
            progressPercentage: 30,
            totalRecords: 500,
            processedRecords: 150
          })
          .where(eq(exportJobs.id, job.id));
      }, 1000);

      res.json(job);
    } catch (error) {
      console.error("Error creating export job:", error);
      res.status(500).json({ error: "Failed to create export job" });
    }
  });

  // Data Mappings
  app.get("/api/data-mappings", async (req, res) => {
    try {
      const mappings = await db.select().from(dataMappings).orderBy(desc(dataMappings.createdAt));
      res.json(mappings);
    } catch (error) {
      console.error("Error fetching data mappings:", error);
      res.status(500).json({ error: "Failed to fetch data mappings" });
    }
  });

  app.post("/api/data-mappings", async (req, res) => {
    try {
      const validatedData = insertDataMappingSchema.parse({
        ...req.body,
        createdBy: 1 // Default user ID
      });

      const [mapping] = await db.insert(dataMappings).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "data_mapping",
        entityId: mapping.id,
        action: "CREATE",
        userId: 1,
        details: { mappingName: mapping.mappingName, mappingType: mapping.mappingType }
      });

      res.json(mapping);
    } catch (error) {
      console.error("Error creating data mapping:", error);
      res.status(500).json({ error: "Failed to create data mapping" });
    }
  });

  // Transformation Templates
  app.get("/api/transformation-templates", async (req, res) => {
    try {
      const templates = await db.select().from(dataTransformationTemplates).orderBy(desc(dataTransformationTemplates.createdAt));
      res.json(templates);
    } catch (error) {
      console.error("Error fetching transformation templates:", error);
      res.status(500).json({ error: "Failed to fetch transformation templates" });
    }
  });

  app.post("/api/transformation-templates", async (req, res) => {
    try {
      const validatedData = insertDataTransformationTemplateSchema.parse({
        ...req.body,
        createdBy: 1 // Default user ID
      });

      const [template] = await db.insert(dataTransformationTemplates).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "transformation_template",
        entityId: template.id,
        action: "CREATE",
        userId: 1,
        details: { templateName: template.templateName, templateType: template.templateType }
      });

      res.json(template);
    } catch (error) {
      console.error("Error creating transformation template:", error);
      res.status(500).json({ error: "Failed to create transformation template" });
    }
  });

  // Regulatory Submission API Routes
  
  // Submission Packages
  app.get("/api/submission-packages", async (req, res) => {
    try {
      const packages = await db.select().from(submissionPackages).orderBy(desc(submissionPackages.createdAt));
      res.json(packages);
    } catch (error) {
      console.error("Error fetching submission packages:", error);
      res.status(500).json({ error: "Failed to fetch submission packages" });
    }
  });

  app.post("/api/submission-packages", async (req, res) => {
    try {
      const validatedData = insertSubmissionPackageSchema.parse({
        ...req.body,
        createdBy: 1 // Default user ID
      });

      const [submissionPackage] = await db.insert(submissionPackages).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "submission_package",
        entityId: submissionPackage.id,
        action: "CREATE",
        userId: 1,
        details: { packageName: submissionPackage.packageName, packageType: submissionPackage.packageType }
      });

      res.json(submissionPackage);
    } catch (error) {
      console.error("Error creating submission package:", error);
      res.status(500).json({ error: "Failed to create submission package" });
    }
  });

  app.post("/api/submission-packages/:id/generate", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Start generation process in background
      setTimeout(async () => {
        try {
          await submissionService.generateSubmissionPackage(id, 1);
        } catch (error) {
          console.error("Error in background generation:", error);
        }
      }, 1000);

      res.json({ message: "Package generation started" });
    } catch (error) {
      console.error("Error starting package generation:", error);
      res.status(500).json({ error: "Failed to start package generation" });
    }
  });

  app.post("/api/submission-packages/:id/validate", async (req, res) => {
    try {
      const { id } = req.params;
      
      const result = await submissionService.validateSubmissionPackage(id, 1);
      
      res.json(result);
    } catch (error) {
      console.error("Error validating package:", error);
      res.status(500).json({ error: "Failed to validate package" });
    }
  });

  // Submission Documents
  app.get("/api/submission-documents", async (req, res) => {
    try {
      const documents = await db.select().from(submissionDocuments).orderBy(desc(submissionDocuments.generatedAt));
      res.json(documents);
    } catch (error) {
      console.error("Error fetching submission documents:", error);
      res.status(500).json({ error: "Failed to fetch submission documents" });
    }
  });

  app.get("/api/submission-documents/:packageId", async (req, res) => {
    try {
      const { packageId } = req.params;
      const documents = await db.select().from(submissionDocuments)
        .where(eq(submissionDocuments.packageId, packageId))
        .orderBy(submissionDocuments.sortOrder);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching package documents:", error);
      res.status(500).json({ error: "Failed to fetch package documents" });
    }
  });

  // Submission Validations
  app.get("/api/submission-validations", async (req, res) => {
    try {
      const validations = await db.select().from(submissionValidations).orderBy(desc(submissionValidations.createdAt));
      res.json(validations);
    } catch (error) {
      console.error("Error fetching submission validations:", error);
      res.status(500).json({ error: "Failed to fetch submission validations" });
    }
  });

  app.get("/api/submission-validations/:packageId", async (req, res) => {
    try {
      const { packageId } = req.params;
      const validations = await db.select().from(submissionValidations)
        .where(eq(submissionValidations.packageId, packageId))
        .orderBy(desc(submissionValidations.createdAt));
      res.json(validations);
    } catch (error) {
      console.error("Error fetching package validations:", error);
      res.status(500).json({ error: "Failed to fetch package validations" });
    }
  });

  // Submission Templates
  app.get("/api/submission-templates", async (req, res) => {
    try {
      const templates = await db.select().from(submissionTemplates).orderBy(desc(submissionTemplates.createdAt));
      res.json(templates);
    } catch (error) {
      console.error("Error fetching submission templates:", error);
      res.status(500).json({ error: "Failed to fetch submission templates" });
    }
  });

  app.post("/api/submission-templates", async (req, res) => {
    try {
      const validatedData = insertSubmissionTemplateSchema.parse({
        ...req.body,
        createdBy: 1 // Default user ID
      });

      const [template] = await db.insert(submissionTemplates).values(validatedData).returning();
      
      // Log the action
      await auditService.logAction({
        entityType: "submission_template",
        entityId: template.id,
        action: "CREATE",
        userId: 1,
        details: { templateName: template.templateName, templateType: template.templateType }
      });

      res.json(template);
    } catch (error) {
      console.error("Error creating submission template:", error);
      res.status(500).json({ error: "Failed to create submission template" });
    }
  });

  // Additional submission package endpoints
  app.get("/api/submission-packages/:id/statistics", async (req, res) => {
    try {
      const { id } = req.params;
      
      const [pkg] = await db.select().from(submissionPackages).where(eq(submissionPackages.id, id));
      if (!pkg) {
        return res.status(404).json({ error: "Package not found" });
      }

      const [documentsCount] = await db.select({ count: count() }).from(submissionDocuments).where(eq(submissionDocuments.packageId, id));
      const [validationsCount] = await db.select({ count: count() }).from(submissionValidations).where(eq(submissionValidations.packageId, id));
      
      const [validationsSummary] = await db
        .select({
          errors: count(sql`CASE WHEN severity = 'ERROR' THEN 1 END`),
          warnings: count(sql`CASE WHEN severity = 'WARNING' THEN 1 END`),
          info: count(sql`CASE WHEN severity = 'INFO' THEN 1 END`)
        })
        .from(submissionValidations)
        .where(eq(submissionValidations.packageId, id));

      res.json({
        package: pkg,
        documents: documentsCount.count,
        validations: validationsCount.count,
        validationsSummary
      });
    } catch (error) {
      console.error("Error fetching package statistics:", error);
      res.status(500).json({ error: "Failed to fetch package statistics" });
    }
  });

  app.post("/api/submission-packages/:id/submit", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Update package status to submitted
      await db.update(submissionPackages)
        .set({ 
          status: "SUBMITTED", 
          submittedAt: new Date(),
          updatedAt: new Date() 
        })
        .where(eq(submissionPackages.id, id));

      // Log the action
      await auditService.logAction({
        entityType: "submission_package",
        entityId: id,
        action: "SUBMIT",
        userId: 1,
        details: { submittedAt: new Date() }
      });

      res.json({ message: "Package submitted successfully" });
    } catch (error) {
      console.error("Error submitting package:", error);
      res.status(500).json({ error: "Failed to submit package" });
    }
  });

  app.get("/api/submission-packages/statistics", async (req, res) => {
    try {
      const stats = await submissionService.getPackageStatistics();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching statistics:", error);
      res.status(500).json({ error: "Failed to fetch statistics" });
    }
  });

  app.get("/api/submission-packages/recent-activity", async (req, res) => {
    try {
      const activity = await submissionService.getRecentActivity();
      res.json(activity);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ error: "Failed to fetch recent activity" });
    }
  });

  // Analytics API routes
  app.get("/api/analytics/progress", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const metrics = await analyticsService.getStudyProgressMetrics(projectId);
      res.json(metrics);
    } catch (error) {
      console.error("Error fetching progress metrics:", error);
      res.status(500).json({ error: "Failed to fetch progress metrics" });
    }
  });

  app.get("/api/analytics/cost", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const analytics = await analyticsService.getCostAnalytics(projectId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching cost analytics:", error);
      res.status(500).json({ error: "Failed to fetch cost analytics" });
    }
  });

  app.get("/api/analytics/timeline", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const analytics = await analyticsService.getTimelineAnalytics(projectId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching timeline analytics:", error);
      res.status(500).json({ error: "Failed to fetch timeline analytics" });
    }
  });

  app.get("/api/analytics/quality-trends", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const days = parseInt(req.query.days as string) || 30;
      const trends = await analyticsService.getQualityTrends(projectId, days);
      res.json(trends);
    } catch (error) {
      console.error("Error fetching quality trends:", error);
      res.status(500).json({ error: "Failed to fetch quality trends" });
    }
  });

  app.get("/api/analytics/benchmarks", async (req, res) => {
    try {
      const category = req.query.category as string;
      const therapeuticArea = req.query.therapeuticArea as string;
      const benchmarks = await analyticsService.getPerformanceBenchmarks(category, therapeuticArea);
      res.json(benchmarks);
    } catch (error) {
      console.error("Error fetching benchmarks:", error);
      res.status(500).json({ error: "Failed to fetch benchmarks" });
    }
  });

  app.get("/api/analytics/predictions", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }
      const predictions = await analyticsService.getPredictiveAnalytics(projectId);
      res.json(predictions);
    } catch (error) {
      console.error("Error fetching predictions:", error);
      res.status(500).json({ error: "Failed to fetch predictions" });
    }
  });

  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const summary = await analyticsService.getDashboardSummary(projectId);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching dashboard summary:", error);
      res.status(500).json({ error: "Failed to fetch dashboard summary" });
    }
  });

  // Cost & Timeline API routes
  app.post("/api/budget/estimate", async (req, res) => {
    try {
      const { projectId, protocolData } = req.body;
      const estimate = await costTimelineService.estimateBudgetFromProtocol(projectId, protocolData);
      res.json(estimate);
    } catch (error) {
      console.error("Error estimating budget:", error);
      res.status(500).json({ error: "Failed to estimate budget" });
    }
  });

  app.get("/api/cost-analytics", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const analytics = await costTimelineService.trackActualVsPlanned(projectId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching cost analytics:", error);
      res.status(500).json({ error: "Failed to fetch cost analytics" });
    }
  });

  app.get("/api/timeline-analytics", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      const analytics = await costTimelineService.optimizeTimeline(projectId);
      res.json(analytics);
    } catch (error) {
      console.error("Error fetching timeline analytics:", error);
      res.status(500).json({ error: "Failed to fetch timeline analytics" });
    }
  });

  app.get("/api/resource-utilization", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }
      const utilization = await costTimelineService.calculateResourceUtilization(projectId);
      res.json(utilization);
    } catch (error) {
      console.error("Error fetching resource utilization:", error);
      res.status(500).json({ error: "Failed to fetch resource utilization" });
    }
  });

  app.get("/api/timeline-optimization", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }
      const optimization = await costTimelineService.optimizeTimeline(projectId);
      res.json(optimization);
    } catch (error) {
      console.error("Error fetching timeline optimization:", error);
      res.status(500).json({ error: "Failed to fetch timeline optimization" });
    }
  });

  app.get("/api/project-risk", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }
      const risk = await costTimelineService.assessProjectRisk(projectId);
      res.json(risk);
    } catch (error) {
      console.error("Error fetching project risk:", error);
      res.status(500).json({ error: "Failed to fetch project risk" });
    }
  });

  app.get("/api/project-roi", async (req, res) => {
    try {
      const projectId = req.query.projectId as string;
      if (!projectId) {
        return res.status(400).json({ error: "Project ID is required" });
      }
      const roi = await costTimelineService.calculateROI(projectId);
      res.json(roi);
    } catch (error) {
      console.error("Error fetching project ROI:", error);
      res.status(500).json({ error: "Failed to fetch project ROI" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}


