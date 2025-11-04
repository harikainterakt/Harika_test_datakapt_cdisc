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
  Globe,
  Flag,
  Scale,
  Users,
  Calendar,
  TrendingUp,
  Building,
  Bookmark,
  Target
} from "lucide-react";

// Regulatory Compliance Rules across FDA, EMA, ICH, and CDISC
const REGULATORY_COMPLIANCE_RULES = [
  {
    id: "FDA001",
    authority: "FDA",
    title: "21 CFR Part 11 - Electronic Records",
    description: "Electronic records and signatures must meet FDA requirements",
    category: "Electronic Records",
    severity: "critical",
    requirement: "Electronic signatures, audit trails, system validation",
    compliance: "compliant",
    guideline: "21 CFR Part 11",
    section: "11.10, 11.50, 11.70"
  },
  {
    id: "FDA002",
    authority: "FDA",
    title: "CDER Data Standards Catalog",
    description: "Clinical data must use FDA-recognized standards",
    category: "Data Standards",
    severity: "error",
    requirement: "CDISC SDTM, ADaM, and controlled terminology",
    compliance: "compliant",
    guideline: "CDER Data Standards Catalog",
    section: "Version 8.0"
  },
  {
    id: "FDA003",
    authority: "FDA",
    title: "SEND Implementation Guide",
    description: "Nonclinical data must follow SEND standards",
    category: "Nonclinical Data",
    severity: "critical",
    requirement: "SEND v3.1+ with FDA-specific requirements",
    compliance: "compliant",
    guideline: "SEND Implementation Guide",
    section: "Version 3.1.1"
  },
  {
    id: "EMA001",
    authority: "EMA",
    title: "Data Integrity - Reflection Paper",
    description: "Data integrity requirements for clinical trials",
    category: "Data Integrity",
    severity: "critical",
    requirement: "ALCOA+ principles and data lifecycle management",
    compliance: "partial",
    guideline: "EMA/INS/GCP/454280/2010",
    section: "Section 4.5"
  },
  {
    id: "EMA002",
    authority: "EMA",
    title: "SPOR Data Management Services",
    description: "Substance, Product, Organisation and Referential data",
    category: "Data Management",
    severity: "error",
    requirement: "SPOR master data and referential integrity",
    compliance: "compliant",
    guideline: "SPOR Implementation Guide",
    section: "Version 2.0"
  },
  {
    id: "ICH001",
    authority: "ICH",
    title: "ICH E6(R2) - Good Clinical Practice",
    description: "Quality management and risk-based monitoring",
    category: "Quality Management",
    severity: "critical",
    requirement: "QMS implementation and risk assessment",
    compliance: "compliant",
    guideline: "ICH E6(R2)",
    section: "Section 5.0"
  },
  {
    id: "ICH002",
    authority: "ICH",
    title: "ICH M8 - Electronic CTD",
    description: "Electronic Common Technical Document structure",
    category: "Submission",
    severity: "error",
    requirement: "eCTD format and structure compliance",
    compliance: "compliant",
    guideline: "ICH M8",
    section: "Implementation Guide"
  },
  {
    id: "CDISC001",
    authority: "CDISC",
    title: "SDTM Implementation Guide",
    description: "Study Data Tabulation Model compliance",
    category: "Data Standards",
    severity: "critical",
    requirement: "SDTM v1.7+ with domain-specific requirements",
    compliance: "compliant",
    guideline: "SDTM IG v3.4",
    section: "All Domains"
  },
  {
    id: "CDISC002",
    authority: "CDISC",
    title: "ADaM Implementation Guide",
    description: "Analysis Data Model standards",
    category: "Analysis Data",
    severity: "error",
    requirement: "ADaM v1.3 with analysis-ready datasets",
    compliance: "compliant",
    guideline: "ADaM IG v1.3",
    section: "Basic Data Structure"
  }
];

const REGULATORY_AUTHORITIES = [
  {
    id: "fda",
    name: "FDA",
    title: "Food and Drug Administration",
    description: "United States regulatory authority",
    rules: REGULATORY_COMPLIANCE_RULES.filter(r => r.authority === "FDA"),
    compliance: 95,
    region: "United States",
    icon: Flag
  },
  {
    id: "ema",
    name: "EMA",
    title: "European Medicines Agency",
    description: "European Union regulatory authority",
    rules: REGULATORY_COMPLIANCE_RULES.filter(r => r.authority === "EMA"),
    compliance: 88,
    region: "European Union",
    icon: Globe
  },
  {
    id: "ich",
    name: "ICH",
    title: "International Council for Harmonisation",
    description: "Global harmonization standards",
    rules: REGULATORY_COMPLIANCE_RULES.filter(r => r.authority === "ICH"),
    compliance: 92,
    region: "Global",
    icon: Users
  },
  {
    id: "cdisc",
    name: "CDISC",
    title: "Clinical Data Interchange Standards Consortium",
    description: "Industry data standards",
    rules: REGULATORY_COMPLIANCE_RULES.filter(r => r.authority === "CDISC"),
    compliance: 90,
    region: "Global",
    icon: Building
  }
];

const COMPLIANCE_CATEGORIES = [
  {
    id: "electronic-records",
    name: "Electronic Records",
    description: "Electronic records and signatures compliance",
    count: 3,
    compliance: 95
  },
  {
    id: "data-standards",
    name: "Data Standards",
    description: "CDISC and regulatory data standards",
    count: 4,
    compliance: 90
  },
  {
    id: "data-integrity",
    name: "Data Integrity",
    description: "Data quality and integrity requirements",
    count: 2,
    compliance: 85
  },
  {
    id: "submission",
    name: "Submission",
    description: "Regulatory submission requirements",
    count: 2,
    compliance: 88
  },
  {
    id: "quality-management",
    name: "Quality Management",
    description: "Quality systems and risk management",
    count: 1,
    compliance: 92
  }
];

export default function RegulatoryCompliancePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAuthority, setFilterAuthority] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [selectedAuthority, setSelectedAuthority] = useState<string | null>(null);

  const filteredRules = REGULATORY_COMPLIANCE_RULES.filter(rule => {
    const matchesSearch = rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAuthority = filterAuthority === "all" || rule.authority === filterAuthority;
    const matchesSeverity = filterSeverity === "all" || rule.severity === filterSeverity;
    return matchesSearch && matchesAuthority && matchesSeverity;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "error": return "bg-orange-500";
      case "warning": return "bg-yellow-500";
      case "info": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  const getComplianceColor = (compliance: number) => {
    if (compliance >= 90) return "bg-green-500";
    if (compliance >= 70) return "bg-yellow-500";
    return "bg-red-500";
  };

  const overallCompliance = Math.round(
    REGULATORY_AUTHORITIES.reduce((sum, auth) => sum + auth.compliance, 0) / REGULATORY_AUTHORITIES.length
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-clinical-text flex items-center">
            <Scale className="h-6 w-6 mr-3 text-clinical-blue" />
            Regulatory Compliance
          </h1>
          <div className="flex space-x-2">
            <Button className="clinical-btn-primary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Compliance Check
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <FileText className="h-4 w-4 mr-2" />
              Compliance Report
            </Button>
          </div>
        </div>
        <p className="text-clinical-slate">
          FDA, EMA, ICH, and CDISC regulatory requirements tracking and compliance monitoring
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Rules (9)</TabsTrigger>
          <TabsTrigger value="authorities">Authorities</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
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
                  {REGULATORY_AUTHORITIES.map(auth => (
                    <div key={auth.id} className="flex justify-between text-sm">
                      <span>{auth.name}</span>
                      <span className="font-medium">{auth.compliance}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-clinical-blue" />
                  Regulatory Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Rules</span>
                    <Badge variant="outline">{REGULATORY_COMPLIANCE_RULES.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliant</span>
                    <Badge className="bg-green-500">
                      {REGULATORY_COMPLIANCE_RULES.filter(r => r.compliance === "compliant").length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Partial</span>
                    <Badge className="bg-yellow-500">
                      {REGULATORY_COMPLIANCE_RULES.filter(r => r.compliance === "partial").length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Non-Compliant</span>
                    <Badge className="bg-red-500">
                      {REGULATORY_COMPLIANCE_RULES.filter(r => r.compliance === "non_compliant").length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-clinical-blue" />
                  Compliance Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">This Month</span>
                    <Badge className="bg-green-500">+5%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Last Quarter</span>
                    <Badge className="bg-green-500">+12%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Critical Issues</span>
                    <Badge className="bg-red-500">0</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Last Review</span>
                    <Badge variant="outline">Today</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Regulatory Authorities Overview */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Regulatory Authorities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {REGULATORY_AUTHORITIES.map(authority => {
                  const Icon = authority.icon;
                  return (
                    <Card key={authority.id} className="border-l-4 border-l-clinical-blue">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Icon className="h-8 w-8 text-clinical-blue" />
                          <Badge className={getComplianceColor(authority.compliance)}>
                            {authority.compliance}%
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-clinical-text mb-1">{authority.title}</h3>
                        <p className="text-sm text-clinical-slate mb-3">{authority.description}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Region</span>
                            <Badge variant="outline">{authority.region}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Rules</span>
                            <Badge variant="outline">{authority.rules.length}</Badge>
                          </div>
                        </div>
                        <Button className="w-full mt-3 clinical-btn-primary" size="sm">
                          View {authority.name} Rules →
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Compliance Categories */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Compliance Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {COMPLIANCE_CATEGORIES.map(category => (
                  <Card key={category.id} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-clinical-text">{category.name}</h3>
                        <Badge className={getComplianceColor(category.compliance)}>
                          {category.compliance}%
                        </Badge>
                      </div>
                      <p className="text-sm text-clinical-slate mb-3">{category.description}</p>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline">{category.count} Rules</Badge>
                        <Button variant="ghost" size="sm">
                          View →
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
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
                      <Label htmlFor="authority">Authority</Label>
                      <Select value={filterAuthority} onValueChange={setFilterAuthority}>
                        <SelectTrigger id="authority" className="w-32">
                          <SelectValue placeholder="Authority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Authorities</SelectItem>
                          <SelectItem value="FDA">FDA</SelectItem>
                          <SelectItem value="EMA">EMA</SelectItem>
                          <SelectItem value="ICH">ICH</SelectItem>
                          <SelectItem value="CDISC">CDISC</SelectItem>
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
                          <SelectItem value="critical">Critical</SelectItem>
                          <SelectItem value="error">Error</SelectItem>
                          <SelectItem value="warning">Warning</SelectItem>
                          <SelectItem value="info">Info</SelectItem>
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
                  Regulatory Compliance Rules ({filteredRules.length} of {REGULATORY_COMPLIANCE_RULES.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {filteredRules.map((rule) => (
                    <AccordionItem key={rule.id} value={rule.id}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between w-full mr-4">
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline">{rule.authority}</Badge>
                            <Badge className={getSeverityColor(rule.severity)}>
                              {rule.severity.toUpperCase()}
                            </Badge>
                            <span className="font-medium">{rule.id}</span>
                            <span className="text-left">{rule.title}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="capitalize">
                              {rule.category}
                            </Badge>
                            <Badge className={rule.compliance === "compliant" ? "bg-green-500" : "bg-yellow-500"}>
                              {rule.compliance}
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
                                  <span>Authority:</span>
                                  <Badge variant="outline">{rule.authority}</Badge>
                                </div>
                                <div className="flex justify-between">
                                  <span>Guideline:</span>
                                  <Badge variant="outline">{rule.guideline}</Badge>
                                </div>
                                <div className="flex justify-between">
                                  <span>Section:</span>
                                  <Badge variant="outline">{rule.section}</Badge>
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
                              <h4 className="font-medium mb-2">Regulatory Reference</h4>
                              <div className="bg-gray-50 p-3 rounded-lg">
                                <div className="text-sm font-medium">{rule.guideline}</div>
                                <div className="text-xs text-clinical-slate">{rule.section}</div>
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-2 pt-4">
                            <Button size="sm" className="clinical-btn-primary">
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Validate Rule
                            </Button>
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View Guideline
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

        <TabsContent value="authorities">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {REGULATORY_AUTHORITIES.map(authority => {
              const Icon = authority.icon;
              return (
                <Card key={authority.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Icon className="h-5 w-5 mr-2 text-clinical-blue" />
                      {authority.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-clinical-slate mb-4">{authority.description}</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Region</span>
                        <Badge variant="outline">{authority.region}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Active Rules</span>
                        <Badge variant="outline">{authority.rules.length}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Compliance Rate</span>
                        <Badge className={getComplianceColor(authority.compliance)}>
                          {authority.compliance}%
                        </Badge>
                      </div>
                    </div>
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Key Guidelines</h4>
                      <div className="space-y-1">
                        {authority.rules.slice(0, 3).map(rule => (
                          <div key={rule.id} className="text-sm text-clinical-slate">
                            • {rule.guideline}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full mt-4 clinical-btn-primary">
                      View {authority.name} Details
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="categories">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {COMPLIANCE_CATEGORIES.map(category => (
              <Card key={category.id}>
                <CardHeader>
                  <CardTitle className="text-lg">{category.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-clinical-slate mb-4">{category.description}</p>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Total Rules</span>
                      <Badge variant="outline">{category.count}</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Compliance Rate</span>
                      <Badge className={getComplianceColor(category.compliance)}>
                        {category.compliance}%
                      </Badge>
                    </div>
                  </div>
                  <Progress value={category.compliance} className="mt-4" />
                  <Button className="w-full mt-4 clinical-btn-primary">
                    View Category Rules
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring">
          <div className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Continuous monitoring ensures ongoing compliance with regulatory requirements. 
                Regular assessments help identify potential issues before they become critical.
              </AlertDescription>
            </Alert>

            <Card>
              <CardHeader>
                <CardTitle>Compliance Monitoring</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="monitoringFreq">Monitoring Frequency</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select monitoring frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="authorities">Authorities to Monitor</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {REGULATORY_AUTHORITIES.map(authority => (
                        <div key={authority.id} className="flex items-center space-x-2">
                          <input type="checkbox" id={authority.id} defaultChecked />
                          <Label htmlFor={authority.id} className="text-sm">{authority.title}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex space-x-2">
                  <Button className="clinical-btn-primary">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Start Monitoring
                  </Button>
                  <Button variant="outline">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Review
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