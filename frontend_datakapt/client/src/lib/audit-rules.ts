// Comprehensive audit rules and compliance checks for CDISC data
export interface AuditRule {
  id: string;
  category: "CDISC" | "FDA" | "EMA" | "ICH" | "SEND" | "SDTM" | "ADaM" | "CDASH";
  severity: "critical" | "major" | "minor" | "warning" | "info";
  title: string;
  description: string;
  checkFunction: string; // Function name to execute
  domain?: string;
  variable?: string;
  regulatoryReference?: string;
  implementationGuide?: string;
  autoFixAvailable: boolean;
  businessImpact: "high" | "medium" | "low";
  technicalComplexity: "high" | "medium" | "low";
}

export const CDISC_AUDIT_RULES: AuditRule[] = [
  // SDTM Domain Rules
  {
    id: "SDTM-001",
    category: "SDTM",
    severity: "critical",
    title: "USUBJID Format Validation",
    description: "Unique Subject Identifier must follow the format: STUDYID-SITEID-SUBJID",
    checkFunction: "validateUsubjidFormat",
    domain: "ALL",
    variable: "USUBJID",
    regulatoryReference: "SDTM IG 3.4, Section 4.1.1",
    implementationGuide: "Each USUBJID must be unique within the study and follow consistent formatting",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "low"
  },
  {
    id: "SDTM-002",
    category: "SDTM",
    severity: "critical",
    title: "Required Variables Missing",
    description: "Required variables for SDTM domains must be present",
    checkFunction: "validateRequiredVariables",
    domain: "ALL",
    regulatoryReference: "SDTM IG 3.4, Domain Specifications",
    implementationGuide: "Each domain must contain all required variables as specified in SDTM IG",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "medium"
  },
  {
    id: "SDTM-003",
    category: "SDTM",
    severity: "major",
    title: "ISO 8601 Date Format",
    description: "All date/time variables must follow ISO 8601 format (YYYY-MM-DD or YYYY-MM-DDTHH:MM:SS)",
    checkFunction: "validateDateTimeFormat",
    domain: "ALL",
    regulatoryReference: "SDTM IG 3.4, Section 4.1.4",
    implementationGuide: "Date variables ending in DTC must use ISO 8601 format",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },
  {
    id: "SDTM-004",
    category: "SDTM",
    severity: "major",
    title: "Controlled Terminology Compliance",
    description: "Variables must use values from approved CDISC controlled terminology",
    checkFunction: "validateControlledTerminology",
    domain: "ALL",
    regulatoryReference: "CDISC CT 2023-12-15",
    implementationGuide: "Use only approved terminology from CDISC CT or sponsor-defined terms",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "medium"
  },
  {
    id: "SDTM-005",
    category: "SDTM",
    severity: "critical",
    title: "Domain Code Validation",
    description: "Domain variable must match the dataset name and be valid CDISC domain",
    checkFunction: "validateDomainCode",
    domain: "ALL",
    variable: "DOMAIN",
    regulatoryReference: "SDTM IG 3.4, Section 4.1.1",
    implementationGuide: "DOMAIN variable must match dataset name and be valid CDISC domain code",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "low"
  },

  // Demographics (DM) Specific Rules
  {
    id: "DM-001",
    category: "SDTM",
    severity: "critical",
    title: "Birth Date Validation",
    description: "Birth date must be present and reasonable for human subjects",
    checkFunction: "validateBirthDate",
    domain: "DM",
    variable: "BRTHDTC",
    regulatoryReference: "SDTM IG 3.4, DM Domain",
    implementationGuide: "Birth date should be within reasonable range for human subjects",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "low"
  },
  {
    id: "DM-002",
    category: "SDTM",
    severity: "critical",
    title: "Sex Variable Validation",
    description: "Sex must be M, F, or U (Unknown)",
    checkFunction: "validateSex",
    domain: "DM",
    variable: "SEX",
    regulatoryReference: "SDTM IG 3.4, DM Domain",
    implementationGuide: "SEX variable must contain only M, F, or U values",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },
  {
    id: "DM-003",
    category: "SDTM",
    severity: "major",
    title: "Reference Start Date",
    description: "Reference start date (RFSTDTC) must be present and valid",
    checkFunction: "validateReferenceStartDate",
    domain: "DM",
    variable: "RFSTDTC",
    regulatoryReference: "SDTM IG 3.4, DM Domain",
    implementationGuide: "RFSTDTC should represent the start of subject participation",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "low"
  },

  // Adverse Events (AE) Specific Rules
  {
    id: "AE-001",
    category: "SDTM",
    severity: "critical",
    title: "Adverse Event Term Validation",
    description: "Adverse event terms should be coded using MedDRA terminology",
    checkFunction: "validateAeTermCoding",
    domain: "AE",
    variable: "AEDECOD",
    regulatoryReference: "SDTM IG 3.4, AE Domain",
    implementationGuide: "AE terms should be coded using current MedDRA version",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "high"
  },
  {
    id: "AE-002",
    category: "SDTM",
    severity: "major",
    title: "Severity Validation",
    description: "Adverse event severity must be MILD, MODERATE, or SEVERE",
    checkFunction: "validateAeSeverity",
    domain: "AE",
    variable: "AESEV",
    regulatoryReference: "SDTM IG 3.4, AE Domain",
    implementationGuide: "AESEV must contain only approved severity terms",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },
  {
    id: "AE-003",
    category: "SDTM",
    severity: "critical",
    title: "Serious AE Flag Validation",
    description: "Serious adverse event flag must be Y or N",
    checkFunction: "validateSeriousAeFlag",
    domain: "AE",
    variable: "AESER",
    regulatoryReference: "SDTM IG 3.4, AE Domain",
    implementationGuide: "AESER must be Y for serious events, N for non-serious",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "low"
  },

  // Vital Signs (VS) Specific Rules
  {
    id: "VS-001",
    category: "SDTM",
    severity: "major",
    title: "Vital Signs Test Name",
    description: "Vital signs test names must use controlled terminology",
    checkFunction: "validateVsTestName",
    domain: "VS",
    variable: "VSTEST",
    regulatoryReference: "SDTM IG 3.4, VS Domain",
    implementationGuide: "VSTEST should use standardized test names",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },
  {
    id: "VS-002",
    category: "SDTM",
    severity: "major",
    title: "Numeric Result Validation",
    description: "Numeric results must be reasonable for vital signs measurements",
    checkFunction: "validateVsNumericResults",
    domain: "VS",
    variable: "VSSTRESN",
    regulatoryReference: "SDTM IG 3.4, VS Domain",
    implementationGuide: "Check for physiologically plausible values",
    autoFixAvailable: false,
    businessImpact: "medium",
    technicalComplexity: "medium"
  },

  // Laboratory (LB) Specific Rules
  {
    id: "LB-001",
    category: "SDTM",
    severity: "major",
    title: "Laboratory Test Standardization",
    description: "Laboratory test names should be standardized using LOINC or other approved terminology",
    checkFunction: "validateLabTestStandardization",
    domain: "LB",
    variable: "LBTEST",
    regulatoryReference: "SDTM IG 3.4, LB Domain",
    implementationGuide: "Use standardized lab test names and codes",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "medium"
  },
  {
    id: "LB-002",
    category: "SDTM",
    severity: "major",
    title: "Reference Range Validation",
    description: "Reference ranges should be provided for laboratory tests",
    checkFunction: "validateLabReferenceRange",
    domain: "LB",
    variable: "LBORNRLO",
    regulatoryReference: "SDTM IG 3.4, LB Domain",
    implementationGuide: "Normal ranges help interpret lab results",
    autoFixAvailable: false,
    businessImpact: "medium",
    technicalComplexity: "low"
  },

  // SEND Specific Rules
  {
    id: "SEND-001",
    category: "SEND",
    severity: "critical",
    title: "Animal Subject ID Validation",
    description: "Animal subject IDs must be unique and follow consistent format",
    checkFunction: "validateAnimalSubjectId",
    domain: "DM",
    variable: "USUBJID",
    regulatoryReference: "SEND IG 3.1, Section 4.1.1",
    implementationGuide: "Animal IDs should be unique within study",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "low"
  },
  {
    id: "SEND-002",
    category: "SEND",
    severity: "major",
    title: "Species Validation",
    description: "Species must be from approved controlled terminology",
    checkFunction: "validateSpecies",
    domain: "DM",
    variable: "SPECIES",
    regulatoryReference: "SEND IG 3.1, DM Domain",
    implementationGuide: "Use approved species terms from CDISC CT",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },
  {
    id: "SEND-003",
    category: "SEND",
    severity: "major",
    title: "INHAND Terminology Compliance",
    description: "Pathology findings must use INHAND terminology where applicable",
    checkFunction: "validateInhandTerminology",
    domain: "MI",
    variable: "MISTRESC",
    regulatoryReference: "SEND IG 3.1, MI Domain",
    implementationGuide: "Use INHAND terms for microscopic findings",
    autoFixAvailable: true,
    businessImpact: "high",
    technicalComplexity: "medium"
  },

  // FDA Specific Rules
  {
    id: "FDA-001",
    category: "FDA",
    severity: "critical",
    title: "Study Tagging File (STF) Validation",
    description: "Study must have valid Study Tagging File for FDA submissions",
    checkFunction: "validateStudyTaggingFile",
    regulatoryReference: "FDA Study Data Standards Catalog v5.0",
    implementationGuide: "STF required for all FDA submissions",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "high"
  },
  {
    id: "FDA-002",
    category: "FDA",
    severity: "major",
    title: "Dataset Naming Convention",
    description: "Dataset names must follow FDA naming conventions",
    checkFunction: "validateFdaDatasetNaming",
    regulatoryReference: "FDA Study Data Standards Catalog v5.0",
    implementationGuide: "Use approved dataset naming pattern",
    autoFixAvailable: true,
    businessImpact: "medium",
    technicalComplexity: "low"
  },

  // EMA Specific Rules
  {
    id: "EMA-001",
    category: "EMA",
    severity: "major",
    title: "EMA Data Standards Compliance",
    description: "Data must comply with EMA data standards requirements",
    checkFunction: "validateEmaDataStandards",
    regulatoryReference: "EMA Data Standards Guidance",
    implementationGuide: "Follow EMA specific requirements for EU submissions",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "medium"
  },

  // ICH Guidelines
  {
    id: "ICH-001",
    category: "ICH",
    severity: "major",
    title: "ICH E6 GCP Compliance",
    description: "Data must comply with ICH E6 Good Clinical Practice guidelines",
    checkFunction: "validateIchE6Compliance",
    regulatoryReference: "ICH E6 R2 Guideline",
    implementationGuide: "Ensure data integrity and traceability",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "high"
  },
  {
    id: "ICH-002",
    category: "ICH",
    severity: "major",
    title: "ICH M11 Electronic Common Technical Document",
    description: "Data formatting must support eCTD requirements",
    checkFunction: "validateEctdCompliance",
    regulatoryReference: "ICH M11 eCTD Specification",
    implementationGuide: "Ensure data supports eCTD submission format",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "high"
  },

  // Data Integrity Rules
  {
    id: "DI-001",
    category: "CDISC",
    severity: "critical",
    title: "Data Completeness Check",
    description: "Critical variables must not have missing values",
    checkFunction: "validateDataCompleteness",
    regulatoryReference: "CDISC Data Standards Guidelines",
    implementationGuide: "Ensure all required data points are captured",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "low"
  },
  {
    id: "DI-002",
    category: "CDISC",
    severity: "major",
    title: "Data Consistency Check",
    description: "Related variables must be consistent across domains",
    checkFunction: "validateDataConsistency",
    regulatoryReference: "CDISC Data Standards Guidelines",
    implementationGuide: "Check for logical consistency between related variables",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "medium"
  },
  {
    id: "DI-003",
    category: "CDISC",
    severity: "major",
    title: "Audit Trail Validation",
    description: "All data changes must be properly documented and traceable",
    checkFunction: "validateAuditTrail",
    regulatoryReference: "21 CFR Part 11, ICH E6",
    implementationGuide: "Maintain complete audit trail for all data modifications",
    autoFixAvailable: false,
    businessImpact: "high",
    technicalComplexity: "high"
  }
];

// Compliance check categories
export const COMPLIANCE_CATEGORIES = [
  {
    id: "regulatory",
    name: "Regulatory Compliance",
    description: "FDA, EMA, and other regulatory body requirements",
    rules: CDISC_AUDIT_RULES.filter(rule => ["FDA", "EMA", "ICH"].includes(rule.category))
  },
  {
    id: "cdisc",
    name: "CDISC Standards",
    description: "SDTM, ADaM, SEND, and CDASH compliance",
    rules: CDISC_AUDIT_RULES.filter(rule => ["SDTM", "SEND", "CDASH", "CDISC"].includes(rule.category))
  },
  {
    id: "dataIntegrity",
    name: "Data Integrity",
    description: "Data quality, completeness, and consistency checks",
    rules: CDISC_AUDIT_RULES.filter(rule => rule.id.startsWith("DI-"))
  },
  {
    id: "domainSpecific",
    name: "Domain-Specific Rules",
    description: "Rules specific to individual CDISC domains",
    rules: CDISC_AUDIT_RULES.filter(rule => rule.domain && rule.domain !== "ALL")
  }
];

// Audit result interface
export interface AuditResult {
  ruleId: string;
  status: "pass" | "fail" | "warning" | "info";
  affectedRecords: number;
  recordIds?: string[];
  message: string;
  recommendedAction?: string;
  autoFixApplied?: boolean;
  businessImpact: "high" | "medium" | "low";
  timestamp: string;
}

// Compliance summary interface
export interface ComplianceSummary {
  totalRules: number;
  passedRules: number;
  failedRules: number;
  warningRules: number;
  complianceScore: number;
  criticalIssues: number;
  majorIssues: number;
  minorIssues: number;
  lastRunTime: string;
  estimatedFixTime: string;
}

export const getAuditRulesByCategory = (category: string): AuditRule[] => {
  return CDISC_AUDIT_RULES.filter(rule => rule.category === category);
};

export const getAuditRulesByDomain = (domain: string): AuditRule[] => {
  return CDISC_AUDIT_RULES.filter(rule => rule.domain === domain || rule.domain === "ALL");
};

export const getAuditRulesBySeverity = (severity: string): AuditRule[] => {
  return CDISC_AUDIT_RULES.filter(rule => rule.severity === severity);
};

export const getCriticalAuditRules = (): AuditRule[] => {
  return CDISC_AUDIT_RULES.filter(rule => rule.severity === "critical");
};

export const getAutoFixableRules = (): AuditRule[] => {
  return CDISC_AUDIT_RULES.filter(rule => rule.autoFixAvailable);
};