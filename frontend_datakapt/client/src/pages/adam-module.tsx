import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Database, 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Clock, 
  Plus,
  ArrowRight,
  RefreshCw,
  FileText,
  Settings,
  TrendingUp,
  BarChart3
} from "lucide-react";
import { Link } from "wouter";

interface AdamDataset {
  id: string;
  datasetName: string;
  datasetLabel: string;
  datasetType: string;
  class: string;
  structure: string;
  purpose: string;
  population: string;
  sourceDomains: string[];
  recordsCount: number;
  generationStatus: string;
  generationLog: any;
  createdAt: string;
  updatedAt: string;
}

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

export default function AdamModule() {
  const projectId = "550e8400-e29b-41d4-a716-446655440000";
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch ADaM datasets
  const { data: datasets, isLoading: datasetsLoading } = useQuery<AdamDataset[]>({
    queryKey: [`/api/projects/${projectId}/adam-datasets`],
    enabled: !!projectId,
  });

  // Mock prerequisites data - in real implementation, this would come from API
  const mockPrerequisites: PrerequisiteCheck[] = [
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
        "Review and validate all data collection forms"
      ]
    },
    {
      id: "sdtm-mapping",
      category: "SDTM Data",
      name: "SDTM Mapping Completion",
      description: "SDTM domains must be mapped from CDASH forms",
      status: "fail",
      details: "SDTM mapping cannot begin until CDASH forms are completed",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete CDASH forms first", "Map CDASH variables to SDTM domains"]
    },
    {
      id: "protocol-analysis",
      category: "Protocol & SAP",
      name: "Protocol Analysis",
      description: "Protocol uploaded and analyzed for endpoints",
      status: "pass",
      details: "Primary and secondary endpoints identified",
      required: true,
      checkTime: "2024-01-15T10:30:00Z"
    },
    {
      id: "statistical-plan",
      category: "Protocol & SAP",
      name: "Statistical Analysis Plan",
      description: "SAP specifications for analysis populations",
      status: "warning",
      details: "Missing sensitivity analysis specifications",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Complete sensitivity analysis methods", "Define missing data handling"]
    },
    {
      id: "define-xml",
      category: "Technical",
      name: "Define-XML Metadata",
      description: "Dataset specifications in Define-XML format",
      status: "fail",
      details: "Define-XML not yet generated",
      required: true,
      checkTime: "2024-01-15T10:30:00Z",
      recommendations: ["Generate Define-XML metadata", "Validate metadata completeness"]
    }
  ];

  const prerequisitesSummary = {
    totalChecks: mockPrerequisites.length,
    passedChecks: mockPrerequisites.filter(p => p.status === "pass").length,
    failedChecks: mockPrerequisites.filter(p => p.status === "fail").length,
    warningChecks: mockPrerequisites.filter(p => p.status === "warning").length,
    completionPercentage: Math.round((mockPrerequisites.filter(p => p.status === "pass").length / mockPrerequisites.length) * 100)
  };

  const overallStatus = prerequisitesSummary.failedChecks > 0 ? "not_ready" : 
                       prerequisitesSummary.warningChecks > 0 ? "partial" : "ready";

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pass":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "fail":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "processing":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pass":
      case "completed":
        return "bg-green-100 text-green-800";
      case "fail":
      case "failed":
        return "bg-red-100 text-red-800";
      case "warning":
      case "processing":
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

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ADaM Module</h1>
          <p className="text-gray-600 mt-1">
            Analysis Data Model (ADaM) for statistical analysis and regulatory submission
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh Status
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Dataset
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="prerequisites">Prerequisites</TabsTrigger>
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Status Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  Prerequisites Status
                  <Badge className={getOverallStatusColor(overallStatus)}>
                    {overallStatus.replace('_', ' ').toUpperCase()}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{prerequisitesSummary.passedChecks}</div>
                    <div className="text-sm text-gray-600">Passed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-600">{prerequisitesSummary.warningChecks}</div>
                    <div className="text-sm text-gray-600">Warnings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-600">{prerequisitesSummary.failedChecks}</div>
                    <div className="text-sm text-gray-600">Failed</div>
                  </div>
                </div>
                <Progress value={prerequisitesSummary.completionPercentage} className="mb-4" />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">
                    {prerequisitesSummary.passedChecks}/{prerequisitesSummary.totalChecks} checks passed
                  </span>
                  <Link href="/adam-prerequisites">
                    <Button variant="outline" size="sm">
                      View Details
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-blue-600" />
                  ADaM Datasets
                  <Badge variant="outline">{datasets?.length || 0} datasets</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {datasets && datasets.length > 0 ? (
                    <>
                      {datasets.slice(0, 3).map((dataset) => (
                        <div key={dataset.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                          <div className="flex items-center gap-3">
                            <Database className="h-4 w-4 text-blue-600" />
                            <div>
                              <div className="font-medium">{dataset.datasetName}</div>
                              <div className="text-sm text-gray-600">{dataset.datasetLabel}</div>
                            </div>
                          </div>
                          <Badge className={getStatusColor(dataset.generationStatus)}>
                            {getStatusIcon(dataset.generationStatus)}
                            {dataset.generationStatus}
                          </Badge>
                        </div>
                      ))}
                      {datasets.length > 3 && (
                        <div className="text-center text-sm text-gray-600">
                          +{datasets.length - 3} more datasets
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-6">
                      <Database className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 mb-3">No ADaM datasets created yet</p>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Create First Dataset
                      </Button>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-4 border-t">
                  <Link href="/adam-datasets">
                    <Button variant="outline" size="sm" className="w-full">
                      Manage Datasets
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-blue-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link href="/adam-prerequisites">
                  <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                    <Shield className="h-6 w-6" />
                    <span className="text-sm">Check Prerequisites</span>
                  </Button>
                </Link>
                <Link href="/adam-datasets">
                  <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                    <Database className="h-6 w-6" />
                    <span className="text-sm">Create Dataset</span>
                  </Button>
                </Link>
                <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span className="text-sm">Generate Reports</span>
                </Button>
                <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center gap-2">
                  <FileText className="h-6 w-6" />
                  <span className="text-sm">Export Define-XML</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-green-50 rounded">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">SDTM validation completed</div>
                    <div className="text-xs text-gray-600">All required domains validated successfully</div>
                  </div>
                  <div className="text-xs text-gray-500">2 hours ago</div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">SAP review needed</div>
                    <div className="text-xs text-gray-600">Missing sensitivity analysis specifications</div>
                  </div>
                  <div className="text-xs text-gray-500">1 day ago</div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-blue-50 rounded">
                  <Database className="h-4 w-4 text-blue-600" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">Protocol analysis completed</div>
                    <div className="text-xs text-gray-600">Primary and secondary endpoints identified</div>
                  </div>
                  <div className="text-xs text-gray-500">2 days ago</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prerequisites" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Prerequisites Validation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockPrerequisites.map((check) => (
                  <div key={check.id} className="flex items-start justify-between p-4 border rounded">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{check.name}</h4>
                        <Badge className={getStatusColor(check.status)}>
                          {getStatusIcon(check.status)}
                          {check.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{check.description}</p>
                      <p className="text-sm">{check.details}</p>
                      {check.recommendations && check.recommendations.length > 0 && (
                        <Alert className="mt-3">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            <ul className="list-disc list-inside text-sm">
                              {check.recommendations.map((rec, index) => (
                                <li key={index}>{rec}</li>
                              ))}
                            </ul>
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 text-center">
                <Link href="/adam-prerequisites">
                  <Button>
                    View Detailed Prerequisites
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="datasets" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">ADaM Datasets</h3>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create New Dataset
            </Button>
          </div>
          
          {datasets && datasets.length > 0 ? (
            <div className="grid gap-4">
              {datasets.map((dataset) => (
                <Card key={dataset.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Database className="h-5 w-5 text-blue-600" />
                        <div>
                          <h4 className="font-semibold">{dataset.datasetName}</h4>
                          <p className="text-sm text-gray-600">{dataset.datasetLabel}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(dataset.generationStatus)}>
                        {getStatusIcon(dataset.generationStatus)}
                        {dataset.generationStatus}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Type:</span>
                        <p className="text-gray-600">{dataset.datasetType}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Class:</span>
                        <p className="text-gray-600">{dataset.class}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Population:</span>
                        <p className="text-gray-600">{dataset.population}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Records:</span>
                        <p className="text-gray-600">{dataset.recordsCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No ADaM Datasets</h3>
                <p className="text-gray-600 mb-4">
                  Create your first ADaM dataset to begin statistical analysis
                </p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Dataset
                </Button>
              </CardContent>
            </Card>
          )}
          
          <div className="text-center">
            <Link href="/adam-datasets">
              <Button variant="outline">
                Manage All Datasets
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </TabsContent>

        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ADaM Validation Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Validation Coming Soon</h3>
                <p className="text-gray-600 mb-4">
                  ADaM dataset validation will be available once datasets are created
                </p>
                <Button variant="outline">
                  <Shield className="h-4 w-4 mr-2" />
                  Run Validation
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}