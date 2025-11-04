import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import EducationalTooltip from "@/components/educational-tooltip";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CDISC_DOMAINS } from "@/lib/constants";
import { 
  Database, 
  CheckCircle, 
  Clock, 
  Play,
  ArrowRight,
  MapPin,
  Target,
  Zap,
  Eye,
  Settings,
  Download,
  AlertTriangle
} from "lucide-react";

const mockProjectId = "550e8400-e29b-41d4-a716-446655440000";

export default function SdtmMapping() {
  const [selectedDomain, setSelectedDomain] = useState<string>("");
  const [selectedMapping, setSelectedMapping] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch SDTM domains
  const { data: domains, isLoading } = useQuery({
    queryKey: ["/api/projects", mockProjectId, "sdtm-domains"],
    retry: false,
  });

  // Fetch CDASH forms to check prerequisites
  const { data: cdashForms } = useQuery({
    queryKey: ["/api/projects", mockProjectId, "cdash-forms"],
    retry: false,
  });

  // Create SDTM domain mutation
  const createDomainMutation = useMutation({
    mutationFn: async (domainData: any) => {
      const response = await apiRequest(
        "POST",
        `/api/projects/${mockProjectId}/sdtm-domains`,
        domainData
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "SDTM domain created successfully",
        description: "Domain mapping has been initialized.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", mockProjectId, "sdtm-domains"] });
    },
    onError: () => {
      toast({
        title: "Creation failed",
        description: "Failed to create SDTM domain. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCreateDomain = () => {
    if (!selectedDomain) {
      toast({
        title: "No domain selected",
        description: "Please select a domain to create.",
        variant: "destructive",
      });
      return;
    }

    const domainInfo = CDISC_DOMAINS.find(d => d.code === selectedDomain);
    if (!domainInfo) return;

    const domainData = {
      domainCode: domainInfo.code,
      domainName: domainInfo.name,
      class: domainInfo.class,
      structure: "Standard",
      keys: ["STUDYID", "DOMAIN", "USUBJID", `${domainInfo.code}SEQ`],
      variables: getStandardVariables(domainInfo.code),
      mappingRules: getDefaultMappingRules(domainInfo.code),
      status: "pending",
    };

    createDomainMutation.mutate(domainData);
  };

  const getStandardVariables = (domainCode: string) => {
    const baseVariables = ["STUDYID", "DOMAIN", "USUBJID"];
    
    switch (domainCode) {
      case "DM":
        return [...baseVariables, "RFSTDTC", "RFENDTC", "SITEID", "BRTHDTC", "AGE", "SEX", "RACE", "ETHNIC"];
      case "AE":
        return [...baseVariables, "AESEQ", "AETERM", "AEDECOD", "AESOC", "AESEV", "AESER", "AEREL", "AEACN", "AEOUT", "AESTDTC", "AEENDTC"];
      case "VS":
        return [...baseVariables, "VSSEQ", "VSTESTCD", "VSTEST", "VSPOS", "VSORRES", "VSORRESU", "VSSTRESC", "VSSTRESN", "VSSTRESU", "VSDTC"];
      case "LB":
        return [...baseVariables, "LBSEQ", "LBTESTCD", "LBTEST", "LBCAT", "LBSCAT", "LBORRES", "LBORRESU", "LBSTRESC", "LBSTRESN", "LBSTRESU", "LBDTC"];
      default:
        return [...baseVariables, `${domainCode}SEQ`];
    }
  };

  const getDefaultMappingRules = (domainCode: string) => {
    return {
      derivations: [
        { variable: "DOMAIN", rule: `Constant value "${domainCode}"` },
        { variable: `${domainCode}SEQ`, rule: "Sequential numbering within subject" },
      ],
      transformations: [
        { type: "date_format", rule: "Convert dates to ISO8601 format" },
        { type: "unit_conversion", rule: "Standardize units using UCUM" },
      ],
    };
  };

  const getDomainStatus = (status: string) => {
    switch (status) {
      case "complete":
        return { icon: CheckCircle, color: "text-clinical-success", label: "Complete", bgColor: "bg-clinical-success" };
      case "in-progress":
        return { icon: Play, color: "text-clinical-blue", label: "In Progress", bgColor: "bg-clinical-blue" };
      case "pending":
        return { icon: Clock, color: "text-clinical-slate", label: "Pending", bgColor: "bg-clinical-slate" };
      case "error":
        return { icon: AlertTriangle, color: "text-red-500", label: "Error", bgColor: "bg-red-500" };
      default:
        return { icon: Clock, color: "text-clinical-slate", label: "Unknown", bgColor: "bg-clinical-slate" };
    }
  };

  const completedCdashForms = cdashForms?.filter((form: any) => form.status === "generated").length || 0;
  const totalCdashForms = cdashForms?.length || 0;
  const cdashComplete = completedCdashForms > 0;

  const completedDomains = domains?.filter((domain: any) => domain.status === "complete").length || 0;
  const totalDomains = domains?.length || 0;
  const mappingProgress = totalDomains > 0 ? (completedDomains / totalDomains) * 100 : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-clinical-text">SDTM Mapping</h2>
            <p className="text-clinical-slate mt-1">
              Transform your data into Study Data Tabulation Model standard format
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <EducationalTooltip concept="SDTM" detailed />
            <Button variant="outline" className="clinical-btn-secondary">
              <Download className="h-4 w-4 mr-2" />
              Export Mappings
            </Button>
          </div>
        </div>
      </div>

      {/* Prerequisites Check */}
      {!cdashComplete && (
        <Alert className="mb-6 bg-yellow-50 border-yellow-200">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          <AlertDescription className="text-yellow-700">
            <strong>Prerequisites Required:</strong> CDASH forms must be completed before SDTM mapping can begin.
            You have {completedCdashForms} of {totalCdashForms} forms completed.
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="domains" disabled={!cdashComplete}>Domain Mapping</TabsTrigger>
          <TabsTrigger value="validation" disabled={!cdashComplete}>Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Mapping Progress</h3>
              <p className="text-sm text-clinical-slate">Track your SDTM domain mapping progress</p>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-clinical-slate">{completedDomains} of {totalDomains} domains completed</span>
                </div>
                <Progress value={mappingProgress} className="h-3" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Database className="h-8 w-8 text-clinical-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-blue">{totalDomains}</p>
                  <p className="text-sm text-clinical-slate">Total Domains</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-clinical-success mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-success">{completedDomains}</p>
                  <p className="text-sm text-clinical-slate">Completed</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <Play className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-yellow-500">
                    {domains?.filter((d: any) => d.status === "in-progress").length || 0}
                  </p>
                  <p className="text-sm text-clinical-slate">In Progress</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Clock className="h-8 w-8 text-clinical-slate mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-slate">
                    {domains?.filter((d: any) => d.status === "pending").length || 0}
                  </p>
                  <p className="text-sm text-clinical-slate">Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SDTM Benefits */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">SDTM Features</h3>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Zap className="h-8 w-8 text-clinical-blue mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">85% Automated</h4>
                  <p className="text-sm text-clinical-slate">AI-powered mapping reduces manual effort significantly</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <Target className="h-8 w-8 text-clinical-success mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">30+ Domains</h4>
                  <p className="text-sm text-clinical-slate">Comprehensive coverage of all standard SDTM domains</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <MapPin className="h-8 w-8 text-purple-500 mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Visual Interface</h4>
                  <p className="text-sm text-clinical-slate">See transformations in real-time with visual mapping</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="domains" className="space-y-6">
          {/* Create New Domain */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Create SDTM Domain</h3>
              <p className="text-sm text-clinical-slate">Select a domain to start mapping your data</p>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <Select value={selectedDomain} onValueChange={setSelectedDomain}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a domain..." />
                    </SelectTrigger>
                    <SelectContent>
                      {CDISC_DOMAINS.map((domain) => (
                        <SelectItem key={domain.code} value={domain.code}>
                          {domain.code} - {domain.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={handleCreateDomain}
                  disabled={!selectedDomain || createDomainMutation.isPending}
                  className="clinical-btn-primary"
                >
                  {createDomainMutation.isPending ? (
                    <>
                      <div className="animate-spin mr-2">
                        <Zap className="h-4 w-4" />
                      </div>
                      Creating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Create Domain
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Domain List */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">SDTM Domains</h3>
              <p className="text-sm text-clinical-slate">Manage your domain mappings</p>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin mb-4">
                    <Clock className="h-8 w-8 text-clinical-blue mx-auto" />
                  </div>
                  <p className="text-clinical-slate">Loading domains...</p>
                </div>
              ) : domains && domains.length > 0 ? (
                <div className="space-y-4">
                  {domains.map((domain: any) => {
                    const status = getDomainStatus(domain.status);
                    const StatusIcon = status.icon;
                    
                    return (
                      <Card key={domain.id} className={`transition-all ${
                        selectedMapping === domain.id ? "ring-2 ring-clinical-blue" : ""
                      }`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.bgColor}`}>
                                <StatusIcon className="h-5 w-5 text-white" />
                              </div>
                              <div>
                                <h4 className="font-medium text-clinical-text">
                                  {domain.domainCode} - {domain.domainName}
                                </h4>
                                <p className="text-sm text-clinical-slate">
                                  {domain.class} • {domain.variables?.length || 0} variables
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className={status.color}>
                                {status.label}
                              </Badge>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedMapping(domain.id)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={domain.status === "complete"}
                              >
                                <Settings className="h-4 w-4 mr-1" />
                                Configure
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 text-clinical-slate mx-auto mb-4" />
                  <p className="text-clinical-text font-medium">No domains created yet</p>
                  <p className="text-sm text-clinical-slate mb-4">
                    Create your first SDTM domain to begin mapping
                  </p>
                  <Button variant="outline" className="clinical-btn-secondary">
                    Create Domain
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Domain Details */}
          {selectedMapping && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-clinical-text">Domain Details</h3>
              </CardHeader>
              <CardContent>
                {(() => {
                  const domain = domains?.find((d: any) => d.id === selectedMapping);
                  if (!domain) return null;

                  return (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Domain Code</p>
                          <p className="text-sm text-clinical-slate">{domain.domainCode}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Domain Name</p>
                          <p className="text-sm text-clinical-slate">{domain.domainName}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Class</p>
                          <p className="text-sm text-clinical-slate">{domain.class}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Structure</p>
                          <p className="text-sm text-clinical-slate">{domain.structure}</p>
                        </div>
                      </div>

                      {domain.keys && (
                        <div>
                          <p className="text-sm font-medium text-clinical-text mb-2">Key Variables</p>
                          <div className="flex flex-wrap gap-2">
                            {domain.keys.map((key: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {key}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {domain.variables && (
                        <div>
                          <p className="text-sm font-medium text-clinical-text mb-2">Variables</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                            {domain.variables.map((variable: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {variable}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-4">
                        <Button className="clinical-btn-primary">
                          <ArrowRight className="h-4 w-4 mr-2" />
                          Start Mapping
                        </Button>
                        <Button variant="outline" className="clinical-btn-secondary">
                          <Settings className="h-4 w-4 mr-2" />
                          Configure Rules
                        </Button>
                      </div>
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Mapping Validation</h3>
              <p className="text-sm text-clinical-slate">Validate your SDTM mappings for compliance</p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-clinical-success mx-auto mb-4" />
                <p className="text-clinical-text font-medium">Validation tools will be available here</p>
                <p className="text-sm text-clinical-slate mb-4">
                  Complete domain mapping to enable validation features
                </p>
                <Button variant="outline" className="clinical-btn-secondary">
                  Run Validation
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}
