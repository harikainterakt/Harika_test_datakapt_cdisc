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
  Lock,
  Eye,
  Calendar,
  Database,
  Activity,
  UserCheck,
  Clock,
  TrendingUp,
  Settings,
  CheckSquare
} from "lucide-react";

// Data Integrity Rules based on ALCOA+ principles
const DATA_INTEGRITY_RULES = [
  {
    id: "DI001",
    principle: "Attributable",
    title: "Data Attribution",
    description: "All data must be attributable to the person who generated it",
    category: "Attribution",
    severity: "critical",
    requirement: "Electronic signatures, user IDs, and timestamps required",
    compliance: "compliant",
    checkExample: "User ID: JSMITH, Timestamp: 2024-02-15T14:30:00Z",
    alcoa: "A"
  },
  {
    id: "DI002",
    principle: "Legible",
    title: "Data Legibility",
    description: "Data must be readable and comprehensible throughout its lifecycle",
    category: "Legibility",
    severity: "error",
    requirement: "Clear, readable formats with proper encoding",
    compliance: "compliant",
    checkExample: "UTF-8 encoding, proper font sizes, clear formatting",
    alcoa: "L"
  },
  {
    id: "DI003",
    principle: "Contemporaneous",
    title: "Contemporaneous Recording",
    description: "Data must be recorded at the time of observation",
    category: "Timing",
    severity: "critical",
    requirement: "Real-time data capture with accurate timestamps",
    compliance: "partial",
    checkExample: "Event time matches recording time within acceptable window",
    alcoa: "C"
  },
  {
    id: "DI004",
    principle: "Original",
    title: "Original Data",
    description: "Data must be original or certified true copies",
    category: "Originality",
    severity: "critical",
    requirement: "Maintain original data or certified copies with audit trail",
    compliance: "compliant",
    checkExample: "Original source documents preserved, copies certified",
    alcoa: "O"
  },
  {
    id: "DI005",
    principle: "Accurate",
    title: "Data Accuracy",
    description: "Data must be accurate and free from errors",
    category: "Accuracy",
    severity: "critical",
    requirement: "Validation rules, range checks, and verification procedures",
    compliance: "compliant",
    checkExample: "Range validation: Age 18-85, Weight 40-200kg",
    alcoa: "A"
  },
  {
    id: "DI006",
    principle: "Complete",
    title: "Data Completeness",
    description: "Data must be complete and contain all required information",
    category: "Completeness",
    severity: "error",
    requirement: "All required fields populated, missing data explained",
    compliance: "partial",
    checkExample: "Required fields: STUDYID, USUBJID, VISIT not null",
    alcoa: "C+"
  },
  {
    id: "DI007",
    principle: "Consistent",
    title: "Data Consistency",
    description: "Data must be consistent across all systems and timepoints",
    category: "Consistency",
    severity: "warning",
    requirement: "Consistent formats, units, and terminology",
    compliance: "compliant",
    checkExample: "Units consistent: mg/dL throughout study",
    alcoa: "C+"
  },
  {
    id: "DI008",
    principle: "Enduring",
    title: "Data Durability",
    description: "Data must be durable and preserved for required retention period",
    category: "Durability",
    severity: "critical",
    requirement: "Secure storage with backup and recovery procedures",
    compliance: "compliant",
    checkExample: "25-year retention with secure backup systems",
    alcoa: "E"
  },
  {
    id: "DI009",
    principle: "Available",
    title: "Data Availability",
    description: "Data must be available when needed for review and inspection",
    category: "Availability",
    severity: "error",
    requirement: "Accessible systems with appropriate user permissions",
    compliance: "compliant",
    checkExample: "24/7 availability with role-based access control",
    alcoa: "A+"
  }
];

const INTEGRITY_CATEGORIES = [
  {
    id: "attribution",
    name: "Attribution",
    title: "Data Attribution",
    description: "Ensuring all data can be traced to its creator",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Attribution"),
    compliance: 95,
    icon: UserCheck
  },
  {
    id: "legibility",
    name: "Legibility", 
    title: "Data Legibility",
    description: "Maintaining readable and comprehensible data",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Legibility"),
    compliance: 98,
    icon: Eye
  },
  {
    id: "timing",
    name: "Timing",
    title: "Contemporaneous Recording",
    description: "Recording data at the time of observation",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Timing"),
    compliance: 78,
    icon: Clock
  },
  {
    id: "originality",
    name: "Originality",
    title: "Original Data",
    description: "Preserving original data and certified copies",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Originality"),
    compliance: 92,
    icon: FileText
  },
  {
    id: "accuracy",
    name: "Accuracy",
    title: "Data Accuracy",
    description: "Ensuring data accuracy and error-free records",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Accuracy"),
    compliance: 88,
    icon: CheckSquare
  },
  {
    id: "completeness",
    name: "Completeness",
    title: "Data Completeness",
    description: "Ensuring all required information is captured",
    rules: DATA_INTEGRITY_RULES.filter(r => r.category === "Completeness"),
    compliance: 85,
    icon: Database
  }
];

export default function DataIntegrityPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPrinciple, setFilterPrinciple] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredRules = DATA_INTEGRITY_RULES.filter(rule => {
    const matchesSearch = rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrinciple = filterPrinciple === "all" || rule.principle === filterPrinciple;
    const matchesSeverity = filterSeverity === "all" || rule.severity === filterSeverity;
    return matchesSearch && matchesPrinciple && matchesSeverity;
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
    INTEGRITY_CATEGORIES.reduce((sum, cat) => sum + cat.compliance, 0) / INTEGRITY_CATEGORIES.length
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-clinical-text flex items-center">
            <Lock className="h-6 w-6 mr-3 text-clinical-blue" />
            Data Integrity
          </h1>
          <div className="flex space-x-2">
            <Button className="clinical-btn-primary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Check Integrity
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>
        <p className="text-clinical-slate">
          Data quality, completeness, and consistency checks following ALCOA+ principles
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Rules (3)</TabsTrigger>
          <TabsTrigger value="alcoa">ALCOA+ Principles</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-clinical-blue" />
                  Integrity Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-clinical-text mb-2">
                  {overallCompliance}%
                </div>
                <Progress value={overallCompliance} className="mb-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Compliant</span>
                    <span className="font-medium text-green-600">
                      {DATA_INTEGRITY_RULES.filter(r => r.compliance === "compliant").length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Partial</span>
                    <span className="font-medium text-yellow-600">
                      {DATA_INTEGRITY_RULES.filter(r => r.compliance === "partial").length}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Non-Compliant</span>
                    <span className="font-medium text-red-600">
                      {DATA_INTEGRITY_RULES.filter(r => r.compliance === "non_compliant").length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-clinical-blue" />
                  ALCOA+ Principles
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Attributable</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Legible</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Contemporaneous</span>
                    <Badge className="bg-yellow-500">Partial</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Original</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Accurate</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Complete</span>
                    <Badge className="bg-yellow-500">Partial</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Consistent</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Enduring</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Available</span>
                    <Badge className="bg-green-500">✓</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-clinical-blue" />
                  Integrity Checks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Checks</span>
                    <Badge variant="outline">{DATA_INTEGRITY_RULES.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Automated</span>
                    <Badge variant="outline">7</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Manual Review</span>
                    <Badge variant="outline">2</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Last Check</span>
                    <Badge variant="outline">1 hour ago</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Integrity Categories */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Data Integrity Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {INTEGRITY_CATEGORIES.map(category => {
                  const Icon = category.icon;
                  return (
                    <Card key={category.id} className="border-l-4 border-l-clinical-blue">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <Icon className="h-8 w-8 text-clinical-blue" />
                          <Badge className={getComplianceColor(category.compliance)}>
                            {category.compliance}%
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-clinical-text mb-1">{category.title}</h3>
                        <p className="text-sm text-clinical-slate mb-3">{category.description}</p>
                        <div className="flex justify-between items-center">
                          <Badge variant="outline">{category.rules.length} Rules</Badge>
                          <Button variant="ghost" size="sm">
                            View Rules →
                          </Button>
                        </div>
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
                      <Label htmlFor="principle">ALCOA+ Principle</Label>
                      <Select value={filterPrinciple} onValueChange={setFilterPrinciple}>
                        <SelectTrigger id="principle" className="w-40">
                          <SelectValue placeholder="Principle" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Principles</SelectItem>
                          <SelectItem value="Attributable">Attributable</SelectItem>
                          <SelectItem value="Legible">Legible</SelectItem>
                          <SelectItem value="Contemporaneous">Contemporaneous</SelectItem>
                          <SelectItem value="Original">Original</SelectItem>
                          <SelectItem value="Accurate">Accurate</SelectItem>
                          <SelectItem value="Complete">Complete</SelectItem>
                          <SelectItem value="Consistent">Consistent</SelectItem>
                          <SelectItem value="Enduring">Enduring</SelectItem>
                          <SelectItem value="Available">Available</SelectItem>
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
                  Data Integrity Rules ({filteredRules.length} of {DATA_INTEGRITY_RULES.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {filteredRules.map((rule) => (
                    <AccordionItem key={rule.id} value={rule.id}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between w-full mr-4">
                          <div className="flex items-center space-x-3">
                            <Badge variant="outline">ALCOA+{rule.alcoa}</Badge>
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
                                  <span>ALCOA+ Principle:</span>
                                  <Badge variant="outline">{rule.principle}</Badge>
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
                            </div>
                          </div>

                          <div className="flex space-x-2 pt-4">
                            <Button size="sm" className="clinical-btn-primary">
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Validate Rule
                            </Button>
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View Guidelines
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

        <TabsContent value="alcoa">
          <div className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                ALCOA+ principles are fundamental to data integrity in regulated clinical trials. 
                These principles ensure data quality throughout the complete data lifecycle.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>ALCOA Principles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-l-4 border-l-clinical-blue pl-4">
                      <h4 className="font-semibold">Attributable</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be attributable to the person who generated it
                      </p>
                    </div>
                    <div className="border-l-4 border-l-clinical-blue pl-4">
                      <h4 className="font-semibold">Legible</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be readable and comprehensible
                      </p>
                    </div>
                    <div className="border-l-4 border-l-clinical-blue pl-4">
                      <h4 className="font-semibold">Contemporaneous</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be recorded at the time of observation
                      </p>
                    </div>
                    <div className="border-l-4 border-l-clinical-blue pl-4">
                      <h4 className="font-semibold">Original</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be original or certified true copies
                      </p>
                    </div>
                    <div className="border-l-4 border-l-clinical-blue pl-4">
                      <h4 className="font-semibold">Accurate</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be accurate and free from errors
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Extended Principles (+)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <h4 className="font-semibold">Complete</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be complete and contain all required information
                      </p>
                    </div>
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <h4 className="font-semibold">Consistent</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be consistent across all systems and timepoints
                      </p>
                    </div>
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <h4 className="font-semibold">Enduring</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be durable and preserved for the required retention period
                      </p>
                    </div>
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <h4 className="font-semibold">Available</h4>
                      <p className="text-sm text-clinical-slate">
                        Data must be available when needed for review and inspection
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="validation">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Integrity Validation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="validationType">Validation Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select validation type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full">Full ALCOA+ Validation</SelectItem>
                        <SelectItem value="essential">Essential Checks Only</SelectItem>
                        <SelectItem value="custom">Custom Validation Set</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="principles">ALCOA+ Principles to Check</Label>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {["Attributable", "Legible", "Contemporaneous", "Original", "Accurate", "Complete", "Consistent", "Enduring", "Available"].map(principle => (
                        <div key={principle} className="flex items-center space-x-2">
                          <input type="checkbox" id={principle} defaultChecked />
                          <Label htmlFor={principle} className="text-sm">{principle}</Label>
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
                    Configure Checks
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