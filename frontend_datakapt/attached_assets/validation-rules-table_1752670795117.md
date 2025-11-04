# Comprehensive CDISC Validation Rules Overview
## Total Rules: 4,800+ across all regulatory bodies and standards

---

## 📊 Rule Distribution Summary

| Regulatory Body/Standard | Rule Count | Percentage | Focus Areas |
|-------------------------|------------|------------|-------------|
| **FDA** | 1,800+ | 37.5% | US submissions, clinical data integrity |
| **PMDA** | 500+ | 10.4% | Japanese requirements, character handling |
| **EMA** | 300+ | 6.3% | European requirements, GDPR compliance |
| **CDISC Core** | 1,600+ | 33.3% | Standard conformance, terminology |
| **SEND** | 600+ | 12.5% | Nonclinical/preclinical data |

---

## 🇺🇸 FDA Validation Rules (1,800+ Rules)

### **1. SDTM Structure Rules (~600)**

| Rule ID | Domain | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| SD0001 | All | Reject | Dataset name must match domain code | DM.xpt for Demographics |
| SD0002 | All | Error | All required variables must be present | STUDYID, DOMAIN, USUBJID required |
| SD0003 | All | Error | Variable order must follow SDTM IG | Keys, Identifiers, Topic, Qualifiers |
| SD0058 | All | Error | No duplicate sequence numbers | --SEQ must be unique per subject |
| SD1002 | DM | Warning | Age >89 should be displayed as 90 | Privacy protection requirement |
| SD1082 | AE | Error | AESTDTC ≤ AEENDTC when both present | Start date before end date |
| SD1134 | VS | Error | VSORRES required when VSSTAT is null | Result or status reason required |
| SD2011 | LB | Warning | LBBLFL should be Y for one record per test | Baseline flag assignment |
| SD2230 | EX | Error | EXDOSE must be numeric when EXDOSU present | Dose amount validation |
| SD3001 | CM | Warning | CMSTDTC should not be after death date | Temporal consistency |

### **2. ADaM Validation Rules (~400)**

| Rule ID | Dataset | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| AD0001 | All | Reject | Dataset must include required ADaM variables | STUDYID, USUBJID, ASEQ |
| AD0015 | All | Error | ABLFL='Y' for one record per parameter per subject | Baseline flag uniqueness |
| AD0112 | ADSL | Error | TRTSDT ≤ TRTEDT when both populated | Treatment date logic |
| AD0178 | All | Warning | ANLzzFL should have only Y or null values | Analysis flag validation |
| AD0246 | ADAE | Error | ASTDT must be ≥ TRTSDT for TRTEMFL='Y' | Treatment emergent logic |
| AD0384 | ADLB | Warning | CHG = AVAL - BASE when both exist | Change calculation check |
| AD0567 | ADTTE | Error | CNSR must be 0 or 1 | Censor variable validation |
| AD0623 | All | Notice | DTYPE should describe derivation type | Documentation completeness |
| AD0756 | ADSL | Error | Population flags must be Y, N, or null | Valid flag values |
| AD0891 | All | Warning | PARAM and PARAMCD must be 1:1 | Parameter consistency |

### **3. Define.xml Rules (~200)**

| Rule ID | Element | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| DD0001 | Dataset | Reject | All datasets must have define metadata | Missing dataset definition |
| DD0017 | Variable | Error | Length must match actual dataset | Metadata accuracy |
| DD0043 | CodeList | Error | All CT values must be in define | Complete terminology |
| DD0067 | Method | Warning | Computational methods must be provided | Derivation documentation |
| DD0094 | Origin | Error | Origin required for all variables | CRF, Derived, Assigned, etc. |
| DD0132 | Comments | Notice | Comments should explain complex derivations | Documentation quality |
| DD0156 | VLM | Warning | Value level metadata for --TESTCD | Result qualifiers |
| DD0189 | Link | Error | All external dictionaries must be declared | MedDRA, WHODrug |

### **4. Technical Rules (~200)**

| Rule ID | Type | Severity | Description | Example Check |
|---------|------|----------|-------------|---------------|
| FT0001 | File | Reject | Must be SAS v5 transport format | XPT validation |
| FT0012 | Size | Error | Dataset cannot exceed 5GB | File size limit |
| FT0023 | Name | Error | Dataset names ≤8 characters | Naming convention |
| FT0045 | Char | Error | Only ASCII characters in variable names | Character set |
| FT0078 | Label | Warning | Labels should be ≤40 characters | Metadata limits |

---

## 🇯🇵 PMDA Validation Rules (500+ Rules)

### **1. Japanese-Specific Rules (~200)**

| Rule ID | Category | Severity | Description | Example Check |
|---------|----------|----------|-------------|---------------|
| PMDA001 | Charset | Error | Japanese text must use UTF-8 encoding | Character encoding |
| PMDA012 | Length | Error | Variable length in bytes, not characters | Double-byte aware |
| PMDA034 | ID | Reject | USUBJID cannot contain Japanese characters | Identifier rules |
| PMDA056 | Date | Warning | Support Japanese calendar (Reiwa/Heisei) | Date handling |
| PMDA078 | Comment | Notice | Japanese comments must be in SUPPQUAL | Text location |
| PMDA091 | Race | Error | Use PMDA-specific race categories | Japanese ethnicities |
| PMDA123 | Label | Error | Labels max 40 bytes (not 40 characters) | Byte calculation |
| PMDA156 | Region | Warning | Include Japanese prefecture codes | Geographic data |

### **2. PMDA Submission Rules (~150)**

| Rule ID | Type | Severity | Description | Example Check |
|---------|------|----------|-------------|---------------|
| PMDA201 | Gateway | Reject | Must pass gateway validation | System compatibility |
| PMDA234 | Structure | Error | Follow PMDA folder structure | Directory layout |
| PMDA267 | Metadata | Error | Japanese metadata required | Bilingual support |
| PMDA289 | Size | Warning | Observe PMDA size limitations | Different from FDA |

### **3. PMDA Clinical Rules (~150)**

| Rule ID | Domain | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| PMDA301 | AE | Error | Japanese MedDRA required | JMO terminology |
| PMDA334 | CM | Warning | Japanese drug names in SUPPQUAL | Local medications |
| PMDA367 | LB | Notice | Use Japanese normal ranges | Population specific |
| PMDA389 | DM | Error | Japanese-specific informed consent | Regulatory requirement |

---

## 🇪🇺 EMA Validation Rules (300+ Rules)

### **1. GDPR Compliance (~100)**

| Rule ID | Type | Severity | Description | Example Check |
|---------|------|----------|-------------|---------------|
| EMA001 | Privacy | Reject | No directly identifying information | GDPR compliance |
| EMA023 | Pseudo | Error | Proper pseudonymization required | Data protection |
| EMA045 | Consent | Error | Explicit consent documentation | Legal requirement |
| EMA067 | Location | Warning | Country-specific privacy rules | Regional variation |

### **2. European Standards (~100)**

| Rule ID | Category | Severity | Description | Example Check |
|---------|----------|----------|-------------|---------------|
| EMA101 | Date | Notice | Accept DD/MM/YYYY format | European convention |
| EMA123 | Units | Error | Metric units required | SI units only |
| EMA145 | Language | Warning | Multi-language support | Protocol languages |
| EMA167 | Currency | Notice | Euro for monetary values | Standardization |

### **3. EMA Clinical (~100)**

| Rule ID | Domain | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| EMA201 | DM | Error | EU-specific ethnicity categories | European populations |
| EMA234 | AE | Warning | EudraVigilance compatibility | Safety reporting |
| EMA267 | LB | Notice | European lab normal ranges | Regional differences |

---

## 🧬 SEND Validation Rules (600+ Rules)

### **1. Species-Specific Rules (~150)**

| Rule ID | Species | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| SEND001 | All | Error | Species must use standard terminology | RAT, MOUSE, DOG, MONKEY |
| SEND012 | Rat | Warning | Body weight range validation | Adult rat: 200-800g |
| SEND023 | Mouse | Warning | Dose volume limits | Max 10 mL/kg for mice |
| SEND034 | Dog | Error | Age must be in appropriate unit | Weeks or months for dogs |
| SEND045 | Monkey | Notice | Species strain required | Cynomolgus, Rhesus, etc. |
| SEND056 | All | Error | Sex must be M, F, or U | Standard sex codes |
| SEND067 | Rabbit | Warning | Pregnancy status for females | PREGNANT variable required |
| SEND078 | All | Error | Animal ID must be unique within study | Unique subject identifiers |
| SEND089 | All | Notice | Supplier information in SUPPDS | Animal source tracking |
| SEND091 | Rat/Mouse | Warning | Fasting status for fed studies | FASTSTAT documentation |

### **2. SEND Domain-Specific Rules (~200)**

| Rule ID | Domain | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| SEND101 | DM | Reject | USUBJID format must include study-animal | STUDY-001-0101 |
| SEND112 | EX | Error | EXROUTE must use SEND terminology | ORAL, SC, IV, etc. |
| SEND123 | CL | Error | CLTESTCD must use SEND codelist | CLSIGN, MORIBUND, etc. |
| SEND134 | BW | Warning | BWORRESU must be 'g' or 'kg' | Standard weight units |
| SEND145 | FW | Notice | Food consumption requires FWTEST | FOODCON, WATERCON |
| SEND156 | LB | Error | LBSPEC must use SEND terminology | PLASMA, SERUM, WHOLE BLOOD |
| SEND167 | MA | Error | MAORRES must use controlled terminology | PRESENT, ABSENT |
| SEND178 | MI | Error | MISTRESC requires INHAND terms | Standardized pathology |
| SEND189 | OM | Warning | Organ weights need OMSPEC | Specific organ identification |
| SEND190 | PC | Error | PCSPEC and PCTEST alignment | Matrix-analyte pairing |

### **3. Pathology-Specific Rules (~150)**

| Rule ID | Type | Severity | Description | Example Check |
|---------|------|----------|-------------|---------------|
| SEND201 | INHAND | Error | Must use current INHAND version | Version 4.0 or higher |
| SEND212 | Severity | Error | MISEV uses standard scale | 1-5 or minimal-marked |
| SEND223 | Finding | Warning | Background findings flagged | MIBACKFN = 'Y' |
| SEND234 | Location | Error | Anatomical site per INHAND | Species-specific sites |
| SEND245 | Modifier | Notice | Distribution pattern terms | Focal, Multifocal, Diffuse |
| SEND256 | Organ | Error | Organ codes match SEND CT | Standard organ list |
| SEND267 | Process | Warning | Fixation method documented | MIMETHOD in SUPPMI |
| SEND278 | Peer | Notice | Peer review status tracking | Review documentation |
| SEND289 | Digital | Warning | Slide identifiers included | Digital pathology link |
| SEND290 | Finding | Error | Treatment relationship assessed | MIREL populated |

### **4. Toxicokinetics/PK Rules (~100)**

| Rule ID | Domain | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| SEND301 | PC | Error | Time points must be numeric | PCTPTNUM required |
| SEND312 | PC | Error | Below LOQ handling standard | BLQ, <LOQ conventions |
| SEND323 | PC | Warning | Units consistent within analyte | ng/mL throughout |
| SEND334 | PP | Error | Parameters use standard terms | AUCLST, CMAX, TMAX |
| SEND345 | PP | Notice | Dose proportionality flags | Linear/non-linear |
| SEND356 | PC | Error | Nominal vs actual times | PCTPT vs PCDTC |
| SEND367 | PC | Warning | Matrix effects documented | Method validation |
| SEND378 | PP | Error | Terminal phase parameters | Lambda_z requirements |
| SEND389 | PC | Notice | Metabolite identification | Parent/metabolite flags |
| SEND390 | PP | Warning | Accumulation ratios for repeat | Multiple dose studies |

### **5. Study Design Rules (~50)**

| Rule ID | Element | Severity | Description | Example Check |
|---------|---------|----------|-------------|---------------|
| SEND401 | TS | Error | Required trial summary parameters | SSTYP, DOSU, ROUTE |
| SEND412 | TA | Error | Arms must include control | Vehicle/control group |
| SEND423 | TX | Warning | Recovery animals identified | Recovery phase elements |
| SEND434 | TE | Error | Terminal procedures defined | Sacrifice elements |
| SEND445 | DS | Notice | Disposition for all animals | Fate of every subject |
| SEND456 | EX | Error | Dose levels ascending | Low to high doses |
| SEND467 | DM | Warning | Randomization documented | ARMCD assignment |
| SEND478 | All | Error | GLP compliance flag | GLPFL in TS domain |

---

## 📚 CDISC Core Rules (1,600+ Rules - adjusted for SEND inclusion)

### **1. SDTM IG Rules (~800)**

| Rule Category | Count | Examples |
|--------------|-------|----------|
| **Domain Structure** | 150 | Required variables, domain keys |
| **Timing Variables** | 120 | DTC formats, visit windows |
| **Identifiers** | 80 | USUBJID, --SEQ, --GRPID |
| **Topic Variables** | 150 | --TEST, --TERM, --DECOD |
| **Qualifiers** | 150 | --STAT, --REASND, --POS |
| **Relationships** | 150 | RELREC, SUPP--, parent records |

### **2. ADaM IG Rules (~800)**

| Rule Category | Count | Examples |
|--------------|-------|----------|
| **ADSL Requirements** | 150 | Subject level variables |
| **BDS Structure** | 200 | PARAM, AVAL, AVISIT |
| **OCCDS Structure** | 100 | Occurrence data requirements |
| **Traceability** | 150 | Links to SDTM |
| **Analysis Flags** | 100 | ANLzzFL patterns |
| **Metadata** | 100 | Analysis derivations |

### **3. Controlled Terminology (~400)**

| Rule Category | Count | Examples |
|--------------|-------|----------|
| **Codelist Values** | 200 | Valid terminology per version |
| **Extensibility** | 50 | Which terms can be extended |
| **Synonyms** | 50 | Accepted alternatives |
| **Deprecation** | 50 | Obsolete terms |
| **Updates** | 50 | Version-specific changes |

---

## 🔧 Custom Rule Categories

### **Common Custom Rules**

| Category | Use Case | Example Rules |
|----------|----------|---------------|
| **Sponsor Standards** | Company SOPs | Specific naming conventions, additional QC |
| **Therapeutic Area** | Disease-specific | Oncology RECIST, diabetes HbA1c |
| **Study Design** | Protocol-driven | Adaptive trials, dose escalation |
| **Regional** | Local requirements | Country-specific validations |
| **Safety** | Enhanced monitoring | Additional causality checks |
| **Quality** | Higher standards | Stricter completeness rules |

---

## 📈 Rule Implementation Priority

### **Severity-Based Approach**

| Priority | Severity | Count | Action Required | Timeline Impact |
|----------|----------|--------|-----------------|-----------------|
| **1** | Reject | ~500 | Must fix before submission | Submission blocked |
| **2** | Error | ~1,500 | Should fix to avoid queries | Delays likely |
| **3** | Warning | ~2,000 | Review and justify | Potential queries |
| **4** | Notice | ~800 | Informational only | Best practices |

---

## 🔄 SEND-Clinical Integration Rules

### **Bridging Nonclinical to Clinical**

| Rule Category | Purpose | Example Validations |
|--------------|---------|-------------------|
| **Safety Translation** | Link animal findings to human monitoring | AE terms mapping, dose scaling |
| **PK/PD Correlation** | Connect nonclinical PK to clinical dosing | Exposure multiples, safety margins |
| **Biomarker Continuity** | Track biomarkers from animals to humans | Consistent LBTESTCD usage |
| **Risk Assessment** | Flag concerning nonclinical findings | Target organ identification |

---

## 🎯 Key Takeaways

1. **FDA Rules** focus on clinical integrity and US requirements
2. **PMDA Rules** emphasize Japanese language and regional needs
3. **EMA Rules** prioritize privacy and European standards
4. **CDISC Rules** ensure standard conformance across clinical data
5. **SEND Rules** standardize nonclinical/preclinical data for regulatory submission
6. **Custom Rules** address specific organizational needs

### **SEND-Specific Benefits**
- **IND/CTA Readiness**: Nonclinical package ready for regulatory submission
- **Species Intelligence**: Automated handling of multi-species studies
- **Pathology Excellence**: INHAND terminology compliance built-in
- **Safety Assessment**: Integrated nonclinical-clinical safety evaluation
- **Complete Pipeline**: From first animal dose to human trials in one platform

### **Best Practice Implementation**
- Start with "Reject" severity rules
- Address region-specific requirements (FDA SEND 3.1.1, etc.)
- Implement therapeutic area standards
- Validate pathology terminology early
- Ensure species-specific rules are applied
- Maintain continuous updates for SEND versions

---

*Note: This table represents major rule categories and examples. The complete 4,800+ rules (including 600+ SEND-specific rules) are implemented in the Datakapt platform with monthly updates to ensure compliance with the latest regulatory requirements. SEND validation is seamlessly integrated with clinical validation, providing a complete preclinical-to-clinical data standardization solution.*