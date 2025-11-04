import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import EducationalTooltip from "@/components/educational-tooltip";
import { 
  FileText, 
  Download, 
  Upload, 
  Settings, 
  CheckCircle,
  AlertCircle,
  Clock,
  Code,
  Database,
  Eye,
  Edit,
  Trash2,
  Plus,
  RefreshCw
} from "lucide-react";

const mockProject = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Study ABC-123",
  description: "Phase II Oncology Trial - Define-XML Generation",
  phase: "II",
  therapeuticArea: "Oncology",
  status: "active"
};

const mockDefineSummary = {
  version: "2.1.0",
  lastGenerated: "2024-01-15T10:30:00Z",
  totalDatasets: 12,
  totalVariables: 247,
  validationStatus: "passed",
  fileSize: "2.3 MB"
};

const mockDatasets = [
  {
    id: "dm",
    name: "Demographics",
    label: "Demographics",
    domain: "DM",
    structure: "One record per subject",
    class: "SPECIAL PURPOSE",
    variables: 12,
    records: 150,
    status: "complete"
  },
  {
    id: "vs",
    name: "Vital Signs", 
    label: "Vital Signs",
    domain: "VS",
    structure: "One record per vital sign measurement per timepoint per subject",
    class: "FINDINGS",
    variables: 18,
    records: 3420,
    status: "complete"
  },
  {
    id: "ae",
    name: "Adverse Events",
    label: "Adverse Events", 
    domain: "AE",
    structure: "One record per adverse event per subject",
    class: "EVENTS",
    variables: 22,
    records: 245,
    status: "in-progress"
  },
  {
    id: "cm",
    name: "Concomitant Medications",
    label: "Concomitant Medications",
    domain: "CM", 
    structure: "One record per concomitant medication per subject",
    class: "INTERVENTIONS",
    variables: 16,
    records: 892,
    status: "pending"
  }
];

const mockVariables = [
  {
    id: "usubjid",
    name: "USUBJID",
    label: "Unique Subject Identifier",
    dataType: "text",
    length: 200,
    mandatory: true,
    role: "Identifier",
    codeList: null,
    origin: "Assigned"
  },
  {
    id: "subjid", 
    name: "SUBJID",
    label: "Subject Identifier for the Study",
    dataType: "text",
    length: 50,
    mandatory: true,
    role: "Topic",
    codeList: null,
    origin: "Assigned"
  },
  {
    id: "rfstdtc",
    name: "RFSTDTC",
    label: "Subject Reference Start Date/Time",
    dataType: "datetime",
    length: null,
    mandatory: false,
    role: "Qualifier",
    codeList: null,
    origin: "Derived"
  }
];

const mockCodeLists = [
  {
    id: "sex",
    name: "Sex",
    dataType: "text",
    terms: [
      { code: "M", decode: "Male" },
      { code: "F", decode: "Female" }
    ]
  },
  {
    id: "race",
    name: "Race",
    dataType: "text", 
    terms: [
      { code: "WHITE", decode: "White" },
      { code: "BLACK OR AFRICAN AMERICAN", decode: "Black or African American" },
      { code: "ASIAN", decode: "Asian" },
      { code: "OTHER", decode: "Other" }
    ]
  }
];

export default function DefineXml() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedDataset, setSelectedDataset] = useState<string | null>(null);
  const [showCodeLists, setShowCodeLists] = useState(false);

  const selectedDatasetData = mockDatasets.find(d => d.id === selectedDataset);

  const generateDefineXml = useMutation({
    mutationFn: async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      return { success: true, fileUrl: "/downloads/define.xml" };
    },
  });

  const handleGenerateDefine = () => {
    generateDefineXml.mutate();
  };

  const handleDatasetSelect = (datasetId: string) => {
    setSelectedDataset(datasetId);
    setActiveTab("datasets");
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Define-XML</h1>
            <p className="text-muted-foreground mt-2">
              Generate comprehensive metadata documentation for your clinical datasets
            </p>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="outline"
              disabled={generateDefineXml.isPending}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button 
              onClick={handleGenerateDefine}
              disabled={generateDefineXml.isPending}
            >
              {generateDefineXml.isPending ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Download className="h-4 w-4 mr-2" />
              )}
              Generate Define-XML
            </Button>
          </div>
        </div>
      </div>

      {/* Project Status */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Project: {mockProject.name}</span>
                <EducationalTooltip concept="Define-XML" />
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {mockProject.description}
              </p>
            </div>
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              {mockProject.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{mockDefineSummary.totalDatasets}</div>
              <div className="text-sm text-muted-foreground">Datasets</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{mockDefineSummary.totalVariables}</div>
              <div className="text-sm text-muted-foreground">Variables</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {mockDefineSummary.validationStatus === "passed" ? "✓" : "✗"}
              </div>
              <div className="text-sm text-muted-foreground">Validation</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{mockDefineSummary.fileSize}</div>
              <div className="text-sm text-muted-foreground">Est. File Size</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Define-XML Configuration</h3>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="datasets">Datasets</TabsTrigger>
              <TabsTrigger value="variables">Variables</TabsTrigger>
              <TabsTrigger value="codelists">Code Lists</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Define-XML Status</h3>
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    All datasets are ready for Define-XML generation. Last generated on{" "}
                    {new Date(mockDefineSummary.lastGenerated).toLocaleDateString()}.
                  </AlertDescription>
                </Alert>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Dataset Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {mockDatasets.map((dataset) => (
                        <div key={dataset.id} className="flex items-center space-x-4">
                          <div className="w-4 h-4">
                            {dataset.status === "complete" ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : dataset.status === "in-progress" ? (
                              <AlertCircle className="h-4 w-4 text-blue-500" />
                            ) : (
                              <Clock className="h-4 w-4 text-gray-500" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{dataset.name} ({dataset.domain})</div>
                            <div className="text-sm text-muted-foreground">
                              {dataset.variables} variables • {dataset.records} records
                            </div>
                          </div>
                          <Badge 
                            variant={dataset.status === "complete" ? "default" : "secondary"}
                            className={dataset.status === "complete" ? "bg-green-100 text-green-700" : ""}
                          >
                            {dataset.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Generation Options</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="define-version">Define-XML Version</Label>
                        <Select defaultValue="2.1.0">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2.1.0">Version 2.1.0</SelectItem>
                            <SelectItem value="2.0.0">Version 2.0.0</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="stylesheet">Include Stylesheet</Label>
                        <Select defaultValue="yes">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="yes">Yes</SelectItem>
                            <SelectItem value="no">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="validation">Validation Level</Label>
                        <Select defaultValue="strict">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="strict">Strict</SelectItem>
                            <SelectItem value="relaxed">Relaxed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="datasets">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Dataset Definitions</h3>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Dataset
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {mockDatasets.map((dataset) => (
                  <Card key={dataset.id} className="cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Database className="h-5 w-5 text-blue-500" />
                          <div>
                            <CardTitle className="text-base">{dataset.name} ({dataset.domain})</CardTitle>
                            <p className="text-sm text-muted-foreground">{dataset.label}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{dataset.class}</Badge>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="text-sm">
                          <strong>Structure:</strong> {dataset.structure}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span>{dataset.variables} variables</span>
                          <span>•</span>
                          <span>{dataset.records} records</span>
                          <span>•</span>
                          <span className="capitalize">{dataset.status}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="variables">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Variable Definitions</h3>
                <div className="flex space-x-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Datasets</SelectItem>
                      <SelectItem value="dm">Demographics</SelectItem>
                      <SelectItem value="vs">Vital Signs</SelectItem>
                      <SelectItem value="ae">Adverse Events</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Variable
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                {mockVariables.map((variable) => (
                  <Card key={variable.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <Badge variant="outline" className="font-mono">
                              {variable.name}
                            </Badge>
                            <span className="font-medium">{variable.label}</span>
                            {variable.mandatory && (
                              <Badge variant="destructive" className="text-xs">
                                Required
                              </Badge>
                            )}
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                            <div>
                              <strong>Type:</strong> {variable.dataType}
                            </div>
                            <div>
                              <strong>Length:</strong> {variable.length || "N/A"}
                            </div>
                            <div>
                              <strong>Role:</strong> {variable.role}
                            </div>
                            <div>
                              <strong>Origin:</strong> {variable.origin}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="codelists">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Code Lists</h3>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Code List
                </Button>
              </div>

              <div className="space-y-4">
                {mockCodeLists.map((codeList) => (
                  <Card key={codeList.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">{codeList.name}</CardTitle>
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">{codeList.dataType}</Badge>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {codeList.terms.map((term, index) => (
                          <div key={index} className="flex items-center space-x-4 text-sm">
                            <Badge variant="outline" className="font-mono">
                              {term.code}
                            </Badge>
                            <span>{term.decode}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}