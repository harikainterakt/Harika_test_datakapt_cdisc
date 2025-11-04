// Demo data service for the CDISC platform with realistic study data
export const DEMO_PROJECT_ID = "550e8400-e29b-41d4-a716-446655440000";

export const demoProject = {
  id: DEMO_PROJECT_ID,
  name: "ONCOLOGY-2024-001",
  description: "Phase II Oncology Study: Efficacy and Safety of Novel Therapeutic Agent",
  phase: "Phase II",
  therapeuticArea: "Oncology",
  status: "active",
  sponsor: "BioTech Research Corp",
  indication: "Advanced Solid Tumors",
  primaryEndpoint: "Progression-Free Survival",
  plannedSubjects: 150,
  enrolledSubjects: 127,
  completedSubjects: 98,
  startDate: "2024-01-15",
  estimatedCompletion: "2024-12-31",
  lastUpdated: new Date().toISOString(),
};

export const demoProtocolDocuments = [
  {
    id: "protocol-001",
    projectId: DEMO_PROJECT_ID,
    fileName: "Protocol_ONCOLOGY-2024-001_v2.3.pdf",
    fileSize: 2456789,
    uploadedAt: "2024-01-15T10:30:00Z",
    processingStatus: "completed",
    extractedData: {
      studyDesign: "Randomized, double-blind, placebo-controlled",
      primaryEndpoints: ["Progression-Free Survival", "Overall Response Rate"],
      secondaryEndpoints: ["Overall Survival", "Quality of Life", "Safety"],
      inclusionCriteria: [
        "Age ≥18 years",
        "Histologically confirmed solid tumor",
        "ECOG Performance Status 0-2",
        "Adequate organ function"
      ],
      exclusionCriteria: [
        "Prior exposure to study drug",
        "Active CNS metastases",
        "Severe cardiovascular disease"
      ],
      visitSchedule: [
        { visit: "Screening", window: "Day -28 to -1" },
        { visit: "Baseline", window: "Day 1" },
        { visit: "Cycle 1", window: "Day 15 ± 2" },
        { visit: "Cycle 2", window: "Day 29 ± 2" },
        { visit: "Follow-up", window: "Every 6 weeks" }
      ]
    }
  },
  {
    id: "protocol-002",
    projectId: DEMO_PROJECT_ID,
    fileName: "Statistical_Analysis_Plan_v1.2.pdf",
    fileSize: 1234567,
    uploadedAt: "2024-02-01T14:15:00Z",
    processingStatus: "completed",
    extractedData: {
      analysisPopulations: ["ITT", "PP", "Safety"],
      statisticalMethods: ["Kaplan-Meier", "Cox Regression", "Chi-square"],
      sampleSizeJustification: "150 subjects for 80% power"
    }
  }
];

export const demoCdashForms = [
  {
    id: "form-dm",
    projectId: DEMO_PROJECT_ID,
    formName: "Demographics",
    domain: "DM",
    status: "finalized",
    fields: [
      { name: "SUBJID", label: "Subject ID", type: "text", required: true },
      { name: "BIRTHDT", label: "Birth Date", type: "date", required: true },
      { name: "SEX", label: "Sex", type: "select", options: ["M", "F"], required: true },
      { name: "RACE", label: "Race", type: "select", required: true },
      { name: "ETHNIC", label: "Ethnicity", type: "select", required: false }
    ],
    generatedAt: "2024-01-20T09:00:00Z",
    lastModified: "2024-01-25T11:30:00Z"
  },
  {
    id: "form-vs",
    projectId: DEMO_PROJECT_ID,
    formName: "Vital Signs",
    domain: "VS",
    status: "finalized",
    fields: [
      { name: "VSTEST", label: "Vital Sign Test", type: "select", required: true },
      { name: "VSORRES", label: "Result", type: "number", required: true },
      { name: "VSORRESU", label: "Unit", type: "select", required: true },
      { name: "VSPOS", label: "Position", type: "select", required: false },
      { name: "VSLOC", label: "Location", type: "select", required: false }
    ],
    generatedAt: "2024-01-22T10:15:00Z",
    lastModified: "2024-01-28T16:45:00Z"
  },
  {
    id: "form-ae",
    projectId: DEMO_PROJECT_ID,
    formName: "Adverse Events",
    domain: "AE",
    status: "draft",
    fields: [
      { name: "AETERM", label: "Adverse Event Term", type: "text", required: true },
      { name: "AESEV", label: "Severity", type: "select", options: ["MILD", "MODERATE", "SEVERE"], required: true },
      { name: "AEREL", label: "Relationship", type: "select", required: true },
      { name: "AESTDT", label: "Start Date", type: "date", required: true },
      { name: "AEENDT", label: "End Date", type: "date", required: false }
    ],
    generatedAt: "2024-01-25T13:20:00Z",
    lastModified: "2024-02-01T10:00:00Z"
  }
];

export const demoSdtmDomains = [
  {
    id: "sdtm-dm",
    projectId: DEMO_PROJECT_ID,
    domain: "DM",
    domainName: "Demographics",
    status: "mapped",
    recordCount: 127,
    variables: [
      { name: "USUBJID", label: "Unique Subject ID", type: "Char", length: 50, required: true },
      { name: "SUBJID", label: "Subject ID", type: "Char", length: 20, required: true },
      { name: "RFSTDTC", label: "Reference Start Date", type: "Char", length: 19, required: true },
      { name: "RFENDTC", label: "Reference End Date", type: "Char", length: 19, required: false },
      { name: "BIRTHDT", label: "Birth Date", type: "Char", length: 10, required: true },
      { name: "SEX", label: "Sex", type: "Char", length: 1, required: true },
      { name: "RACE", label: "Race", type: "Char", length: 50, required: true },
      { name: "ETHNIC", label: "Ethnicity", type: "Char", length: 50, required: false }
    ],
    lastUpdated: "2024-02-05T14:30:00Z"
  },
  {
    id: "sdtm-vs",
    projectId: DEMO_PROJECT_ID,
    domain: "VS",
    domainName: "Vital Signs",
    status: "mapped",
    recordCount: 1524,
    variables: [
      { name: "USUBJID", label: "Unique Subject ID", type: "Char", length: 50, required: true },
      { name: "VSTEST", label: "Vital Sign Test", type: "Char", length: 40, required: true },
      { name: "VSORRES", label: "Result", type: "Char", length: 20, required: true },
      { name: "VSORRESU", label: "Unit", type: "Char", length: 10, required: true },
      { name: "VSSTRESN", label: "Numeric Result", type: "Num", length: 8, required: false },
      { name: "VSSTRESU", label: "Standard Unit", type: "Char", length: 10, required: false },
      { name: "VSPOS", label: "Position", type: "Char", length: 20, required: false },
      { name: "VSLOC", label: "Location", type: "Char", length: 20, required: false }
    ],
    lastUpdated: "2024-02-08T11:15:00Z"
  },
  {
    id: "sdtm-ae",
    projectId: DEMO_PROJECT_ID,
    domain: "AE",
    domainName: "Adverse Events",
    status: "in-progress",
    recordCount: 89,
    variables: [
      { name: "USUBJID", label: "Unique Subject ID", type: "Char", length: 50, required: true },
      { name: "AETERM", label: "Adverse Event Term", type: "Char", length: 200, required: true },
      { name: "AESEV", label: "Severity", type: "Char", length: 20, required: true },
      { name: "AEREL", label: "Relationship", type: "Char", length: 20, required: true },
      { name: "AESTDT", label: "Start Date", type: "Char", length: 10, required: true },
      { name: "AEENDT", label: "End Date", type: "Char", length: 10, required: false }
    ],
    lastUpdated: "2024-02-10T09:45:00Z"
  }
];

export const demoValidationResults = [
  {
    id: "val-001",
    projectId: DEMO_PROJECT_ID,
    runId: "validation_20240210_143022",
    domain: "DM",
    ruleId: "DM001",
    severity: "error" as const,
    message: "USUBJID format validation failed: Expected format 'STUDY-SITE-SUBJ'",
    location: { domain: "DM", variable: "USUBJID", records: [12, 23, 45] },
    fixAvailable: true,
    fixApplied: false,
    createdAt: "2024-02-10T14:30:22Z"
  },
  {
    id: "val-002",
    projectId: DEMO_PROJECT_ID,
    runId: "validation_20240210_143022",
    domain: "VS",
    ruleId: "VS001",
    severity: "warning" as const,
    message: "Normal range values missing for vital signs measurements",
    location: { domain: "VS", variable: "VSNRIND", records: [156, 178, 234] },
    fixAvailable: true,
    fixApplied: false,
    createdAt: "2024-02-10T14:30:25Z"
  },
  {
    id: "val-003",
    projectId: DEMO_PROJECT_ID,
    runId: "validation_20240210_143022",
    domain: "AE",
    ruleId: "AE001",
    severity: "info" as const,
    message: "MedDRA coding recommended for adverse event terms",
    location: { domain: "AE", variable: "AETERM", records: [45, 67, 89] },
    fixAvailable: false,
    fixApplied: false,
    createdAt: "2024-02-10T14:30:28Z"
  }
];

export const demoSendData = {
  domains: [
    {
      id: "send-dm",
      projectId: DEMO_PROJECT_ID,
      domainCode: "DM",
      domainName: "Demographics",
      species: "RAT",
      strain: "SPRAGUE-DAWLEY",
      studyPhase: "nonclinical",
      dataStatus: "active",
      recordCount: 80,
      lastValidated: "2024-02-01T10:00:00Z"
    },
    {
      id: "send-ex",
      projectId: DEMO_PROJECT_ID,
      domainCode: "EX",
      domainName: "Exposure",
      species: "RAT",
      strain: "SPRAGUE-DAWLEY",
      studyPhase: "nonclinical",
      dataStatus: "active",
      recordCount: 320,
      lastValidated: "2024-02-01T10:00:00Z"
    },
    {
      id: "send-lb",
      projectId: DEMO_PROJECT_ID,
      domainCode: "LB",
      domainName: "Laboratory Tests",
      species: "RAT",
      strain: "SPRAGUE-DAWLEY",
      studyPhase: "nonclinical",
      dataStatus: "active",
      recordCount: 1280,
      lastValidated: "2024-02-01T10:00:00Z"
    }
  ],
  animals: [
    {
      id: "animal-001",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-001",
      species: "RAT",
      strain: "SPRAGUE-DAWLEY",
      sex: "M",
      age: 56,
      ageUnit: "DAYS",
      treatmentGroup: "CONTROL",
      studyDay: 1,
      animalStatus: "active"
    },
    {
      id: "animal-002",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-002",
      species: "RAT",
      strain: "SPRAGUE-DAWLEY",
      sex: "F",
      age: 56,
      ageUnit: "DAYS",
      treatmentGroup: "LOW_DOSE",
      studyDay: 1,
      animalStatus: "active"
    }
  ],
  findings: [
    {
      id: "finding-001",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-001",
      domain: "macroscopic",
      organ: "LIVER",
      finding: "PALE_DISCOLORATION",
      severity: "MILD",
      studyDay: 15,
      inhandTerm: "DISCOLORATION, PALE"
    },
    {
      id: "finding-002",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-002",
      domain: "microscopic",
      organ: "KIDNEY",
      finding: "TUBULAR_DEGENERATION",
      severity: "MINIMAL",
      studyDay: 15,
      inhandTerm: "DEGENERATION, TUBULAR"
    }
  ],
  labData: [
    {
      id: "lab-001",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-001",
      testName: "Alanine Aminotransferase",
      category: "CHEMISTRY",
      specimen: "SERUM",
      result: "45",
      unit: "U/L",
      studyDay: 15
    },
    {
      id: "lab-002",
      projectId: DEMO_PROJECT_ID,
      usubjid: "ONCO-001-002",
      testName: "Hemoglobin",
      category: "HEMATOLOGY",
      specimen: "BLOOD",
      result: "14.2",
      unit: "g/dL",
      studyDay: 15
    }
  ]
};

export const demoFileUploads = [
  {
    id: "file-001",
    projectId: DEMO_PROJECT_ID,
    fileName: "raw_data_demographics.csv",
    fileSize: 45678,
    mimeType: "text/csv",
    uploadStatus: "complete" as const,
    processingStatus: "completed" as const,
    uploadedAt: "2024-02-01T09:15:00Z",
    metadata: {
      recordCount: 127,
      domain: "DM",
      dataType: "demographics"
    }
  },
  {
    id: "file-002",
    projectId: DEMO_PROJECT_ID,
    fileName: "vital_signs_data.xlsx",
    fileSize: 234567,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    uploadStatus: "complete" as const,
    processingStatus: "completed" as const,
    uploadedAt: "2024-02-03T14:30:00Z",
    metadata: {
      recordCount: 1524,
      domain: "VS",
      dataType: "vital_signs"
    }
  }
];

export const demoProgressSteps = [
  {
    id: "protocol-upload",
    name: "Protocol Upload",
    description: "Upload and analyze study protocol",
    status: "complete" as const
  },
  {
    id: "send-data",
    name: "SEND Data Import",
    description: "Import nonclinical study data",
    status: "complete" as const
  },
  {
    id: "cdash-generation",
    name: "CDASH Generation",
    description: "Generate data collection forms",
    status: "complete" as const
  },
  {
    id: "sdtm-mapping",
    name: "SDTM Mapping",
    description: "Map data to SDTM domains",
    status: "in-progress" as const
  },
  {
    id: "validation",
    name: "Data Validation",
    description: "Validate data compliance",
    status: "pending" as const
  },
  {
    id: "define-xml",
    name: "Define-XML",
    description: "Generate metadata documentation",
    status: "pending" as const
  }
];

// Helper functions to simulate API responses
export const getDemoData = (type: string, projectId: string = DEMO_PROJECT_ID) => {
  switch (type) {
    case 'project':
      return demoProject;
    case 'protocols':
      return demoProtocolDocuments;
    case 'cdash-forms':
      return demoCdashForms;
    case 'sdtm-domains':
      return demoSdtmDomains;
    case 'validation-results':
      return demoValidationResults;
    case 'send-domains':
      return demoSendData.domains;
    case 'send-animals':
      return demoSendData.animals;
    case 'send-findings':
      return demoSendData.findings;
    case 'send-lab-data':
      return demoSendData.labData;
    case 'files':
      return demoFileUploads;
    case 'progress':
      return demoProgressSteps;
    default:
      return null;
  }
};

export const getDemoValidationSummary = () => ({
  totalRecords: 1736,
  passed: 1647,
  warnings: 67,
  errors: 22
});

// Comprehensive audit and compliance data
export const demoAuditResults = [
  {
    id: "audit-001",
    projectId: DEMO_PROJECT_ID,
    ruleId: "SDTM-001",
    status: "fail" as const,
    severity: "critical" as const,
    message: "USUBJID format validation failed: Expected format 'STUDY-SITE-SUBJ'",
    affectedRecords: 5,
    recordIds: ["ONCO-001-001", "ONCO-001-003", "ONCO-001-007", "ONCO-001-012", "ONCO-001-018"],
    recommendedAction: "Update USUBJID format to follow STUDYID-SITEID-SUBJID pattern",
    autoFixAvailable: true,
    autoFixApplied: false,
    businessImpact: "high" as const,
    regulatoryImpact: "FDA submission rejection risk",
    estimatedFixTime: "30 minutes",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-002",
    projectId: DEMO_PROJECT_ID,
    ruleId: "DM-001",
    status: "fail" as const,
    severity: "critical" as const,
    message: "Birth date missing for 2 subjects in Demographics domain",
    affectedRecords: 2,
    recordIds: ["ONCO-001-012", "ONCO-001-045"],
    recommendedAction: "Collect missing birth date information from source documents",
    autoFixAvailable: false,
    autoFixApplied: false,
    businessImpact: "high" as const,
    regulatoryImpact: "Required for regulatory submission",
    estimatedFixTime: "2 hours",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-003",
    projectId: DEMO_PROJECT_ID,
    ruleId: "AE-002",
    status: "warning" as const,
    severity: "major" as const,
    message: "Non-standard severity terms used in adverse events",
    affectedRecords: 3,
    recordIds: ["AE-001", "AE-045", "AE-067"],
    recommendedAction: "Replace with standard terms: MILD, MODERATE, SEVERE",
    autoFixAvailable: true,
    autoFixApplied: false,
    businessImpact: "medium" as const,
    regulatoryImpact: "May require clarification during review",
    estimatedFixTime: "15 minutes",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-004",
    projectId: DEMO_PROJECT_ID,
    ruleId: "SDTM-003",
    status: "fail" as const,
    severity: "major" as const,
    message: "Date format inconsistency detected in reference start date",
    affectedRecords: 8,
    recordIds: ["ONCO-001-002", "ONCO-001-004", "ONCO-001-009", "ONCO-001-015", "ONCO-001-023", "ONCO-001-034", "ONCO-001-041", "ONCO-001-056"],
    recommendedAction: "Convert all dates to ISO 8601 format (YYYY-MM-DD)",
    autoFixAvailable: true,
    autoFixApplied: false,
    businessImpact: "medium" as const,
    regulatoryImpact: "CDISC compliance issue",
    estimatedFixTime: "45 minutes",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-005",
    projectId: DEMO_PROJECT_ID,
    ruleId: "SEND-001",
    status: "pass" as const,
    severity: "critical" as const,
    message: "Animal subject IDs are unique and follow consistent format",
    affectedRecords: 80,
    recordIds: [],
    recommendedAction: "No action required",
    autoFixAvailable: false,
    autoFixApplied: false,
    businessImpact: "low" as const,
    regulatoryImpact: "Compliant with SEND standards",
    estimatedFixTime: "N/A",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-006",
    projectId: DEMO_PROJECT_ID,
    ruleId: "FDA-001",
    status: "warning" as const,
    severity: "major" as const,
    message: "Study Tagging File (STF) needs validation for FDA submission",
    affectedRecords: 1,
    recordIds: ["STF-ONCO-2024-001"],
    recommendedAction: "Validate STF against FDA Study Data Standards Catalog v5.0",
    autoFixAvailable: false,
    autoFixApplied: false,
    businessImpact: "high" as const,
    regulatoryImpact: "Required for FDA submission",
    estimatedFixTime: "1 hour",
    lastChecked: "2024-02-15T14:30:00Z"
  },
  {
    id: "audit-007",
    projectId: DEMO_PROJECT_ID,
    ruleId: "LB-001",
    status: "info" as const,
    severity: "minor" as const,
    message: "Laboratory test names standardized using LOINC terminology",
    affectedRecords: 1280,
    recordIds: [],
    recommendedAction: "Continue using standardized terminology",
    autoFixAvailable: false,
    autoFixApplied: false,
    businessImpact: "low" as const,
    regulatoryImpact: "Best practice compliance",
    estimatedFixTime: "N/A",
    lastChecked: "2024-02-15T14:30:00Z"
  }
];

export const demoComplianceSummary = {
  totalRules: 65,
  passedRules: 48,
  failedRules: 12,
  warningRules: 5,
  complianceScore: 78,
  criticalIssues: 3,
  majorIssues: 9,
  minorIssues: 5,
  lastRunTime: "2024-02-15T14:30:00Z",
  estimatedFixTime: "4.5 hours",
  regulatoryCompliance: {
    fda: { score: 82, status: "partial", issues: 6 },
    ema: { score: 75, status: "partial", issues: 8 },
    ich: { score: 85, status: "compliant", issues: 3 },
    cdisc: { score: 90, status: "compliant", issues: 2 }
  },
  domainCompliance: {
    dm: { score: 85, issues: 2 },
    ae: { score: 78, issues: 5 },
    vs: { score: 92, issues: 1 },
    lb: { score: 88, issues: 3 },
    send: { score: 95, issues: 1 }
  }
};

export const demoAuditTrends = [
  { date: "2024-02-01", score: 72, issues: 28 },
  { date: "2024-02-03", score: 74, issues: 26 },
  { date: "2024-02-05", score: 76, issues: 24 },
  { date: "2024-02-07", score: 78, issues: 22 },
  { date: "2024-02-09", score: 75, issues: 25 },
  { date: "2024-02-11", score: 77, issues: 23 },
  { date: "2024-02-13", score: 78, issues: 22 },
  { date: "2024-02-15", score: 78, issues: 22 }
];