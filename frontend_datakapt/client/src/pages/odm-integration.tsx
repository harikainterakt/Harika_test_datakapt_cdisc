import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowRightLeft, 
  Database, 
  Cloud, 
  Settings, 
  Play, 
  Pause, 
  CheckCircle2,
  AlertCircle,
  XCircle,
  Upload,
  Download,
  RefreshCw,
  Zap,
  Globe,
  Lock,
  FileText,
  MapPin,
  Clock,
  Activity,
  Users,
  BarChart3,
  Shield,
  CheckCircle,
  AlertTriangle,
  X,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface EdmSystem {
  id: string;
  name: string;
  type: string;
  endpoint: string;
  version?: string;
  authType: string;
  isActive: boolean;
  lastSync?: string;
  createdAt: string;
}

interface OdmStudy {
  id: string;
  projectId: string;
  edmSystemId: string;
  studyOid: string;
  studyName: string;
  studyDescription?: string;
  protocolName?: string;
  studyStatus: string;
  lastImport?: string;
  lastExport?: string;
  syncStatus: string;
  createdAt: string;
}

interface OdmSyncHistory {
  id: string;
  studyId: string;
  syncType: string;
  direction: string;
  status: string;
  recordsProcessed: number;
  recordsSuccess: number;
  recordsError: number;
  errorLog?: string;
  syncDetails?: string;
  startTime: string;
  endTime?: string;
}

export default function OdmIntegrationPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("import");
  const [importType, setImportType] = useState("ODM_XML");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState<any>(null);
  const [selectedSystem, setSelectedSystem] = useState<EdmSystem | null>(null);
  const [connectionWizardOpen, setConnectionWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [newSystemData, setNewSystemData] = useState({
    name: "",
    type: "OPENCLINICA",
    endpoint: "",
    username: "",
    password: "",
    authType: "BASIC"
  });

  // Fetch EDM systems
  const { data: edmSystems, isLoading: systemsLoading } = useQuery<EdmSystem[]>({
    queryKey: ["/api/edm-systems"],
  });

  // Fetch ODM studies
  const { data: odmStudies, isLoading: studiesLoading } = useQuery<OdmStudy[]>({
    queryKey: ["/api/odm-studies"],
  });

  // Fetch sync history
  const { data: syncHistory, isLoading: historyLoading } = useQuery<OdmSyncHistory[]>({
    queryKey: ["/api/odm-sync-history"],
  });

  // Connection test mutation
  const testConnectionMutation = useMutation({
    mutationFn: async (systemData: any) => {
      return await apiRequest(`/api/edm-systems/test-connection`, {
        method: "POST",
        body: systemData
      });
    },
    onSuccess: () => {
      toast({
        title: "Connection Successful",
        description: "Successfully connected to EDC system",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Connection Failed", 
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create EDM system mutation
  const createSystemMutation = useMutation({
    mutationFn: async (systemData: any) => {
      return await apiRequest("/api/edm-systems", {
        method: "POST",
        body: systemData
      });
    },
    onSuccess: () => {
      toast({
        title: "System Added",
        description: "EDC system successfully configured",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/edm-systems"] });
      setConnectionWizardOpen(false);
      setWizardStep(1);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add System",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // ODM import mutation
  const importOdmMutation = useMutation({
    mutationFn: async ({ studyId, odmXml }: { studyId: string; odmXml: string }) => {
      return await apiRequest(`/api/odm-studies/${studyId}/import`, {
        method: "POST",
        body: { odmXml, mapToCdash: true, validateStructure: true }
      });
    },
    onSuccess: (data) => {
      toast({
        title: "ODM Import Successful",
        description: `Imported ${data.recordsSuccess} records successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/odm-studies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/odm-sync-history"] });
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Sync with EDC mutation
  const syncWithEdcMutation = useMutation({
    mutationFn: async ({ studyId, systemId }: { studyId: string; systemId: string }) => {
      return await apiRequest(`/api/odm-studies/${studyId}/sync`, {
        method: "POST",
        body: { edmSystemId: systemId }
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Sync Completed",
        description: `Synchronized ${data.recordsSuccess} records`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/odm-studies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/odm-sync-history"] });
    },
    onError: (error: any) => {
      toast({
        title: "Sync Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // File import mutation
  const fileImportMutation = useMutation({
    mutationFn: async ({ files, importType }: { files: File[]; importType: string }) => {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append(`files`, file);
      });
      formData.append('importType', importType);
      
      return await apiRequest("/api/odm-import/files", {
        method: "POST",
        body: formData
      });
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful",
        description: `Imported ${data.recordsSuccess} records successfully`,
      });
      setImportResults(data);
      queryClient.invalidateQueries({ queryKey: ["/api/odm-studies"] });
      queryClient.invalidateQueries({ queryKey: ["/api/odm-sync-history"] });
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleTestConnection = async () => {
    await testConnectionMutation.mutateAsync(newSystemData);
  };

  const handleCreateSystem = async () => {
    await createSystemMutation.mutateAsync(newSystemData);
  };

  const handleImportOdm = async (studyId: string, odmXml: string) => {
    await importOdmMutation.mutateAsync({ studyId, odmXml });
  };

  const handleSyncWithEdc = async (studyId: string, systemId: string) => {
    await syncWithEdcMutation.mutateAsync({ studyId, systemId });
  };

  const getSystemIcon = (type: string) => {
    switch (type) {
      case "OPENCLINICA":
        return <Database className="h-5 w-5 text-blue-600" />;
      case "MEDIDATA":
        return <Cloud className="h-5 w-5 text-purple-600" />;
      case "VEEVA":
        return <Shield className="h-5 w-5 text-green-600" />;
      case "ORACLE":
        return <Database className="h-5 w-5 text-red-600" />;
      default:
        return <Globe className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "SYNCED":
        return "bg-green-100 text-green-800";
      case "SYNCING":
        return "bg-blue-100 text-blue-800";
      case "ERROR":
        return "bg-red-100 text-red-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SYNCED":
        return <CheckCircle2 className="h-4 w-4" />;
      case "SYNCING":
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      case "ERROR":
        return <XCircle className="h-4 w-4" />;
      case "PENDING":
        return <Clock className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const ConnectionWizard = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">EDC Connection Wizard</h3>
        <Badge variant="outline">Step {wizardStep} of 4</Badge>
      </div>
      
      <Progress value={(wizardStep / 4) * 100} className="w-full" />

      {wizardStep === 1 && (
        <div className="space-y-4">
          <h4 className="font-medium">Step 1: Choose EDC System</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className={`cursor-pointer transition-all ${newSystemData.type === "OPENCLINICA" ? "ring-2 ring-blue-500" : ""}`}
                  onClick={() => setNewSystemData({...newSystemData, type: "OPENCLINICA"})}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Database className="h-8 w-8 text-blue-600" />
                  <div>
                    <h5 className="font-medium">OpenClinica</h5>
                    <p className="text-sm text-gray-600">Open source clinical trial platform</p>
                    <Badge className="mt-1 bg-green-100 text-green-800">Recommended</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className={`cursor-pointer transition-all ${newSystemData.type === "MEDIDATA" ? "ring-2 ring-purple-500" : ""}`}
                  onClick={() => setNewSystemData({...newSystemData, type: "MEDIDATA"})}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Cloud className="h-8 w-8 text-purple-600" />
                  <div>
                    <h5 className="font-medium">Medidata Rave</h5>
                    <p className="text-sm text-gray-600">Industry-leading EDC platform</p>
                    <Badge className="mt-1 bg-purple-100 text-purple-800">Enterprise</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setConnectionWizardOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setWizardStep(2)}>
              Next
            </Button>
          </div>
        </div>
      )}

      {wizardStep === 2 && (
        <div className="space-y-4">
          <h4 className="font-medium">Step 2: Connection Details</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="systemName">System Name</Label>
              <Input
                id="systemName"
                value={newSystemData.name}
                onChange={(e) => setNewSystemData({...newSystemData, name: e.target.value})}
                placeholder="e.g., Production OpenClinica"
              />
            </div>
            
            <div>
              <Label htmlFor="endpoint">Server URL</Label>
              <Input
                id="endpoint"
                value={newSystemData.endpoint}
                onChange={(e) => setNewSystemData({...newSystemData, endpoint: e.target.value})}
                placeholder="https://your-server.com"
              />
            </div>
            
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={newSystemData.username}
                onChange={(e) => setNewSystemData({...newSystemData, username: e.target.value})}
                placeholder="Your EDC username"
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={newSystemData.password}
                onChange={(e) => setNewSystemData({...newSystemData, password: e.target.value})}
                placeholder="Your EDC password"
              />
            </div>
          </div>

          <Alert>
            <Lock className="h-4 w-4" />
            <AlertDescription>
              Your credentials are encrypted and securely stored. They're only used for EDC integration.
            </AlertDescription>
          </Alert>
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setWizardStep(1)}>
              Back
            </Button>
            <Button onClick={handleTestConnection} disabled={testConnectionMutation.isPending}>
              {testConnectionMutation.isPending ? "Testing..." : "Test Connection"}
            </Button>
          </div>
        </div>
      )}

      {wizardStep === 3 && (
        <div className="space-y-4">
          <h4 className="font-medium">Step 3: Study Selection</h4>
          
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Connection successful! Select studies to import.
            </AlertDescription>
          </Alert>

          <div className="border rounded-lg p-4">
            <h5 className="font-medium mb-2">Available Studies:</h5>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">DEMO-001</p>
                  <p className="text-sm text-gray-600">Demonstration Study</p>
                </div>
                <Button size="sm" variant="outline">Select</Button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setWizardStep(2)}>
              Back
            </Button>
            <Button onClick={() => setWizardStep(4)}>
              Next
            </Button>
          </div>
        </div>
      )}

      {wizardStep === 4 && (
        <div className="space-y-4">
          <h4 className="font-medium">Step 4: Configure Sync</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Sync Frequency</Label>
              <Select defaultValue="manual">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="hourly">Every Hour</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Auto-mapping</Label>
              <Select defaultValue="enabled">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enabled">Enabled</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h5 className="font-medium text-blue-900">Ready to Connect!</h5>
            <p className="text-sm text-blue-800 mt-1">
              From {newSystemData.type} to CDISC-compliant data in 30 minutes
            </p>
          </div>
          
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setWizardStep(3)}>
              Back
            </Button>
            <Button onClick={handleCreateSystem} disabled={createSystemMutation.isPending}>
              {createSystemMutation.isPending ? "Creating..." : "Complete Setup"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ODM Integration</h1>
          <p className="text-gray-600 mt-1">
            Connect with EDC systems for seamless data flow and CDISC compliance
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setConnectionWizardOpen(true)}>
            <Zap className="h-4 w-4 mr-2" />
            Quick Connect
          </Button>
        </div>
      </div>

      {/* Connection Wizard Modal */}
      {connectionWizardOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <ConnectionWizard />
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="systems">EDC Systems</TabsTrigger>
          <TabsTrigger value="studies">Studies</TabsTrigger>
          <TabsTrigger value="sync">Sync History</TabsTrigger>
          <TabsTrigger value="mapping">Field Mapping</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Import EDC Data
              </CardTitle>
              <p className="text-sm text-gray-600">
                Import data from your EDC system when direct connections aren't available
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Import Type Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Import Format</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      importType === "ODM_XML" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setImportType("ODM_XML")}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <h4 className="font-medium">ODM XML</h4>
                    </div>
                    <p className="text-xs text-gray-600">Standard ODM format with metadata</p>
                  </div>
                  
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      importType === "CSV_DATA" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setImportType("CSV_DATA")}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Database className="h-5 w-5 text-green-600" />
                      <h4 className="font-medium">CSV Data</h4>
                    </div>
                    <p className="text-xs text-gray-600">Tabular data exports</p>
                  </div>
                  
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      importType === "EDC_EXPORT" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"
                    }`}
                    onClick={() => setImportType("EDC_EXPORT")}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Cloud className="h-5 w-5 text-purple-600" />
                      <h4 className="font-medium">EDC Export</h4>
                    </div>
                    <p className="text-xs text-gray-600">Various EDC formats</p>
                  </div>
                </div>
              </div>

              {/* File Upload Area */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Select Files</label>
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <div className="space-y-2">
                    <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-600">
                      Drag and drop your {importType === "ODM_XML" ? "ODM XML" : importType === "CSV_DATA" ? "CSV" : "EDC"} files here
                    </p>
                    <p className="text-xs text-gray-500">
                      Or click to browse files
                    </p>
                  </div>
                  <input 
                    id="file-input"
                    type="file" 
                    multiple 
                    className="hidden" 
                    accept={
                      importType === "ODM_XML" ? ".xml" : 
                      importType === "CSV_DATA" ? ".csv" : 
                      ".xml,.csv,.xlsx,.json"
                    }
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setSelectedFiles(files);
                    }}
                  />
                </div>
                
                {selectedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Selected Files:</p>
                    {selectedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">{file.name}</span>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          onClick={() => setSelectedFiles(files => files.filter((_, i) => i !== index))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Import Options */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Import Options</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm">Auto-map to CDASH fields</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" defaultChecked />
                      <span className="text-sm">Validate against CDISC rules</span>
                    </label>
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Skip duplicate records</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm">Generate Define-XML</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Import Actions */}
              <div className="flex items-center gap-3">
                <Button 
                  className="flex-1"
                  disabled={selectedFiles.length === 0 || fileImportMutation.isPending}
                  onClick={() => fileImportMutation.mutate({ files: selectedFiles, importType })}
                >
                  {fileImportMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Import Files
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={() => setSelectedFiles([])}>
                  Clear All
                </Button>
              </div>

              {/* Import Results */}
              {importResults && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Import Complete!</h4>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-green-600">Records Processed:</span>
                      <span className="font-medium ml-2">{importResults.recordsProcessed}</span>
                    </div>
                    <div>
                      <span className="text-green-600">Successful:</span>
                      <span className="font-medium ml-2">{importResults.recordsSuccess}</span>
                    </div>
                    <div>
                      <span className="text-green-600">Errors:</span>
                      <span className="font-medium ml-2">{importResults.recordsError}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Import Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Template Downloads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">ODM XML Template</h4>
                  <p className="text-sm text-gray-600 mb-3">Standard ODM structure with sample data</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">CSV Data Template</h4>
                  <p className="text-sm text-gray-600 mb-3">Subject data format with CDASH mapping</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Field Mapping Template</h4>
                  <p className="text-sm text-gray-600 mb-3">Custom field mapping configuration</p>
                  <Button size="sm" variant="outline" className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="systems" className="space-y-4">
          {/* Quick Import Section */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Upload className="h-5 w-5 text-blue-600" />
                Quick ODM Import
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <h4 className="font-medium">ODM XML</h4>
                  <p className="text-sm text-gray-600">Standard ODM format</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Database className="h-6 w-6 text-green-600" />
                  </div>
                  <h4 className="font-medium">CSV Data</h4>
                  <p className="text-sm text-gray-600">Tabular exports</p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Cloud className="h-6 w-6 text-purple-600" />
                  </div>
                  <h4 className="font-medium">EDC Export</h4>
                  <p className="text-sm text-gray-600">Various formats</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button className="flex-1">
                  <Upload className="h-4 w-4 mr-2" />
                  Import Files
                </Button>
                <Button variant="outline" className="flex-1">
                  <FileText className="h-4 w-4 mr-2" />
                  Sample Templates
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemsLoading ? (
              <div className="col-span-full text-center py-8">Loading systems...</div>
            ) : !edmSystems?.length ? (
              <div className="col-span-full text-center py-8">
                <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No EDC systems connected</p>
                <Button className="mt-4" onClick={() => setConnectionWizardOpen(true)}>
                  Connect First System
                </Button>
              </div>
            ) : (
              edmSystems?.map((system) => (
                <Card key={system.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getSystemIcon(system.type)}
                        <CardTitle className="text-lg">{system.name}</CardTitle>
                      </div>
                      <Badge variant={system.isActive ? "default" : "secondary"}>
                        {system.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium">{system.type}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Endpoint:</span>
                        <span className="font-medium truncate max-w-40">{system.endpoint}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Last Sync:</span>
                        <span className="font-medium">
                          {system.lastSync ? new Date(system.lastSync).toLocaleDateString() : "Never"}
                        </span>
                      </div>
                    </div>
                    
                    <Separator className="my-3" />
                    
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <RefreshCw className="h-4 w-4 mr-1" />
                        Sync Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="studies" className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            {studiesLoading ? (
              <div className="text-center py-8">Loading studies...</div>
            ) : !odmStudies?.length ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No studies imported yet</p>
                <p className="text-sm text-gray-500 mt-1">
                  Connect an EDC system to import studies
                </p>
              </div>
            ) : (
              odmStudies?.map((study) => (
                <Card key={study.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">{study.studyName}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{study.studyDescription}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(study.syncStatus)}>
                          {getStatusIcon(study.syncStatus)}
                          {study.syncStatus}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Study OID</p>
                        <p className="font-medium">{study.studyOid}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Protocol</p>
                        <p className="font-medium">{study.protocolName || "Not specified"}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p className="font-medium">{study.studyStatus}</p>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Last Import</p>
                        <p className="font-medium">
                          {study.lastImport ? new Date(study.lastImport).toLocaleString() : "Never"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Last Export</p>
                        <p className="font-medium">
                          {study.lastExport ? new Date(study.lastExport).toLocaleString() : "Never"}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mt-4">
                      <Button size="sm" variant="outline">
                        <Download className="h-4 w-4 mr-1" />
                        Import Data
                      </Button>
                      <Button size="sm" variant="outline">
                        <Upload className="h-4 w-4 mr-1" />
                        Export ODM
                      </Button>
                      <Button size="sm" variant="outline">
                        <ArrowRightLeft className="h-4 w-4 mr-1" />
                        Sync Now
                      </Button>
                      <Button size="sm" variant="outline">
                        <MapPin className="h-4 w-4 mr-1" />
                        View Mapping
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Synchronization History</CardTitle>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="text-center py-8">Loading sync history...</div>
              ) : !syncHistory?.length ? (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No sync history yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {syncHistory.map((sync) => (
                    <div key={sync.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(sync.status)}
                        <div>
                          <p className="font-medium">
                            {sync.syncType} - {sync.direction}
                          </p>
                          <p className="text-sm text-gray-600">{sync.syncDetails}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {sync.recordsSuccess}/{sync.recordsProcessed} records
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(sync.startTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mapping" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI-Powered Field Mapping</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Field mapping feature coming soon</p>
                <p className="text-sm text-gray-500 mt-1">
                  Automatic mapping from EDC fields to CDASH variables
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}