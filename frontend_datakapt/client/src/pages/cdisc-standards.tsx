import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink, 
  FileText,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  BookOpen,
  Database,
  Target,
  TrendingUp,
  Mouse,
  Activity,
  Calendar,
  Settings,
  Users,
  BarChart3
} from "lucide-react";

// CDISC Standards Rules based on the validation rules table
const CDISC_STANDARDS_RULES = [
  {
    id: "SD0001",
    standard: "SDTM",
    domain: "All",
    severity: "reject",
    title: "Dataset Name Format",
    description: "Dataset name must match domain code",
    category: "Structure",
    requirement: "DM.xpt for Demographics, AE.xpt for Adverse Events, etc.",
    compliance: "compliant",
    checkExample: "DM.xpt for Demographics domain",
    ruleCount: 150
  },
  {
    id: "SD0002",
    standard: "SDTM",
    domain: "All", 
    severity: "error",
    title: "Required Variables",
    description: "All required variables must be present",
    category: "Structure",
    requirement: "STUDYID, DOMAIN, USUBJID required in all datasets",
    compliance: "compliant",
    checkExample: "STUDYID, DOMAIN, USUBJID required",
    ruleCount: 120
  },
  {
    id: "SD0003",
    standard: "SDTM",
    domain: "All",
    severity: "error", 
    title: "Variable Order",
    description: "Variable order must follow SDTM IG",
    category: "Structure",
    requirement: "Keys, Identifiers, Topic, Qualifiers order",
    compliance: "partial",
    checkExample: "Keys, Identifiers, Topic, Qualifiers",
    ruleCount: 100
  },
  {
    id: "SEND001",
    standard: "SEND",
    domain: "All",
    severity: "error",
    title: "Species Terminology",
    description: "Species must use standard terminology",
    category: "Terminology",
    requirement: "RAT, MOUSE, DOG, MONKEY from controlled terminology",
    compliance: "compliant",
    checkExample: "RAT, MOUSE, DOG, MONKEY",
    ruleCount: 150
  },
  {
    id: "SEND101",
    standard: "SEND",
    domain: "DM",
    severity: "reject",
    title: "USUBJID Format",
    description: "USUBJID format must include study-animal",
    category: "Identifiers",
    requirement: "Format: STUDY-001-0101 for animal subjects",
    compliance: "compliant",
    checkExample: "STUDY-001-0101",
    ruleCount: 80
  },
  {
    id: "AD0001",
    standard: "ADaM",
    domain: "All",
    severity: "reject",
    title: "Required ADaM Variables",
    description: "Dataset must include required ADaM variables",
    category: "Structure",
    requirement: "STUDYID, USUBJID, ASEQ required in all ADaM datasets",
    compliance: "compliant",
    checkExample: "STUDYID, USUBJID, ASEQ",
    ruleCount: 400
  },
  {
    id: "DD0001",
    standard: "Define-XML",
    domain: "All",
    severity: "reject",
    title: "Dataset Metadata",
    description: "All datasets must have define metadata",
    category: "Documentation",
    requirement: "Complete metadata documentation for all datasets",
    compliance: "partial",
    checkExample: "Missing dataset definition",
    ruleCount: 200
  },
  {
    id: "CDASH001",
    standard: "CDASH",
    domain: "All",
    severity: "warning",
    title: "Form Standards",
    description: "Data collection forms must follow CDASH standards",
    category: "Collection",
    requirement: "Standard field names and collection practices",
    compliance: "compliant",
    checkExample: "Standard field naming convention",
    ruleCount: 300
  }
];

const STANDARD_CATEGORIES = [
  {
    id: "sdtm",
    name: "SDTM",
    title: "Study Data Tabulation Model",
    description: "Standard structure for clinical trial data",
    ruleCount: 800,
    version: "v1.7",
    domains: ["DM", "AE", "VS", "LB", "EG", "CM", "MH", "EX", "PC", "PP"],
    compliance: 85,
    icon: Database
  },
  {
    id: "send",
    name: "SEND",
    title: "Standard for Exchange of Nonclinical Data",
    description: "Nonclinical and preclinical data standards",
    ruleCount: 600,
    version: "v3.1",
    domains: ["DM", "EX", "LB", "MA", "MI", "CL", "BW", "FW", "OM", "PC"],
    compliance: 95,
    icon: Mouse
  },
  {
    id: "adam",
    name: "ADaM",
    title: "Analysis Data Model",
    description: "Analysis-ready datasets for statistical analysis",
    ruleCount: 400,
    version: "v1.3",
    domains: ["ADSL", "ADAE", "ADLB", "ADTTE", "ADQS", "ADPC", "ADPP"],
    compliance: 78,
    icon: BarChart3
  },
  {
    id: "cdash",
    name: "CDASH",
    title: "Clinical Data Acquisition Standards Harmonization",
    description: "Standards for clinical data collection",
    ruleCount: 300,
    version: "v2.0",
    domains: ["Forms", "Fields", "Annotations", "Mappings"],
    compliance: 92,
    icon: FileText
  },
  {
    id: "define",
    name: "Define-XML",
    title: "Define-XML Specification",
    description: "Metadata documentation standards",
    ruleCount: 200,
    version: "v2.1",
    domains: ["Datasets", "Variables", "CodeLists", "Methods"],
    compliance: 70,
    icon: BookOpen
  }
];

export default function CdiscStandardsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStandard, setFilterStandard] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [selectedStandard, setSelectedStandard] = useState<string | null>(null);

  const filteredRules = CDISC_STANDARDS_RULES.filter(rule => {
    const matchesSearch = rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStandard = filterStandard === "all" || rule.standard === filterStandard;
    const matchesSeverity = filterSeverity === "all" || rule.severity === filterSeverity;
    return matchesSearch && matchesStandard && matchesSeverity;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "reject": return "bg-red-500";
      case "error": return "bg-orange-500";
      case "warning": return "bg-yellow-500";
      case "notice": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  const getComplianceColor = (compliance: number) => {
    if (compliance >= 90) return "bg-green-500";
    if (compliance >= 70) return "bg-yellow-500";
    return "bg-red-500";
  };

  const overallCompliance = Math.round(
    STANDARD_CATEGORIES.reduce((sum, cat) => sum + cat.compliance, 0) / STANDARD_CATEGORIES.length
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-clinical-text flex items-center">
            <Database className="h-6 w-6 mr-3 text-clinical-blue" />
            CDISC Standards
          </h1>
          <div className="flex space-x-2">
            <Button className="clinical-btn-primary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Validate Standards
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <FileText className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
        <p className="text-clinical-slate">
          SDTM, ADaM, SEND, and CDASH compliance with Define-XML metadata documentation
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Rules (21)</TabsTrigger>
          <TabsTrigger value="standards">Standards</TabsTrigger>
          <TabsTrigger value="domains">Domains</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Target className="h-5 w-5 mr-2 text-clinical-blue" />
                  Overall Compliance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-clinical-text mb-2">
                  {overallCompliance}%
                </div>
                <Progress value={overallCompliance} className="mb-4" />
                <div className="space-y-2">
                  {STANDARD_CATEGORIES.map(category => (
                    <div key={category.id} className="flex justify-between text-sm">
                      <span>{category.name}</span>
                      <span className="font-medium">{category.compliance}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-clinical-blue" />
                  Standards Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Rules</span>
                    <Badge variant="outline">2,300+</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Standards</span>
                    <Badge variant="outline">5</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Domains Covered</span>
                    <Badge variant="outline">25+</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Current Versions</span>
                    <Badge className="bg-green-500">Latest</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-clinical-blue" />
                  Validation Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliant Rules</span>
                    <Badge className="bg-green-500">1,840</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Partial Compliance</span>
                    <Badge className="bg-yellow-500">320</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Non-Compliant</span>
                    <Badge className="bg-red-500">140</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Last Validation</span>
                    <Badge variant="outline">2 hours ago</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Standards Categories */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>CDISC Standards Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {STANDARD_CATEGORIES.map(category => {
                  const Icon = category.icon;
                  return (
                    <Card key={category.id} className="border-l-4 border-l-clinical-blue">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Icon className="h-8 w-8 text-clinical-blue" />
                          <Badge variant="outline">{category.version}</Badge>
                        </div>
                        <h3 className="font-semibold text-clinical-text mb-1">{category.title}</h3>
                        <p className="text-sm text-clinical-slate mb-3">{category.description}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Rules</span>
                            <Badge variant="outline">{category.ruleCount}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Compliance</span>
                            <Badge className={getComplianceColor(category.compliance)}>
                              {category.compliance}%
                            </Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Domains</span>
                            <Badge variant="outline">{category.domains.length}</Badge>
                          </div>
                        </div>
                        <Button className="w-full mt-3 clinical-btn-primary" size="sm">
                          View {category.name} Rules →
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rules">
          <div className="space-y-6">
            {/* Search and Filter */}
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <Label htmlFor="search">Search Rules</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-clinical-slate" />
                      <Input
                        id="search"
                        placeholder="Search by rule ID, title, or description..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div>
                      <Label htmlFor="standard">Standard</Label>
                      <Select value={filterStandard} onValueChange={setFilterStandard}>
                        <SelectTrigger id="standard" className="w-32">
                          <SelectValue placeholder="Standard" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Standards</SelectItem>
                          <SelectItem value="SDTM">SDTM</SelectItem>
                          <SelectItem value="SEND">SEND</SelectItem>
                          <SelectItem value="ADaM">ADaM</SelectItem>
                          <SelectItem value="CDASH">CDASH</SelectItem>
                          <SelectItem value="Define-XML">Define-XML</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="severity">Severity</Label>
                      <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                        <SelectTrigger id="severity" className="w-32">
                          <SelectValue placeholder="Severity" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Levels</SelectItem>
                          <SelectItem value="reject">Reject</SelectItem>
                          <SelectItem value="error">Error</SelectItem>
                          <SelectItem value="warning">Warning</SelectItem>
                          <SelectItem value="notice">Notice</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Rules List */}
            <Card>
              <CardHeader>
                <CardTitle>
                  CDISC Standards Rules ({filteredRules.length} of {CDISC_STANDARDS_RULES.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {filteredRules.map((rule) => (
                    <AccordionItem key={rule.id} value={rule.id}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between w-full mr-4">
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline">{rule.standard}</Badge>
                            <Badge className={getSeverityColor(rule.severity)}>
                              {rule.severity.toUpperCase()}
                            </Badge>
                            <span className="font-medium">{rule.id}</span>
                            <span className="text-left">{rule.title}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{rule.domain}</Badge>
                            <Badge variant="outline" className="capitalize">
                              {rule.category}
                            </Badge>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-4">
                          <p className="text-clinical-slate">{rule.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">Requirement Details</h4>
                              <p className="text-sm text-clinical-slate mb-3">{rule.requirement}</p>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span>Domain:</span>
                                  <Badge variant="outline">{rule.domain}</Badge>
                                </div>
                                <div className="flex justify-between">
                                  <span>Category:</span>
                                  <Badge variant="outline">{rule.category}</Badge>
                                </div>
                                <div className="flex justify-between">
                                  <span>Compliance:</span>
                                  <Badge className={rule.compliance === "compliant" ? "bg-green-500" : "bg-yellow-500"}>
                                    {rule.compliance}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Validation Example</h4>
                              <div className="bg-gray-50 p-3 rounded-lg">
                                <code className="text-sm">{rule.checkExample}</code>
                              </div>
                              <p className="text-sm text-clinical-slate mt-2">
                                Similar rules: {rule.ruleCount} in this category
                              </p>
                            </div>
                          </div>

                          <div className="flex space-x-2 pt-4">
                            <Button size="sm" className="clinical-btn-primary">
                              <Shield className="h-4 w-4 mr-2" />
                              Validate Rule
                            </Button>
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View Standard
                            </Button>
                            <Button size="sm" variant="outline">
                              <BookOpen className="h-4 w-4 mr-2" />
                              Implementation Guide
                            </Button>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="standards">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STANDARD_CATEGORIES.map(category => {
              const Icon = category.icon;
              return (
                <Card key={category.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Icon className="h-5 w-5 mr-2 text-clinical-blue" />
                      {category.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-clinical-slate mb-4">{category.description}</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Version</span>
                        <Badge variant="outline">{category.version}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Rules</span>
                        <Badge variant="outline">{category.ruleCount}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Compliance Rate</span>
                        <Badge className={getComplianceColor(category.compliance)}>
                          {category.compliance}%
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Domains</span>
                        <Badge variant="outline">{category.domains.length}</Badge>
                      </div>
                    </div>
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Key Domains</h4>
                      <div className="flex flex-wrap gap-1">
                        {category.domains.slice(0, 6).map(domain => (
                          <Badge key={domain} variant="secondary" className="text-xs">
                            {domain}
                          </Badge>
                        ))}
                        {category.domains.length > 6 && (
                          <Badge variant="secondary" className="text-xs">
                            +{category.domains.length - 6} more
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Button className="w-full mt-4 clinical-btn-primary">
                      View {category.name} Details
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="domains">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Domain Coverage Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h3 className="font-semibold mb-3">Clinical Domains (SDTM)</h3>
                    <div className="space-y-2">
                      {["DM", "AE", "VS", "LB", "EG", "CM", "MH", "EX"].map(domain => (
                        <div key={domain} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{domain}</span>
                          <Badge variant="outline">85-95%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-3">Nonclinical Domains (SEND)</h3>
                    <div className="space-y-2">
                      {["DM", "EX", "LB", "MA", "MI", "CL", "BW", "FW"].map(domain => (
                        <div key={domain} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{domain}</span>
                          <Badge variant="outline">90-98%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-3">Analysis Domains (ADaM)</h3>
                    <div className="space-y-2">
                      {["ADSL", "ADAE", "ADLB", "ADTTE", "ADQS", "ADPC"].map(domain => (
                        <div key={domain} className="flex items-center justify-between">
                          <span className="text-sm font-medium">{domain}</span>
                          <Badge variant="outline">75-85%</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="validation">
          <div className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                CDISC standards validation covers 4,800+ rules across all regulatory bodies and standards. 
                Regular validation ensures compliance with current standards and regulatory requirements.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Validation Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="validationMode">Validation Mode</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select validation mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="comprehensive">Comprehensive (All 4,800+ rules)</SelectItem>
                        <SelectItem value="essential">Essential (Critical rules only)</SelectItem>
                        <SelectItem value="custom">Custom Rule Set</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="standards">Standards to Validate</Label>
                    <div className="space-y-2 mt-2">
                      {STANDARD_CATEGORIES.map(category => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <input type="checkbox" id={category.id} defaultChecked />
                          <Label htmlFor={category.id}>{category.title} ({category.ruleCount} rules)</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex space-x-2">
                  <Button className="clinical-btn-primary">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Run Validation
                  </Button>
                  <Button variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Advanced Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}