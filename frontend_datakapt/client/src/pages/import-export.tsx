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
import { 
  Upload, 
  Download, 
  FileText, 
  Database, 
  Settings, 
  Play, 
  Pause, 
  StopCircle, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  FileCode, 
  Table as TableIcon,
  FileSpreadsheet,
  FileJson,
  FileType,
  ArrowRight,
  RotateCcw,
  Filter,
  Zap,
  Copy,
  Trash2,
  Edit,
  Eye,
  MapPin,
  Target,
  Workflow,
  PieChart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ImportJob {
  id: string;
  jobName: string;
  importType: string;
  sourceFormat: string;
  targetFormat: string;
  status: string;
  progressPercentage: number;
  totalRecords: number;
  processedRecords: number;
  errorCount: number;
  createdAt: string;
  startedAt: string;
  completedAt: string;
}

interface ExportJob {
  id: string;
  jobName: string;
  exportType: string;
  sourceFormat: string;
  targetFormat: string;
  status: string;
  progressPercentage: number;
  totalRecords: number;
  processedRecords: number;
  createdAt: string;
  startedAt: string;
  completedAt: string;
}

interface DataMapping {
  id: string;
  mappingName: string;
  mappingType: string;
  sourceSchema: any;
  targetSchema: any;
  fieldMappings: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TransformationTemplate {
  id: string;
  templateName: string;
  templateType: string;
  description: string;
  sourceFormat: string;
  targetFormat: string;
  transformationConfig: any;
  isPublic: boolean;
  createdAt: string;
}

export default function ImportExportPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("import");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importOptions, setImportOptions] = useState({
    autoMapping: true,
    validateOnImport: true,
    skipErrors: false,
    batchSize: 1000
  });
  const [exportOptions, setExportOptions] = useState({
    includeMetadata: true,
    formatOutput: true,
    compressOutput: false,
    splitFiles: false
  });

  // Fetch import jobs
  const { data: importJobs, isLoading: importJobsLoading } = useQuery({
    queryKey: ["/api/import-jobs"],
    retry: false,
  });

  // Fetch export jobs
  const { data: exportJobs, isLoading: exportJobsLoading } = useQuery({
    queryKey: ["/api/export-jobs"],
    retry: false,
  });

  // Fetch data mappings
  const { data: dataMappings, isLoading: mappingsLoading } = useQuery({
    queryKey: ["/api/data-mappings"],
    retry: false,
  });

  // Fetch transformation templates
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/transformation-templates"],
    retry: false,
  });

  // Create import job mutation
  const createImportJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      const formData = new FormData();
      if (selectedFile) {
        formData.append('file', selectedFile);
      }
      formData.append('jobData', JSON.stringify(jobData));
      
      return await apiRequest("/api/import-jobs", {
        method: "POST",
        body: formData,
        headers: {} // Let browser set content-type for FormData
      });
    },
    onSuccess: () => {
      toast({
        title: "Import Started",
        description: "Import job has been created and started",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/import-jobs"] });
      setSelectedFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create export job mutation
  const createExportJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      return await apiRequest("/api/export-jobs", {
        method: "POST",
        body: jobData
      });
    },
    onSuccess: () => {
      toast({
        title: "Export Started",
        description: "Export job has been created and started",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/export-jobs"] });
    },
    onError: (error: any) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create data mapping mutation
  const createMappingMutation = useMutation({
    mutationFn: async (mappingData: any) => {
      return await apiRequest("/api/data-mappings", {
        method: "POST",
        body: mappingData
      });
    },
    onSuccess: () => {
      toast({
        title: "Mapping Created",
        description: "Data mapping has been created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/data-mappings"] });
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
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'running':
        return <Play className="h-4 w-4 text-blue-600" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'csv':
        return <FileSpreadsheet className="h-4 w-4" />;
      case 'json':
        return <FileJson className="h-4 w-4" />;
      case 'xml':
        return <FileCode className="h-4 w-4" />;
      case 'sas':
        return <Database className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const startImportJob = () => {
    if (!selectedFile) {
      toast({
        title: "No File Selected",
        description: "Please select a file to import",
        variant: "destructive",
      });
      return;
    }

    const jobData = {
      jobName: `Import ${selectedFile.name}`,
      importType: "BULK_IMPORT",
      sourceFormat: selectedFile.type.includes('csv') ? 'CSV' : 
                   selectedFile.type.includes('json') ? 'JSON' : 
                   selectedFile.type.includes('xml') ? 'XML' : 'UNKNOWN',
      targetFormat: "CDISC_SDTM",
      importOptions
    };

    createImportJobMutation.mutate(jobData);
  };

  const startExportJob = (exportType: string, targetFormat: string) => {
    const jobData = {
      jobName: `Export ${exportType} to ${targetFormat}`,
      exportType,
      sourceFormat: "CDISC_SDTM",
      targetFormat,
      exportOptions
    };

    createExportJobMutation.mutate(jobData);
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Advanced Import/Export</h1>
          <p className="text-gray-600">Import data from various sources and export to multiple formats</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Zap className="h-4 w-4 mr-2" />
            New Template
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="export">Export Data</TabsTrigger>
          <TabsTrigger value="mappings">Data Mappings</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="file-upload">Select File</Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".csv,.json,.xml,.xls,.xlsx"
                    onChange={handleFileSelect}
                    className="mt-1"
                  />
                  {selectedFile && (
                    <div className="mt-2 p-2 bg-gray-50 rounded flex items-center gap-2">
                      {getFormatIcon(selectedFile.type)}
                      <span className="text-sm">{selectedFile.name}</span>
                      <span className="text-xs text-gray-500">
                        ({Math.round(selectedFile.size / 1024)} KB)
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Source Format</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Auto-detect" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="csv">CSV</SelectItem>
                        <SelectItem value="json">JSON</SelectItem>
                        <SelectItem value="xml">XML</SelectItem>
                        <SelectItem value="excel">Excel</SelectItem>
                        <SelectItem value="sas">SAS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Target Format</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="CDISC SDTM" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sdtm">CDISC SDTM</SelectItem>
                        <SelectItem value="adam">CDISC ADaM</SelectItem>
                        <SelectItem value="send">CDISC SEND</SelectItem>
                        <SelectItem value="cdash">CDISC CDASH</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Import Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Auto-mapping</span>
                      <Switch
                        checked={importOptions.autoMapping}
                        onCheckedChange={(checked) => 
                          setImportOptions(prev => ({ ...prev, autoMapping: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Validate on import</span>
                      <Switch
                        checked={importOptions.validateOnImport}
                        onCheckedChange={(checked) => 
                          setImportOptions(prev => ({ ...prev, validateOnImport: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Skip errors</span>
                      <Switch
                        checked={importOptions.skipErrors}
                        onCheckedChange={(checked) => 
                          setImportOptions(prev => ({ ...prev, skipErrors: checked }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={startImportJob}
                  disabled={!selectedFile || createImportJobMutation.isPending}
                  className="w-full"
                >
                  {createImportJobMutation.isPending ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Starting Import...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Import
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Import Jobs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {importJobsLoading ? (
                      <div className="text-center py-8">Loading jobs...</div>
                    ) : !importJobs?.length ? (
                      <div className="text-center py-8 text-gray-600">
                        No import jobs yet
                      </div>
                    ) : (
                      importJobs?.map((job: ImportJob) => (
                        <div key={job.id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(job.status)}
                              <span className="font-medium">{job.jobName}</span>
                            </div>
                            <Badge className={getStatusColor(job.status)}>
                              {job.status}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              {getFormatIcon(job.sourceFormat)}
                              <span>{job.sourceFormat}</span>
                            </div>
                            <ArrowRight className="h-3 w-3" />
                            <div className="flex items-center gap-1">
                              {getFormatIcon(job.targetFormat)}
                              <span>{job.targetFormat}</span>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span>Progress</span>
                              <span>{job.progressPercentage}%</span>
                            </div>
                            <Progress value={job.progressPercentage} className="h-2" />
                            <div className="flex items-center justify-between text-xs text-gray-500">
                              <span>{job.processedRecords} / {job.totalRecords} records</span>
                              {job.errorCount > 0 && (
                                <span className="text-red-600">{job.errorCount} errors</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="export" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Quick Export
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button 
                    onClick={() => startExportJob('SDTM_DOMAINS', 'CSV')}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export SDTM to CSV
                  </Button>
                  <Button 
                    onClick={() => startExportJob('ADAM_DATASETS', 'SAS')}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Database className="h-4 w-4 mr-2" />
                    Export ADaM to SAS
                  </Button>
                  <Button 
                    onClick={() => startExportJob('SEND_DATA', 'XML')}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <FileCode className="h-4 w-4 mr-2" />
                    Export SEND to XML
                  </Button>
                  <Button 
                    onClick={() => startExportJob('DEFINE_XML', 'XML')}
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Export Define-XML
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Export Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Include metadata</span>
                    <Switch
                      checked={exportOptions.includeMetadata}
                      onCheckedChange={(checked) => 
                        setExportOptions(prev => ({ ...prev, includeMetadata: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Format output</span>
                    <Switch
                      checked={exportOptions.formatOutput}
                      onCheckedChange={(checked) => 
                        setExportOptions(prev => ({ ...prev, formatOutput: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compress output</span>
                    <Switch
                      checked={exportOptions.compressOutput}
                      onCheckedChange={(checked) => 
                        setExportOptions(prev => ({ ...prev, compressOutput: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Split large files</span>
                    <Switch
                      checked={exportOptions.splitFiles}
                      onCheckedChange={(checked) => 
                        setExportOptions(prev => ({ ...prev, splitFiles: checked }))
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  Export Jobs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {exportJobsLoading ? (
                      <div className="text-center py-8">Loading jobs...</div>
                    ) : !exportJobs?.length ? (
                      <div className="text-center py-8 text-gray-600">
                        No export jobs yet
                      </div>
                    ) : (
                      exportJobs?.map((job: ExportJob) => (
                        <div key={job.id} className="border rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(job.status)}
                              <span className="font-medium text-sm">{job.jobName}</span>
                            </div>
                            <Badge className={getStatusColor(job.status)}>
                              {job.status}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <Progress value={job.progressPercentage} className="h-2" />
                            <div className="text-xs text-gray-500">
                              {job.processedRecords} / {job.totalRecords} records
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="mappings" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Data Mappings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mappingsLoading ? (
                    <div className="text-center py-8">Loading mappings...</div>
                  ) : !dataMappings?.length ? (
                    <div className="text-center py-8 text-gray-600">
                      No data mappings created yet
                    </div>
                  ) : (
                    dataMappings?.map((mapping: DataMapping) => (
                      <div key={mapping.id} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{mapping.mappingName}</h4>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">{mapping.mappingType}</Badge>
                            <Switch checked={mapping.isActive} />
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          Last updated: {new Date(mapping.updatedAt).toLocaleString()}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button size="sm" variant="outline">
                            <Copy className="h-3 w-3 mr-1" />
                            Duplicate
                          </Button>
                          <Button size="sm" variant="outline">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Create New Mapping
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Mapping Name</Label>
                  <Input placeholder="Enter mapping name" />
                </div>
                <div>
                  <Label>Mapping Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="source_to_sdtm">Source to SDTM</SelectItem>
                      <SelectItem value="sdtm_to_adam">SDTM to ADaM</SelectItem>
                      <SelectItem value="send_mapping">SEND Mapping</SelectItem>
                      <SelectItem value="custom">Custom Mapping</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Describe the mapping purpose" rows={3} />
                </div>
                <Button className="w-full">
                  <MapPin className="h-4 w-4 mr-2" />
                  Create Mapping
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {templatesLoading ? (
              <div className="col-span-full text-center py-8">Loading templates...</div>
            ) : !templates?.length ? (
              <div className="col-span-full text-center py-8 text-gray-600">
                No templates available yet
              </div>
            ) : (
              templates?.map((template: TransformationTemplate) => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{template.templateName}</CardTitle>
                      <Badge variant={template.isPublic ? "default" : "secondary"}>
                        {template.isPublic ? "Public" : "Private"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {getFormatIcon(template.sourceFormat)}
                        <span className="text-sm">{template.sourceFormat}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                      <div className="flex items-center gap-2">
                        {getFormatIcon(template.targetFormat)}
                        <span className="text-sm">{template.targetFormat}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                      <Button size="sm">
                        <Copy className="h-3 w-3 mr-1" />
                        Use Template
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