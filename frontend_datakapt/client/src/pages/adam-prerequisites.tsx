import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Database, 
  FileText, 
  Shield, 
  Settings,
  Eye,
  RefreshCw,
  ArrowRight,
  TrendingUp
} from "lucide-react";

interface PrerequisiteCheck {
  id: string;
  category: string;
  name: string;
  description: string;
  status: "pass" | "fail" | "warning" | "pending";
  details: string;
  required: boolean;
  checkTime: string;
  recommendations?: string[];
}

interface PrerequisitesSummary {
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  warningChecks: number;
  overallStatus: "ready" | "partial" | "not_ready";
  completionPercentage: number;
  lastChecked: string;
}

export default function AdamPrerequisites() {
  const projectId = "550e8400-e29b-41d4-a716-446655440000";
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Mock data for demonstration - in real implementation, this would come from API
  const mockPrerequisites: PrerequisiteCheck[] = [
    // CDASH Forms Foundation
    {
      id: "cdash-forms",
      category: "CDASH Forms",
      name: "CDASH Forms Completion",
      description: "All CDASH data collection forms must be completed",
      status: "fail",
      details: "You have 0 of 0 forms completed. CDASH forms must be completed before SDTM mapping can begin.",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: [
        "Complete CDASH form generation from protocol analysis",
        "Review and validate all data collection forms",
        "Ensure all required variables are captured in forms"
      ]
    },
    // SDTM Data Foundation
    {
      id: "sdtm-mapping",
      category: "SDTM Data",
      name: "SDTM Mapping Completion",
      description: "SDTM domains must be mapped from CDASH forms",
      status: "fail",
      details: "SDTM mapping cannot begin until CDASH forms are completed",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: [
        "Complete CDASH forms first",
        "Map CDASH variables to SDTM domains",
        "Validate SDTM domain structures"
      ]
    },
    {
      id: "sdtm-dm",
      category: "SDTM Data",
      name: "Demographics Domain (DM)",
      description: "Subject demographics and baseline characteristics",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    {
      id: "sdtm-ds",
      category: "SDTM Data",
      name: "Disposition Domain (DS)",
      description: "Subject disposition and study completion status",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    {
      id: "sdtm-ex",
      category: "SDTM Data",
      name: "Exposure Domain (EX)",
      description: "Treatment exposure and dosing information",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    {
      id: "sdtm-ae",
      category: "SDTM Data",
      name: "Adverse Events Domain (AE)",
      description: "Adverse event data for safety analysis",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    {
      id: "sdtm-vs",
      category: "SDTM Data",
      name: "Vital Signs Domain (VS)",
      description: "Vital signs measurements",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    {
      id: "sdtm-lb",
      category: "SDTM Data",
      name: "Laboratory Domain (LB)",
      description: "Laboratory test results",
      status: "pending",
      details: "Pending SDTM mapping completion",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete SDTM mapping process first"]
    },
    // Protocol and SAP
    {
      id: "protocol-endpoints",
      category: "Protocol & SAP",
      name: "Primary Endpoints",
      description: "Primary efficacy endpoints defined",
      status: "pass",
      details: "Primary endpoint: Change from baseline in HbA1c at Week 12",
      required: true,
      checkTime: "2024-01-15T10:30:00Z"
    },
    {
      id: "protocol-populations",
      category: "Protocol & SAP",
      name: "Analysis Populations",
      description: "Analysis populations clearly defined",
      status: "pass",
      details: "ITT, PP, and Safety populations defined",
      required: true,
      checkTime: "2024-01-15T10:30:00Z"
    },
    {
      id: "sap-methods",
      category: "Protocol & SAP",
      name: "Statistical Methods",
      description: "Statistical analysis methods specified",
      status: "warning",
      details: "Missing specifications for sensitivity analyses",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Define sensitivity analysis methods", "Specify handling of missing data"]
    },
    // Technical Requirements
    {
      id: "tech-ct",
      category: "Technical",
      name: "Controlled Terminology",
      description: "CDISC controlled terminology applied",
      status: "pass",
      details: "All domains use current CDISC CT",
      required: true,
      checkTime: "2024-01-15T10:30:00Z"
    },
    {
      id: "tech-define",
      category: "Technical",
      name: "Define-XML Metadata",
      description: "Dataset specifications in Define-XML format",
      status: "fail",
      details: "Define-XML not yet generated",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Generate Define-XML metadata", "Validate metadata completeness"]
    },
    {
      id: "tech-validation",
      category: "Technical",
      name: "Validation Procedures",
      description: "Data validation and QC procedures",
      status: "pass",
      details: "Validation procedures documented and implemented",
      required: true,
      checkTime: "2024-01-15T10:30:00Z"
    }
  ];

  const summary: PrerequisitesSummary = {
    totalChecks: mockPrerequisites.length,
    passedChecks: mockPrerequisites.filter(p => p.status === "pass").length,
    failedChecks: mockPrerequisites.filter(p => p.status === "fail").length,
    warningChecks: mockPrerequisites.filter(p => p.status === "warning").length,
    overallStatus: mockPrerequisites.filter(p => p.status === "fail").length > 0 ? "not_ready" : 
                   mockPrerequisites.filter(p => p.status === "warning").length > 0 ? "partial" : "ready",
    completionPercentage: Math.round((mockPrerequisites.filter(p => p.status === "pass").length / mockPrerequisites.length) * 100),
    lastChecked: "2024-01-15T10:30:00Z"
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "fail":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pass":
        return "bg-green-100 text-green-800";
      case "fail":
        return "bg-red-100 text-red-800";
      case "warning":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getOverallStatusColor = (status: string) => {
    switch (status) {
      case "ready":
        return "bg-green-100 text-green-800";
      case "partial":
        return "bg-yellow-100 text-yellow-800";
      case "not_ready":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const categories = [...new Set(mockPrerequisites.map(p => p.category))];

  const filteredPrerequisites = selectedCategory 
    ? mockPrerequisites.filter(p => p.category === selectedCategory)
    : mockPrerequisites;

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ADaM Prerequisites</h1>
          <p className="text-gray-600 mt-1">
            Validate prerequisites for Analysis Data Model (ADaM) dataset generation
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Checks
          </Button>
          <Button>
            <ArrowRight className="h-4 w-4 mr-2" />
            Proceed to ADaM
          </Button>
        </div>
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Prerequisites Summary
            <Badge className={getOverallStatusColor(summary.overallStatus)}>
              {summary.overallStatus.replace('_', ' ').toUpperCase()}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{summary.passedChecks}</div>
              <div className="text-sm text-gray-600">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{summary.warningChecks}</div>
              <div className="text-sm text-gray-600">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{summary.failedChecks}</div>
              <div className="text-sm text-gray-600">Failed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{summary.completionPercentage}%</div>
              <div className="text-sm text-gray-600">Complete</div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>{summary.passedChecks}/{summary.totalChecks} checks passed</span>
            </div>
            <Progress value={summary.completionPercentage} className="h-2" />
          </div>
          
          <div className="mt-4 text-sm text-gray-600">
            Last checked: {new Date(summary.lastChecked).toLocaleString()}
          </div>
        </CardContent>
      </Card>

      {/* Prerequisites by Category */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="details">Detailed Checks</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Workflow Dependencies */}
          <Card>
            <CardHeader>
              <CardTitle>Workflow Dependencies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <FileText className="h-6 w-6 text-red-600" />
                    </div>
                    <span className="text-sm font-medium mt-2">CDASH Forms</span>
                    <Badge className="mt-1 bg-red-100 text-red-800">BLOCKED</Badge>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Database className="h-6 w-6 text-gray-400" />
                    </div>
                    <span className="text-sm font-medium mt-2">SDTM Mapping</span>
                    <Badge className="mt-1 bg-gray-100 text-gray-800">PENDING</Badge>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-gray-400" />
                    </div>
                    <span className="text-sm font-medium mt-2">ADaM Datasets</span>
                    <Badge className="mt-1 bg-gray-100 text-gray-800">PENDING</Badge>
                  </div>
                </div>
              </div>
              <Alert className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Prerequisites Required:</strong> CDASH forms must be completed before SDTM mapping can begin. 
                  You have 0 of 0 forms completed.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {categories.map((category) => {
              const categoryChecks = mockPrerequisites.filter(p => p.category === category);
              const passed = categoryChecks.filter(p => p.status === "pass").length;
              const failed = categoryChecks.filter(p => p.status === "fail").length;
              const warnings = categoryChecks.filter(p => p.status === "warning").length;
              const pending = categoryChecks.filter(p => p.status === "pending").length;
              const total = categoryChecks.length;
              const percentage = Math.round((passed / total) * 100);
              
              return (
                <Card key={category} className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setSelectedCategory(category)}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">{category}</h3>
                      <Badge variant="outline">{total} checks</Badge>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-xl font-bold text-green-600">{passed}</div>
                        <div className="text-sm text-gray-600">Passed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-yellow-600">{warnings}</div>
                        <div className="text-sm text-gray-600">Warnings</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-red-600">{failed}</div>
                        <div className="text-sm text-gray-600">Failed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-600">{pending}</div>
                        <div className="text-sm text-gray-600">Pending</div>
                      </div>
                    </div>
                    
                    <Progress value={percentage} className="h-2" />
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          <div className="flex flex-wrap gap-2 mb-4">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
            >
              All Categories
            </Button>
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </Button>
            ))}
          </div>

          <div className="grid gap-4">
            {filteredPrerequisites.map((check) => (
              <Card key={check.id} className="border-l-4 border-l-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{check.name}</h4>
                        <Badge className={getStatusColor(check.status)}>
                          {getStatusIcon(check.status)}
                          {check.status.toUpperCase()}
                        </Badge>
                        {check.required && (
                          <Badge variant="outline" className="text-xs">
                            REQUIRED
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{check.description}</p>
                      <p className="text-sm font-medium">{check.details}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500">
                        {new Date(check.checkTime).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  
                  {check.recommendations && check.recommendations.length > 0 && (
                    <Alert className="mt-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="font-semibold mb-2">Recommendations:</div>
                        <ul className="list-disc list-inside space-y-1">
                          {check.recommendations.map((rec, index) => (
                            <li key={index} className="text-sm">{rec}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Action Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPrerequisites
                  .filter(p => p.status === "fail" || p.status === "warning")
                  .map((check) => (
                    <div key={check.id} className="border-l-4 border-l-yellow-500 pl-4 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(check.status)}
                        <span className="font-medium">{check.name}</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{check.details}</p>
                      {check.recommendations && (
                        <ul className="list-disc list-inside text-sm space-y-1">
                          {check.recommendations.map((rec, index) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}