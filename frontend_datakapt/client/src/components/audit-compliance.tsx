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
  CDISC_AUDIT_RULES, 
  COMPLIANCE_CATEGORIES, 
  getAuditRulesByCategory,
  getAuditRulesByDomain,
  getCriticalAuditRules,
  getAutoFixableRules,
  type AuditRule,
  type AuditResult,
  type ComplianceSummary
} from "@/lib/audit-rules";
import { demoAuditResults, demoComplianceSummary } from "@/lib/demo-data";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Play, 
  Download, 
  FileText,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  BookOpen,
  ExternalLink,
  Settings,
  Zap
} from "lucide-react";

interface AuditComplianceProps {
  projectId: string;
}

export default function AuditCompliance({ projectId }: AuditComplianceProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [runningAudit, setRunningAudit] = useState(false);
  const [auditProgress, setAuditProgress] = useState(0);

  // Using demo data for realistic audit and compliance information
  const complianceSummary: ComplianceSummary = demoComplianceSummary;
  const mockAuditResults: AuditResult[] = demoAuditResults;

  const filteredRules = CDISC_AUDIT_RULES.filter(rule => {
    const matchesSearch = rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || rule.category === filterCategory;
    const matchesSeverity = filterSeverity === "all" || rule.severity === filterSeverity;
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const runAuditCheck = async () => {
    setRunningAudit(true);
    setAuditProgress(0);
    
    // Simulate audit progress
    const interval = setInterval(() => {
      setAuditProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setRunningAudit(false);
          return 100;
        }
        return prev + 10;
      });
    }, 500);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-500";
      case "major": return "bg-orange-500";
      case "minor": return "bg-yellow-500";
      case "warning": return "bg-blue-500";
      case "info": return "bg-gray-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass": return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "fail": return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "warning": return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "info": return <AlertCircle className="h-4 w-4 text-blue-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-clinical-text">Audit & Compliance</h1>
          <div className="flex space-x-2">
            <Button onClick={runAuditCheck} disabled={runningAudit} className="clinical-btn-primary">
              {runningAudit ? <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}
              {runningAudit ? "Running..." : "Run Full Audit"}
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
        <p className="text-clinical-slate">
          Comprehensive audit and compliance checking for CDISC standards, regulatory requirements, and data integrity
        </p>
      </div>

      {runningAudit && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Audit Progress</span>
              <span className="text-sm text-clinical-slate">{auditProgress}%</span>
            </div>
            <Progress value={auditProgress} className="mb-2" />
            <p className="text-sm text-clinical-slate">
              Checking {CDISC_AUDIT_RULES.length} compliance rules across all domains...
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rules">Audit Rules</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Compliance Score */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-clinical-blue" />
                  Compliance Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-clinical-text mb-2">
                  {complianceSummary.complianceScore}%
                </div>
                <Progress value={complianceSummary.complianceScore} className="mb-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Passed Rules</span>
                    <span className="font-medium">{complianceSummary.passedRules}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Failed Rules</span>
                    <span className="font-medium text-red-600">{complianceSummary.failedRules}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Warnings</span>
                    <span className="font-medium text-yellow-600">{complianceSummary.warningRules}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Issue Summary */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-clinical-blue" />
                  Issue Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                      <span className="text-sm">Critical Issues</span>
                    </div>
                    <Badge variant="destructive">{complianceSummary.criticalIssues}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                      <span className="text-sm">Major Issues</span>
                    </div>
                    <Badge variant="secondary">{complianceSummary.majorIssues}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                      <span className="text-sm">Minor Issues</span>
                    </div>
                    <Badge variant="outline">{complianceSummary.minorIssues}</Badge>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium">Estimated Fix Time</p>
                  <p className="text-sm text-clinical-slate">{complianceSummary.estimatedFixTime}</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Zap className="h-5 w-5 mr-2 text-clinical-blue" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button className="w-full justify-start" variant="outline">
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Auto-Fix Available Issues
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Compliance Report
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Regulatory Guidelines
                  </Button>
                  <Button className="w-full justify-start" variant="outline">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Access Training Materials
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Compliance Categories */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Compliance Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {COMPLIANCE_CATEGORIES.map(category => (
                  <Card key={category.id} className="border-l-4 border-l-clinical-blue">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-clinical-text mb-2">{category.name}</h3>
                      <p className="text-sm text-clinical-slate mb-3">{category.description}</p>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline">{category.rules.length} Rules</Badge>
                        <Button variant="ghost" size="sm">
                          View Rules →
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
                      <Label htmlFor="category">Category</Label>
                      <Select value={filterCategory} onValueChange={setFilterCategory}>
                        <SelectTrigger id="category" className="w-40">
                          <SelectValue placeholder="Category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Categories</SelectItem>
                          <SelectItem value="SDTM">SDTM</SelectItem>
                          <SelectItem value="SEND">SEND</SelectItem>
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
                          <SelectItem value="major">Major</SelectItem>
                          <SelectItem value="minor">Minor</SelectItem>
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
                  Audit Rules ({filteredRules.length} of {CDISC_AUDIT_RULES.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {filteredRules.map((rule) => (
                    <AccordionItem key={rule.id} value={rule.id}>
                      <AccordionTrigger>
                        <div className="flex items-center justify-between w-full mr-4">
                          <div className="flex items-center space-x-3">
                            <Badge className={getSeverityColor(rule.severity)}>
                              {rule.severity.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{rule.category}</Badge>
                            <span className="font-medium">{rule.id}</span>
                            <span className="text-left">{rule.title}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            {rule.autoFixAvailable && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                Auto-Fix
                              </Badge>
                            )}
                            <Badge variant="outline" className="capitalize">
                              {rule.businessImpact} Impact
                            </Badge>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-4 pt-4">
                          <p className="text-clinical-slate">{rule.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <h4 className="font-medium mb-2">Rule Details</h4>
                              <div className="space-y-2 text-sm">
                                {rule.domain && (
                                  <div className="flex justify-between">
                                    <span>Domain:</span>
                                    <Badge variant="outline">{rule.domain}</Badge>
                                  </div>
                                )}
                                {rule.variable && (
                                  <div className="flex justify-between">
                                    <span>Variable:</span>
                                    <code className="bg-gray-100 px-2 py-1 rounded">{rule.variable}</code>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <span>Technical Complexity:</span>
                                  <Badge variant="outline" className="capitalize">{rule.technicalComplexity}</Badge>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h4 className="font-medium mb-2">Regulatory Reference</h4>
                              <div className="space-y-2 text-sm">
                                {rule.regulatoryReference && (
                                  <p className="text-clinical-slate">{rule.regulatoryReference}</p>
                                )}
                                {rule.implementationGuide && (
                                  <p className="text-clinical-slate italic">{rule.implementationGuide}</p>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex space-x-2 pt-4">
                            <Button size="sm" className="clinical-btn-primary">
                              <Play className="h-4 w-4 mr-2" />
                              Test Rule
                            </Button>
                            {rule.autoFixAvailable && (
                              <Button size="sm" variant="outline">
                                <Settings className="h-4 w-4 mr-2" />
                                Configure Auto-Fix
                              </Button>
                            )}
                            <Button size="sm" variant="outline">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              View Documentation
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

        <TabsContent value="results">
          <div className="space-y-6">
            {/* Recent Results */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Audit Results</CardTitle>
                <p className="text-sm text-clinical-slate">
                  Last run: {new Date(complianceSummary.lastRunTime).toLocaleString()}
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockAuditResults.map((result, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(result.status)}
                          <Badge variant="outline">{result.ruleId}</Badge>
                          <Badge className={getSeverityColor(CDISC_AUDIT_RULES.find(r => r.id === result.ruleId)?.severity || "info")}>
                            {CDISC_AUDIT_RULES.find(r => r.id === result.ruleId)?.severity?.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{result.affectedRecords} Records</Badge>
                          <Badge variant="outline" className="capitalize">{result.businessImpact} Impact</Badge>
                        </div>
                      </div>
                      
                      <p className="text-clinical-text mb-2">{result.message}</p>
                      
                      {result.recommendedAction && (
                        <div className="bg-blue-50 p-3 rounded-lg mb-3">
                          <p className="text-sm font-medium">Recommended Action:</p>
                          <p className="text-sm text-clinical-slate">{result.recommendedAction}</p>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center">
                        <p className="text-sm text-clinical-slate">
                          {new Date(result.timestamp).toLocaleString()}
                        </p>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            View Details
                          </Button>
                          {CDISC_AUDIT_RULES.find(r => r.id === result.ruleId)?.autoFixAvailable && (
                            <Button size="sm" className="clinical-btn-primary">
                              Auto-Fix
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="compliance">
          <div className="space-y-6">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This compliance dashboard provides comprehensive regulatory and standards compliance checking 
                for CDISC submissions to FDA, EMA, and other regulatory bodies.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Regulatory Compliance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>FDA 21 CFR Part 11</span>
                      <Badge className="bg-green-500">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>EMA Data Standards</span>
                      <Badge className="bg-yellow-500">Partial</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>ICH E6 GCP</span>
                      <Badge className="bg-green-500">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>ICH M11 eCTD</span>
                      <Badge className="bg-yellow-500">Review Required</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>CDISC Standards</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span>SDTM v1.7</span>
                      <Badge className="bg-green-500">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>SEND v3.1</span>
                      <Badge className="bg-green-500">Compliant</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>ADaM v1.3</span>
                      <Badge className="bg-yellow-500">In Progress</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>CDASH v2.0</span>
                      <Badge className="bg-green-500">Compliant</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Audit Configuration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="autoRun">Automatic Audit Schedule</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select schedule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="manual">Manual Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="notifications">Notification Settings</Label>
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="criticalAlerts" />
                        <Label htmlFor="criticalAlerts">Critical Issue Alerts</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="weeklyReports" />
                        <Label htmlFor="weeklyReports">Weekly Compliance Reports</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <input type="checkbox" id="autoFixNotifications" />
                        <Label htmlFor="autoFixNotifications">Auto-Fix Notifications</Label>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}