import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import EducationalTooltip from "@/components/educational-tooltip";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CDISC_DOMAINS } from "@/lib/constants";
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  Play, 
  Settings,
  Download,
  Eye,
  Edit,
  Zap,
  Users,
  Target,
  Database,
  Upload,
  Brain,
  Tag,
  RefreshCw,
  Plus,
  Search
} from "lucide-react";

const mockProjectId = "550e8400-e29b-41d4-a716-446655440000";

// Mock data for protocols and CRFs
const mockProtocols = [
  { id: "1", name: "Phase 3 Oncology Study - Advanced Cancer", status: "active" },
  { id: "2", name: "Phase 2 Cardiology Trial - Heart Failure", status: "active" },
  { id: "3", name: "Phase 1 Neurology Study - Alzheimer's", status: "draft" },
];

const mockCRFs = [
  { id: "1", name: "Demographics CRF", fields: 8, annotated: 6, status: "partial" },
  { id: "2", name: "Vital Signs CRF", fields: 12, annotated: 12, status: "complete" },
  { id: "3", name: "Adverse Events CRF", fields: 15, annotated: 3, status: "pending" },
  { id: "4", name: "Concomitant Medications CRF", fields: 10, annotated: 0, status: "pending" },
];

const mockAnnotationProgress = [
  { domain: "DM", name: "Demographics", totalFields: 15, annotatedFields: 12, percentage: 80 },
  { domain: "VS", name: "Vital Signs", totalFields: 10, annotatedFields: 8, percentage: 80 },
  { domain: "LB", name: "Laboratory Results", totalFields: 25, annotatedFields: 20, percentage: 80 },
  { domain: "AE", name: "Adverse Events", totalFields: 18, annotatedFields: 16, percentage: 89 },
  { domain: "CM", name: "Concomitant Medications", totalFields: 12, annotatedFields: 10, percentage: 83 },
];

const mockAnnotationTemplates = [
  {
    id: "1",
    name: "Standard Demographics",
    description: "Pre-built annotations for common demographic fields (Age, Sex, Race, etc.)",
    category: "Demographics"
  },
  {
    id: "2", 
    name: "Vital Signs Package",
    description: "Complete vital signs annotations including blood pressure, temperature, etc.",
    category: "Vital Signs"
  },
  {
    id: "3",
    name: "Laboratory Results",
    description: "Standard lab test annotations with appropriate units and ranges.",
    category: "Laboratory"
  },
  {
    id: "4",
    name: "Adverse Events",
    description: "Complete AE annotation package with severity and causality fields.",
    category: "Adverse Events"
  },
];

export default function CdashForms() {
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [selectedProtocol, setSelectedProtocol] = useState<string>("");
  const [selectedCRF, setSelectedCRF] = useState<string>("");
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  // Fetch CDASH forms
  const { data: forms, isLoading, refetch } = useQuery({
    queryKey: ["/api/projects", mockProjectId, "cdash-forms"],
    retry: false,
  });

  // Generate CDASH forms mutation
  const generateFormsMutation = useMutation({
    mutationFn: async (domains: string[]) => {
      const response = await apiRequest(
        "POST",
        `/api/projects/${mockProjectId}/cdash-forms/generate`,
        { domains }
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "CDASH forms generated successfully",
        description: "Forms have been created and are ready for review.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", mockProjectId, "cdash-forms"] });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate CDASH forms. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDomainToggle = (domainCode: string) => {
    setSelectedDomains(prev => 
      prev.includes(domainCode) 
        ? prev.filter(d => d !== domainCode)
        : [...prev, domainCode]
    );
  };

  const handleGenerateForms = () => {
    if (selectedDomains.length === 0) {
      toast({
        title: "No domains selected",
        description: "Please select at least one domain to generate forms.",
        variant: "destructive",
      });
      return;
    }
    generateFormsMutation.mutate(selectedDomains);
  };

  // CDASH Annotation mutations
  const importCRFMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("crf", file);
      formData.append("protocolId", selectedProtocol);
      
      const response = await apiRequest(
        "POST",
        `/api/projects/${mockProjectId}/cdash-annotation/import-crf`,
        formData
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "CRF imported successfully",
        description: "CRF has been imported and is ready for annotation.",
      });
    },
    onError: () => {
      toast({
        title: "Import failed",
        description: "Failed to import CRF. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateAnnotationsMutation = useMutation({
    mutationFn: async (crfId: string) => {
      const response = await apiRequest(
        "POST",
        `/api/projects/${mockProjectId}/cdash-annotation/generate`,
        { crfId, protocolId: selectedProtocol }
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "CDASH annotations generated",
        description: "AI-powered annotations have been created for your CRF fields.",
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Failed to generate annotations. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && selectedProtocol) {
      importCRFMutation.mutate(file);
    }
  };

  const getFormStatus = (status: string) => {
    switch (status) {
      case "generated":
        return { icon: CheckCircle, color: "text-clinical-success", label: "Generated", bgColor: "bg-clinical-success" };
      case "draft":
        return { icon: Edit, color: "text-clinical-blue", label: "Draft", bgColor: "bg-clinical-blue" };
      case "in-progress":
        return { icon: Play, color: "text-clinical-blue", label: "In Progress", bgColor: "bg-clinical-blue" };
      case "pending":
        return { icon: Clock, color: "text-clinical-slate", label: "Pending", bgColor: "bg-clinical-slate" };
      default:
        return { icon: Clock, color: "text-clinical-slate", label: "Unknown", bgColor: "bg-clinical-slate" };
    }
  };

  const standardDomains = CDISC_DOMAINS.filter(d => 
    ["DM", "AE", "CM", "VS", "LB", "EG", "PE", "MH", "EX", "DS"].includes(d.code)
  );

  const completedForms = forms?.filter((form: any) => form.status === "generated").length || 0;
  const totalForms = forms?.length || 0;
  const progressPercentage = totalForms > 0 ? (completedForms / totalForms) * 100 : 0;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-clinical-text">CDASH Forms</h2>
            <p className="text-clinical-slate mt-1">
              Generate and manage Clinical Data Acquisition Standards Harmonization forms
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <EducationalTooltip concept="CDASH" detailed />
            <Button variant="outline" className="clinical-btn-secondary">
              <Download className="h-4 w-4 mr-2" />
              Export All
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="annotation">CDASH Annotation</TabsTrigger>
          <TabsTrigger value="results">Annotation Results</TabsTrigger>
          <TabsTrigger value="generate">Generate Forms</TabsTrigger>
          <TabsTrigger value="manage">Manage Forms</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Form Generation Progress</h3>
              <p className="text-sm text-clinical-slate">Track the progress of your CDASH form generation</p>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-clinical-slate">{completedForms} of {totalForms} forms completed</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <FileText className="h-8 w-8 text-clinical-blue mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-blue">{totalForms}</p>
                  <p className="text-sm text-clinical-slate">Total Forms</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <CheckCircle className="h-8 w-8 text-clinical-success mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-success">{completedForms}</p>
                  <p className="text-sm text-clinical-slate">Completed</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Clock className="h-8 w-8 text-clinical-slate mx-auto mb-2" />
                  <p className="text-2xl font-bold text-clinical-slate">{totalForms - completedForms}</p>
                  <p className="text-sm text-clinical-slate">Remaining</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Benefits Section */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">CDASH Benefits</h3>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <Target className="h-8 w-8 text-clinical-blue mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">98% Accurate Naming</h4>
                  <p className="text-sm text-clinical-slate">AI-powered variable naming with CDISC compliance</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <Zap className="h-8 w-8 text-clinical-success mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Auto-generated Logic</h4>
                  <p className="text-sm text-clinical-slate">Skip logic and edit checks included automatically</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <Database className="h-8 w-8 text-purple-500 mb-2" />
                  <h4 className="font-medium text-clinical-text mb-1">Built-in Validation</h4>
                  <p className="text-sm text-clinical-slate">Real-time validation rules and terminology checks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="annotation" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center space-x-2">
                    <Tag className="h-5 w-5" />
                    <span>CDASH Annotation</span>
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Create and manage CDASH annotations for your CRF fields with AI-powered suggestions
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Annotations
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Protocol Selection */}
                <div className="space-y-3">
                  <Label htmlFor="protocol-select">Select Protocol for CDASH Annotation</Label>
                  <Select value={selectedProtocol} onValueChange={setSelectedProtocol}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a protocol for annotation" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockProtocols.map((protocol) => (
                        <SelectItem key={protocol.id} value={protocol.id}>
                          {protocol.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* CRF Import Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Import CRF for Annotation</h4>
                    <Button
                      variant="outline"
                      onClick={() => document.getElementById('crf-upload')?.click()}
                      disabled={!selectedProtocol || importCRFMutation.isPending}
                    >
                      {importCRFMutation.isPending ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4 mr-2" />
                      )}
                      Import CRF
                    </Button>
                    <input
                      id="crf-upload"
                      type="file"
                      accept=".pdf,.xlsx,.xls,.csv"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </div>

                  {!selectedProtocol && (
                    <Alert>
                      <AlertDescription>
                        Please select a protocol first before importing CRF files.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <Separator />

                {/* CRF List with Annotation Status */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">CRF Annotation Status</h4>
                    <div className="flex items-center space-x-2">
                      <Search className="h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search CRFs..."
                        className="w-64"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    {mockCRFs.map((crf) => (
                      <Card key={crf.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3">
                                <FileText className="h-5 w-5 text-blue-500" />
                                <div>
                                  <h5 className="font-medium">{crf.name}</h5>
                                  <p className="text-sm text-muted-foreground">
                                    {crf.fields} fields • {crf.annotated} annotated
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <div className="text-sm font-medium">
                                  {Math.round((crf.annotated / crf.fields) * 100)}% Complete
                                </div>
                                <Progress 
                                  value={(crf.annotated / crf.fields) * 100} 
                                  className="w-24 h-2"
                                />
                              </div>
                              <Badge 
                                variant={crf.status === "complete" ? "default" : "secondary"}
                                className={
                                  crf.status === "complete" ? "bg-green-100 text-green-700" :
                                  crf.status === "partial" ? "bg-yellow-100 text-yellow-700" :
                                  "bg-gray-100 text-gray-700"
                                }
                              >
                                {crf.status}
                              </Badge>
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => generateAnnotationsMutation.mutate(crf.id)}
                                  disabled={generateAnnotationsMutation.isPending}
                                >
                                  <Brain className="h-4 w-4 mr-2" />
                                  AI Annotate
                                </Button>
                                <Button size="sm" variant="outline">
                                  <Eye className="h-4 w-4 mr-2" />
                                  View
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* AI Annotation Progress */}
                {generateAnnotationsMutation.isPending && (
                  <Card>
                    <CardContent className="p-6">
                      <div className="text-center">
                        <div className="animate-spin mb-4">
                          <Brain className="h-8 w-8 text-blue-500 mx-auto" />
                        </div>
                        <h4 className="font-medium mb-2">Generating CDASH Annotations</h4>
                        <p className="text-sm text-muted-foreground">
                          AI is analyzing your CRF fields and creating CDASH annotations with proper domain mappings...
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <Brain className="h-8 w-8 text-blue-500" />
                        <div>
                          <h5 className="font-medium">AI-Powered</h5>
                          <p className="text-sm text-muted-foreground">Smart suggestions for CDASH annotations</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="h-8 w-8 text-green-500" />
                        <div>
                          <h5 className="font-medium">CDISC Compliant</h5>
                          <p className="text-sm text-muted-foreground">Ensures standard compliance</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <Zap className="h-8 w-8 text-yellow-500" />
                        <div>
                          <h5 className="font-medium">Fast Processing</h5>
                          <p className="text-sm text-muted-foreground">Quick annotation generation</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>CRF Forms Annotation Progress</CardTitle>
              <p className="text-sm text-muted-foreground">
                Track annotation progress across all CRF domains
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockAnnotationProgress.map((item) => (
                  <Card key={item.domain} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline" className="font-mono">
                          {item.domain}
                        </Badge>
                        <span className="text-sm font-medium">{item.percentage}%</span>
                      </div>
                      <h4 className="font-medium mb-1">{item.name}</h4>
                      <p className="text-sm text-muted-foreground mb-3">
                        {item.annotatedFields} of {item.totalFields} fields annotated
                      </p>
                      <Progress value={item.percentage} className="h-2" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>CDASH Annotation Templates</CardTitle>
              <p className="text-sm text-muted-foreground">
                Pre-built annotation templates for common CRF domains
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {mockAnnotationTemplates.map((template) => (
                  <Card key={template.id} className="border">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{template.name}</CardTitle>
                        <Badge variant="secondary">{template.category}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        {template.description}
                      </p>
                      <Button size="sm" className="w-full">
                        Apply Template
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <FileText className="h-6 w-6 mb-2" />
                  <span className="text-sm">Field Annotations</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Settings className="h-6 w-6 mb-2" />
                  <span className="text-sm">Templates</span>
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <CheckCircle className="h-6 w-6 mb-2" />
                  <span className="text-sm">Validation</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate" className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Generate CDASH Forms</h3>
              <p className="text-sm text-clinical-slate">Select domains to generate standardized data collection forms</p>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <h4 className="font-medium text-clinical-text mb-3">Standard Domains</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {standardDomains.map((domain) => (
                    <div key={domain.code} className="flex items-center space-x-2 p-3 border rounded-lg">
                      <Checkbox
                        id={domain.code}
                        checked={selectedDomains.includes(domain.code)}
                        onCheckedChange={() => handleDomainToggle(domain.code)}
                      />
                      <div className="flex-1">
                        <label htmlFor={domain.code} className="text-sm font-medium cursor-pointer">
                          {domain.code} - {domain.name}
                        </label>
                        <p className="text-xs text-clinical-slate">{domain.class}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-sm text-clinical-slate">
                  {selectedDomains.length} domains selected
                </p>
                <Button
                  onClick={handleGenerateForms}
                  disabled={selectedDomains.length === 0 || generateFormsMutation.isPending}
                  className="clinical-btn-primary"
                >
                  {generateFormsMutation.isPending ? (
                    <>
                      <div className="animate-spin mr-2">
                        <Zap className="h-4 w-4" />
                      </div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Generate Forms
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Generation Status */}
          {generateFormsMutation.isPending && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="animate-spin mb-4">
                    <Zap className="h-8 w-8 text-clinical-blue mx-auto" />
                  </div>
                  <h4 className="font-medium text-clinical-text mb-2">Generating CDASH Forms</h4>
                  <p className="text-sm text-clinical-slate">
                    AI is creating standardized forms with proper annotations and validation rules...
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="manage" className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-clinical-text">Manage CDASH Forms</h3>
              <p className="text-sm text-clinical-slate">Review, edit, and customize your generated forms</p>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin mb-4">
                    <Clock className="h-8 w-8 text-clinical-blue mx-auto" />
                  </div>
                  <p className="text-clinical-slate">Loading forms...</p>
                </div>
              ) : forms && forms.length > 0 ? (
                <div className="space-y-4">
                  {forms.map((form: any) => {
                    const status = getFormStatus(form.status);
                    const StatusIcon = status.icon;
                    
                    return (
                      <Card key={form.id} className={`transition-all ${
                        selectedForm === form.id ? "ring-2 ring-clinical-blue" : ""
                      }`}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status.bgColor}`}>
                                <StatusIcon className="h-5 w-5 text-white" />
                              </div>
                              <div>
                                <h4 className="font-medium text-clinical-text">
                                  {form.formName} ({form.domain})
                                </h4>
                                <p className="text-sm text-clinical-slate">
                                  Version {form.version} • {form.generatedFields?.length || 0} fields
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
                                onClick={() => setSelectedForm(form.id)}
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={form.status !== "generated"}
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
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
                  <FileText className="h-12 w-12 text-clinical-slate mx-auto mb-4" />
                  <p className="text-clinical-text font-medium">No forms generated yet</p>
                  <p className="text-sm text-clinical-slate mb-4">
                    Generate your first CDASH forms from the Generate tab
                  </p>
                  <Button variant="outline" className="clinical-btn-secondary">
                    Generate Forms
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form Details */}
          {selectedForm && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-clinical-text">Form Details</h3>
              </CardHeader>
              <CardContent>
                {(() => {
                  const form = forms?.find((f: any) => f.id === selectedForm);
                  if (!form) return null;

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Form Name</p>
                          <p className="text-sm text-clinical-slate">{form.formName}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Domain</p>
                          <p className="text-sm text-clinical-slate">{form.domain}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Version</p>
                          <p className="text-sm text-clinical-slate">{form.version}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-clinical-text">Status</p>
                          <Badge variant="outline" className={getFormStatus(form.status).color}>
                            {getFormStatus(form.status).label}
                          </Badge>
                        </div>
                      </div>

                      {form.generatedFields && (
                        <div>
                          <p className="text-sm font-medium text-clinical-text mb-2">Generated Fields</p>
                          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                            {form.generatedFields.map((field: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {field}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </main>
  );
}
