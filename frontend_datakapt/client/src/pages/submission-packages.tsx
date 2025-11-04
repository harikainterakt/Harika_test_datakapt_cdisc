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
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Package, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Download, 
  Upload,
  Settings,
  Shield,
  FileCheck,
  Building,
  Globe,
  Calendar,
  Users,
  Archive,
  BookOpen,
  Target,
  Zap,
  Play,
  Pause,
  Eye,
  Edit,
  Trash2,
  Copy,
  Filter,
  Search,
  RefreshCw,
  ExternalLink,
  CheckSquare,
  AlertTriangle,
  Info,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface SubmissionPackage {
  id: string;
  packageName: string;
  packageType: string;
  regulatoryAgency: string;
  submissionType: string;
  studyPhase: string;
  indication: string;
  status: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  submittedAt: string;
  approvedAt: string;
}

interface SubmissionDocument {
  id: string;
  packageId: string;
  documentName: string;
  documentType: string;
  fileSize: number;
  validationStatus: string;
  isRequired: boolean;
  generatedAt: string;
}

interface SubmissionValidation {
  id: string;
  packageId: string;
  validationType: string;
  validationRule: string;
  validationStatus: string;
  validationMessage: string;
  severity: string;
  entityType: string;
  createdAt: string;
  resolvedAt: string;
}

interface SubmissionTemplate {
  id: string;
  templateName: string;
  templateType: string;
  regulatoryAgency: string;
  submissionType: string;
  requiredDocuments: any;
  isActive: boolean;
  createdAt: string;
}

export default function SubmissionPackagesPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("packages");
  const [selectedPackage, setSelectedPackage] = useState<SubmissionPackage | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [packageForm, setPackageForm] = useState({
    packageName: '',
    packageType: 'IND',
    regulatoryAgency: 'FDA',
    submissionType: 'ORIGINAL',
    studyPhase: 'PHASE_1',
    indication: ''
  });

  // Fetch submission packages
  const { data: packages, isLoading: packagesLoading } = useQuery({
    queryKey: ["/api/submission-packages"],
    retry: false,
  });

  // Fetch submission documents
  const { data: documents, isLoading: documentsLoading } = useQuery({
    queryKey: ["/api/submission-documents"],
    retry: false,
  });

  // Fetch submission validations
  const { data: validations, isLoading: validationsLoading } = useQuery({
    queryKey: ["/api/submission-validations"],
    retry: false,
  });

  // Fetch submission templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/submission-templates"],
    retry: false,
  });

  // Fetch package statistics
  const { data: statistics, isLoading: statisticsLoading } = useQuery({
    queryKey: ["/api/submission-packages/statistics"],
    retry: false,
  });

  // Create submission package mutation
  const createPackageMutation = useMutation({
    mutationFn: async (packageData: any) => {
      return await apiRequest("/api/submission-packages", {
        method: "POST",
        body: packageData
      });
    },
    onSuccess: () => {
      toast({
        title: "Package Created",
        description: "Submission package has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/submission-packages"] });
      setShowCreateDialog(false);
      setPackageForm({
        packageName: '',
        packageType: 'IND',
        regulatoryAgency: 'FDA',
        submissionType: 'ORIGINAL',
        studyPhase: 'PHASE_1',
        indication: ''
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Generate package mutation
  const generatePackageMutation = useMutation({
    mutationFn: async (packageId: string) => {
      return await apiRequest(`/api/submission-packages/${packageId}/generate`, {
        method: "POST"
      });
    },
    onSuccess: () => {
      toast({
        title: "Generation Started",
        description: "Package generation has been started",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/submission-packages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Validate package mutation
  const validatePackageMutation = useMutation({
    mutationFn: async (packageId: string) => {
      return await apiRequest(`/api/submission-packages/${packageId}/validate`, {
        method: "POST"
      });
    },
    onSuccess: () => {
      toast({
        title: "Validation Started",
        description: "Package validation has been started",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/submission-validations"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Submit package mutation
  const submitPackageMutation = useMutation({
    mutationFn: async (packageId: string) => {
      return await apiRequest(`/api/submission-packages/${packageId}/submit`, {
        method: "POST"
      });
    },
    onSuccess: () => {
      toast({
        title: "Package Submitted",
        description: "Package has been submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/submission-packages"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-purple-100 text-purple-800';
      case 'generating':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'submitted':
        return <Upload className="h-4 w-4 text-blue-600" />;
      case 'ready':
        return <Package className="h-4 w-4 text-purple-600" />;
      case 'generating':
        return <RefreshCw className="h-4 w-4 text-yellow-600 animate-spin" />;
      case 'draft':
        return <Edit className="h-4 w-4 text-gray-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'error':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      case 'info':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'info':
        return <Info className="h-4 w-4 text-blue-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  const handleCreatePackage = () => {
    createPackageMutation.mutate(packageForm);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Regulatory Submission Packages</h1>
          <p className="text-gray-600">Generate and manage regulatory submission packages</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Package className="h-4 w-4 mr-2" />
                New Package
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Submission Package</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Package Name</Label>
                    <Input
                      value={packageForm.packageName}
                      onChange={(e) => setPackageForm(prev => ({ ...prev, packageName: e.target.value }))}
                      placeholder="Enter package name"
                    />
                  </div>
                  <div>
                    <Label>Package Type</Label>
                    <Select value={packageForm.packageType} onValueChange={(value) => setPackageForm(prev => ({ ...prev, packageType: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="IND">IND - Investigational New Drug</SelectItem>
                        <SelectItem value="NDA">NDA - New Drug Application</SelectItem>
                        <SelectItem value="BLA">BLA - Biologics License Application</SelectItem>
                        <SelectItem value="ANDA">ANDA - Abbreviated New Drug Application</SelectItem>
                        <SelectItem value="510K">510(k) - Premarket Notification</SelectItem>
                        <SelectItem value="PMA">PMA - Premarket Approval</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Regulatory Agency</Label>
                    <Select value={packageForm.regulatoryAgency} onValueChange={(value) => setPackageForm(prev => ({ ...prev, regulatoryAgency: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FDA">FDA - Food and Drug Administration</SelectItem>
                        <SelectItem value="EMA">EMA - European Medicines Agency</SelectItem>
                        <SelectItem value="PMDA">PMDA - Pharmaceuticals and Medical Devices Agency</SelectItem>
                        <SelectItem value="HC">HC - Health Canada</SelectItem>
                        <SelectItem value="TGA">TGA - Therapeutic Goods Administration</SelectItem>
                        <SelectItem value="NMPA">NMPA - National Medical Products Administration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Submission Type</Label>
                    <Select value={packageForm.submissionType} onValueChange={(value) => setPackageForm(prev => ({ ...prev, submissionType: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ORIGINAL">Original Submission</SelectItem>
                        <SelectItem value="AMENDMENT">Amendment</SelectItem>
                        <SelectItem value="RESPONSE">Response to Query</SelectItem>
                        <SelectItem value="RESUBMISSION">Resubmission</SelectItem>
                        <SelectItem value="SUPPLEMENT">Supplement</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Study Phase</Label>
                    <Select value={packageForm.studyPhase} onValueChange={(value) => setPackageForm(prev => ({ ...prev, studyPhase: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PRECLINICAL">Preclinical</SelectItem>
                        <SelectItem value="PHASE_1">Phase I</SelectItem>
                        <SelectItem value="PHASE_2">Phase II</SelectItem>
                        <SelectItem value="PHASE_3">Phase III</SelectItem>
                        <SelectItem value="PHASE_4">Phase IV</SelectItem>
                        <SelectItem value="BIOEQUIVALENCE">Bioequivalence</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Indication</Label>
                    <Input
                      value={packageForm.indication}
                      onChange={(e) => setPackageForm(prev => ({ ...prev, indication: e.target.value }))}
                      placeholder="Enter indication"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateDialog(false)}>Cancel</Button>
                  <Button onClick={handleCreatePackage} disabled={createPackageMutation.isPending}>
                    {createPackageMutation.isPending ? 'Creating...' : 'Create Package'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="packages">Packages</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="packages" className="space-y-6">
          {/* Statistics Dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="text-2xl font-bold">{statistics?.total || 0}</p>
                  </div>
                  <Package className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Draft</p>
                    <p className="text-2xl font-bold">{statistics?.draft || 0}</p>
                  </div>
                  <Edit className="h-8 w-8 text-gray-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Ready</p>
                    <p className="text-2xl font-bold">{statistics?.ready || 0}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Submitted</p>
                    <p className="text-2xl font-bold">{statistics?.submitted || 0}</p>
                  </div>
                  <Upload className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Approved</p>
                    <p className="text-2xl font-bold">{statistics?.approved || 0}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Generating</p>
                    <p className="text-2xl font-bold">{statistics?.generating || 0}</p>
                  </div>
                  <RefreshCw className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {packagesLoading ? (
              <div className="col-span-full text-center py-8">Loading packages...</div>
            ) : !packages?.length ? (
              <div className="col-span-full text-center py-8 text-gray-600">
                No submission packages created yet
              </div>
            ) : (
              packages?.map((pkg: SubmissionPackage) => (
                <Card key={pkg.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{pkg.packageName}</CardTitle>
                      <Badge className={getStatusColor(pkg.status)}>
                        {getStatusIcon(pkg.status)}
                        <span className="ml-1">{pkg.status}</span>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium">{pkg.packageType}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Agency:</span>
                        <span className="font-medium">{pkg.regulatoryAgency}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Phase:</span>
                        <span className="font-medium">{pkg.studyPhase}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Version:</span>
                        <span className="font-medium">{pkg.version}</span>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex items-center gap-2">
                      {pkg.status === 'DRAFT' && (
                        <Button
                          size="sm"
                          onClick={() => generatePackageMutation.mutate(pkg.id)}
                          disabled={generatePackageMutation.isPending}
                        >
                          <Play className="h-3 w-3 mr-1" />
                          Generate
                        </Button>
                      )}
                      {pkg.status === 'READY' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => validatePackageMutation.mutate(pkg.id)}
                            disabled={validatePackageMutation.isPending}
                          >
                            <Shield className="h-3 w-3 mr-1" />
                            Validate
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => submitPackageMutation.mutate(pkg.id)}
                            disabled={submitPackageMutation.isPending}
                          >
                            <Upload className="h-3 w-3 mr-1" />
                            Submit
                          </Button>
                        </>
                      )}
                      {pkg.status === 'GENERATING' && (
                        <Button size="sm" disabled>
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          Generating...
                        </Button>
                      )}
                      {pkg.status === 'SUBMITTED' && (
                        <Badge className="bg-blue-100 text-blue-800">
                          <Upload className="h-3 w-3 mr-1" />
                          Submitted
                        </Badge>
                      )}
                      {pkg.status === 'APPROVED' && (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Approved
                        </Badge>
                      )}
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Package Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Generated</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documentsLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading documents...
                      </TableCell>
                    </TableRow>
                  ) : !documents?.length ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-600">
                        No documents generated yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    documents?.map((doc: SubmissionDocument) => (
                      <TableRow key={doc.id}>
                        <TableCell className="font-medium">{doc.documentName}</TableCell>
                        <TableCell>{doc.documentType}</TableCell>
                        <TableCell>{Math.round(doc.fileSize / 1024)} KB</TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(doc.validationStatus)}>
                            {doc.validationStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {doc.isRequired ? (
                            <CheckSquare className="h-4 w-4 text-green-600" />
                          ) : (
                            <X className="h-4 w-4 text-gray-400" />
                          )}
                        </TableCell>
                        <TableCell>{new Date(doc.generatedAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="outline">
                              <Download className="h-3 w-3" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <Eye className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Validation Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {validationsLoading ? (
                  <div className="text-center py-8">Loading validations...</div>
                ) : !validations?.length ? (
                  <div className="text-center py-8 text-gray-600">
                    No validation results yet
                  </div>
                ) : (
                  validations?.map((validation: SubmissionValidation) => (
                    <div key={validation.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getSeverityIcon(validation.severity)}
                          <span className="font-medium">{validation.validationRule}</span>
                        </div>
                        <Badge className={getStatusColor(validation.validationStatus)}>
                          {validation.validationStatus}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{validation.validationMessage}</p>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Type: {validation.validationType}</span>
                        <span>Entity: {validation.entityType}</span>
                        <span>Created: {new Date(validation.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {templatesLoading ? (
              <div className="col-span-full text-center py-8">Loading templates...</div>
            ) : !templates?.length ? (
              <div className="col-span-full text-center py-8 text-gray-600">
                No submission templates available yet
              </div>
            ) : (
              templates?.map((template: SubmissionTemplate) => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{template.templateName}</CardTitle>
                      <Badge variant={template.isActive ? "default" : "secondary"}>
                        {template.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Type:</span>
                        <span className="font-medium">{template.templateType}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Agency:</span>
                        <span className="font-medium">{template.regulatoryAgency}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Submission:</span>
                        <span className="font-medium">{template.submissionType}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Documents:</span>
                        <span className="font-medium">{template.requiredDocuments?.length || 0}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <Button size="sm">
                        <Copy className="h-3 w-3 mr-1" />
                        Use Template
                      </Button>
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}