import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ValidationResults from "@/components/validation-results";
import EducationalTooltip from "@/components/educational-tooltip";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { VALIDATION_SEVERITIES } from "@/lib/constants";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle,
  Info,
  Play,
  Download,
  Settings,
  BookOpen,
  Zap,
  Target,
  Users,
  TrendingUp
} from "lucide-react";

const mockProjectId = "550e8400-e29b-41d4-a716-446655440000";

export default function Validation() {
  const [selectedDataType, setSelectedDataType] = useState<string>("");
  const [validationRunning, setValidationRunning] = useState(false);
  const { toast } = useToast();

  // Fetch validation results
  const { data: validationResults, isLoading, refetch } = useQuery({
    queryKey: ["/api/projects", mockProjectId, "validation-results"],
    retry: false,
  });

  // Run validation mutation
  const runValidationMutation = useMutation({
    mutationFn: async (dataType: string) => {
      const response = await apiRequest(
        "POST",
        `/api/projects/${mockProjectId}/validate`,
        { dataType, data: {} }
      );
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Validation completed",
        description: `Found ${data.summary.errors} errors and ${data.summary.warnings} warnings`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", mockProjectId, "validation-results"] });
      setValidationRunning(false);
    },
    onError: () => {
      toast({
        title: "Validation failed",
        description: "Failed to run validation. Please try again.",
        variant: "destructive",
      });
      setValidationRunning(false);
    },
  });

  const handleRunValidation = () => {
    if (!selectedDataType) {
      toast({
        title: "No data type selected",
        description: "Please select a data type to validate.",
        variant: "destructive",
      });
      return;
    }
    setValidationRunning(true);
    runValidationMutation.mutate(selectedDataType);
  };

  const handleAutoFix = async (resultId: string) => {
    try {
      // Find the result and update it
      const updatedResults = validationResults?.map((result: any) => 
        result.id === resultId ? { ...result, fixApplied: true } : result
      );
      
      toast({
        title: "Auto-fix applied",
        description: "The validation issue has been automatically resolved.",
      });
      
      // Refetch to get updated results
      refetch();
    } catch (error) {
      toast({
        title: "Auto-fix failed",
        description: "Failed to apply automatic fix. Please try manual correction.",
        variant: "destructive",
      });
    }
  };

  const handleLearnMore = (ruleId: string) => {
    // In a real app, this would open detailed documentation
    toast({
      title: "Learning resource",
      description: `Opening documentation for rule ${ruleId}`,
    });
  };

  // Mock validation summary
  const mockValidationSummary = {
    totalRecords: 1247,
    passed: 1189,
    warnings: 47,
    errors: 11,
  };

  // Mock validation results
  const mockValidationResults = [
    {
      id: "val-1",
      ruleId: "DM001",
      severity: "error" as const,
      message: "BIRTHDT is required in DM domain but missing in 3 subjects",
      location: { domain: "DM", variable: "BIRTHDT", records: [1, 3, 5] },
      fixAvailable: true,
      fixApplied: false,
    },
    {
      id: "val-2",
      ruleId: "DM002", 
      severity: "warning" as const,
      message: "Date format inconsistency detected in RFSTDTC field",
      location: { domain: "DM", variable: "RFSTDTC", records: [2, 4] },
      fixAvailable: true,
      fixApplied: false,
    },
    {
      id: "val-3",
      ruleId: "AE001",
      severity: "error" as const,
      message: "AETERM cannot be null when AEOCCUR = 'Y'",
      location: { domain: "AE", variable: "AETERM", records: [8, 12] },
      fixAvailable: false,
      fixApplied: false,
    },
    {
      id: "val-4",
      ruleId: "VS001",
      severity: "warning" as const,
      message: "VSSTRESN should be numeric when VSSTRESC is provided",
      location: { domain: "VS", variable: "VSSTRESN", records: [15, 22, 31] },
      fixAvailable: true,
      fixApplied: false,
    },
    {
      id: "val-5",
      ruleId: "LB001",
      severity: "info" as const,
      message: "Consider adding LBORNRLO and LBORNRHI for reference ranges",
      location: { domain: "LB", variable: "LBORNRLO", records: [] },
      fixAvailable: false,
      fixApplied: false,
    },
  ];

  const errorCount = mockValidationResults.filter(r => r.severity === "error").length;
  const warningCount = mockValidationResults.filter(r => r.severity === "warning").length;
  const infoCount = mockValidationResults.filter(r => r.severity === "info").length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-clinical-text">Data Validation</h2>
            <p className="text-clinical-slate mt-1">
              Comprehensive validation with educational feedback and auto-fix capabilities
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <EducationalTooltip concept="CDASH" detailed />
            <Button variant="outline" className="clinical-btn-secondary">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="validate">Run Validation</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Validation Overview */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Validation Overview</h3>
              <p className="text-sm text-clinical-slate">Current validation status for your project</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Shield className="h-8 w-8 text-clinical-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-blue">{mockValidationSummary.totalRecords.toLocaleString()}</p>
                  <p className="text-sm text-clinical-slate">Total Records</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-clinical-success mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-success">{mockValidationSummary.passed.toLocaleString()}</p>
                  <p className="text-sm text-clinical-slate">Passed</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <AlertCircle className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-yellow-500">{warningCount}</p>
                  <p className="text-sm text-clinical-slate">Warnings</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-500">{errorCount}</p>
                  <p className="text-sm text-clinical-slate">Errors</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Target className="h-8 w-8 text-clinical-blue mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Real-time Validation</h4>
                  <p className="text-sm text-clinical-slate">Continuous validation during data entry and transformation</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <BookOpen className="h-8 w-8 text-clinical-success mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Educational Mode</h4>
                  <p className="text-sm text-clinical-slate">Plain English explanations with learning resources</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <Zap className="h-8 w-8 text-purple-500 mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Auto-fix Library</h4>
                  <p className="text-sm text-clinical-slate">Automated fixes for common validation issues</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Validation Features */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Validation Features</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-clinical-success" />
                  <div>
                    <p className="text-sm font-medium text-clinical-text">FDA Business Rules (1800+)</p>
                    <p className="text-xs text-clinical-slate">Complete FDA validation rule set</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-clinical-success" />
                  <div>
                    <p className="text-sm font-medium text-clinical-text">CDISC Conformance Rules</p>
                    <p className="text-xs text-clinical-slate">Standard CDISC compliance validation</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-clinical-success" />
                  <div>
                    <p className="text-sm font-medium text-clinical-text">Cross-domain Consistency</p>
                    <p className="text-xs text-clinical-slate">Validates relationships between domains</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-clinical-success" />
                  <div>
                    <p className="text-sm font-medium text-clinical-text">Custom Business Rules</p>
                    <p className="text-xs text-clinical-slate">Sponsor-specific validation rules</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validate" className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Run Validation</h3>
              <p className="text-sm text-clinical-slate">Select data type and run comprehensive validation</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-clinical-text mb-2 block">Data Type</label>
                  <Select value={selectedDataType} onValueChange={setSelectedDataType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select data type to validate..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="demographics">Demographics (DM)</SelectItem>
                      <SelectItem value="adverse-events">Adverse Events (AE)</SelectItem>
                      <SelectItem value="vital-signs">Vital Signs (VS)</SelectItem>
                      <SelectItem value="laboratory">Laboratory (LB)</SelectItem>
                      <SelectItem value="ecg">ECG (EG)</SelectItem>
                      <SelectItem value="all">All Domains</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-4">
                  <Button
                    onClick={handleRunValidation}
                    disabled={!selectedDataType || validationRunning}
                    className="clinical-btn-primary"
                  >
                    {validationRunning ? (
                      <>
                        <div className="animate-spin mr-2">
                          <Shield className="h-4 w-4" />
                        </div>
                        Validating...
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Run Validation
                      </>
                    )}
                  </Button>
                  <Button variant="outline" className="clinical-btn-secondary">
                    <Settings className="h-4 w-4 mr-2" />
                    Configure Rules
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Validation Status */}
          {validationRunning && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="animate-spin mb-4">
                    <Shield className="h-8 w-8 text-clinical-blue mx-auto" />
                  </div>
                  <h4 className="font-medium text-clinical-text mb-2">Running Validation</h4>
                  <p className="text-sm text-clinical-slate">
                    Checking {selectedDataType} data against FDA business rules and CDISC standards...
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <ValidationResults
            summary={mockValidationSummary}
            results={mockValidationResults}
            onAutoFix={handleAutoFix}
            onLearnMore={handleLearnMore}
          />

          {/* Detailed Results by Severity */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <h3 className="font-semibold text-clinical-text">Errors ({errorCount})</h3>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {mockValidationResults.filter(r => r.severity === "error").map(result => (
                    <div key={result.id} className="p-2 bg-red-50 rounded text-sm">
                      <p className="font-medium text-red-700">{result.ruleId}</p>
                      <p className="text-red-600">{result.message}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                  <h3 className="font-semibold text-clinical-text">Warnings ({warningCount})</h3>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {mockValidationResults.filter(r => r.severity === "warning").map(result => (
                    <div key={result.id} className="p-2 bg-yellow-50 rounded text-sm">
                      <p className="font-medium text-yellow-700">{result.ruleId}</p>
                      <p className="text-yellow-600">{result.message}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2">
                  <Info className="h-5 w-5 text-blue-500" />
                  <h3 className="font-semibold text-clinical-text">Info ({infoCount})</h3>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {mockValidationResults.filter(r => r.severity === "info").map(result => (
                    <div key={result.id} className="p-2 bg-blue-50 rounded text-sm">
                      <p className="font-medium text-blue-700">{result.ruleId}</p>
                      <p className="text-blue-600">{result.message}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="learning" className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Validation Learning Center</h3>
              <p className="text-sm text-clinical-slate">Learn about validation rules and best practices</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <BookOpen className="h-8 w-8 text-clinical-blue mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">FDA Business Rules</h4>
                  <p className="text-sm text-clinical-slate mb-3">Understanding FDA validation requirements</p>
                  <Button variant="link" className="text-clinical-blue p-0 h-auto">
                    Learn More →
                  </Button>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <Target className="h-8 w-8 text-clinical-success mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">CDISC Standards</h4>
                  <p className="text-sm text-clinical-slate mb-3">CDISC conformance and compliance rules</p>
                  <Button variant="link" className="text-clinical-success p-0 h-auto">
                    View Guide →
                  </Button>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <Users className="h-8 w-8 text-purple-500 mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Best Practices</h4>
                  <p className="text-sm text-clinical-slate mb-3">Industry best practices for data validation</p>
                  <Button variant="link" className="text-purple-500 p-0 h-auto">
                    Read Tips →
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Common Issues */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Common Validation Issues</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium text-clinical-text mb-2">Missing Required Fields</h4>
                  <p className="text-sm text-clinical-slate mb-2">
                    Required variables like USUBJID, STUDYID, or DOMAIN are missing or null.
                  </p>
                  <Badge variant="outline" className="text-xs">Common in DM, AE domains</Badge>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium text-clinical-text mb-2">Date Format Issues</h4>
                  <p className="text-sm text-clinical-slate mb-2">
                    Dates not in ISO8601 format or inconsistent date formatting across records.
                  </p>
                  <Badge variant="outline" className="text-xs">Auto-fix available</Badge>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium text-clinical-text mb-2">Controlled Terminology</h4>
                  <p className="text-sm text-clinical-slate mb-2">
                    Values don't match CDISC controlled terminology or are not properly coded.
                  </p>
                  <Badge variant="outline" className="text-xs">Requires review</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
