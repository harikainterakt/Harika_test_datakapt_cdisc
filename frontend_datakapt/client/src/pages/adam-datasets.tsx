import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { PlayCircle, Database, Settings, CheckCircle, AlertCircle, Clock, Plus, Eye, Download } from "lucide-react";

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

interface GenerationLog {
  startTime: string;
  status: string;
  steps: Array<{
    step: string;
    status: string;
    timestamp: string;
  }>;
  recordsGenerated: number;
  endTime: string;
}

export default function AdamDatasets() {
  // Using the default test project ID for now
  const projectId = "550e8400-e29b-41d4-a716-446655440000";
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<AdamDataset | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newDataset, setNewDataset] = useState({
    datasetName: "",
    datasetLabel: "",
    datasetType: "BDS",
    class: "ADSL",
    structure: "One record per subject",
    purpose: "Subject-level analysis dataset",
    population: "ITT",
    sourceDomains: ["DM", "DS"]
  });

  // Fetch ADaM datasets
  const { data: datasets, isLoading } = useQuery<AdamDataset[]>({
    queryKey: [`/api/projects/${projectId}/adam-datasets`],
    enabled: !!projectId,
  });

  // Create dataset mutation
  const createDatasetMutation = useMutation({
    mutationFn: async (dataset: any) => {
      return await apiRequest(`/api/projects/${projectId}/adam-datasets`, {
        method: "POST",
        body: JSON.stringify(dataset),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/adam-datasets`] });
      setCreateDialogOpen(false);
      setNewDataset({
        datasetName: "",
        datasetLabel: "",
        datasetType: "BDS",
        class: "ADSL",
        structure: "One record per subject",
        purpose: "Subject-level analysis dataset",
        population: "ITT",
        sourceDomains: ["DM", "DS"]
      });
      toast({
        title: "Success",
        description: "ADaM dataset created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create ADaM dataset",
        variant: "destructive",
      });
    },
  });

  // Generate dataset mutation
  const generateDatasetMutation = useMutation({
    mutationFn: async (datasetId: string) => {
      return await apiRequest(`/api/adam-datasets/${datasetId}/generate`, {
        method: "POST",
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/adam-datasets`] });
      toast({
        title: "Success",
        description: `Dataset generated with ${data.generationLog.recordsGenerated} records`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate dataset",
        variant: "destructive",
      });
    },
  });

  const handleCreateDataset = () => {
    createDatasetMutation.mutate(newDataset);
  };

  const handleGenerateDataset = (datasetId: string) => {
    generateDatasetMutation.mutate(datasetId);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "processing":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ADaM Datasets</h1>
          <p className="text-gray-600 mt-1">
            Analysis Data Model (ADaM) datasets for statistical analysis
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Dataset
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New ADaM Dataset</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="datasetName">Dataset Name</Label>
                  <Input
                    id="datasetName"
                    value={newDataset.datasetName}
                    onChange={(e) => setNewDataset({ ...newDataset, datasetName: e.target.value })}
                    placeholder="e.g., ADSL"
                  />
                </div>
                <div>
                  <Label htmlFor="datasetLabel">Dataset Label</Label>
                  <Input
                    id="datasetLabel"
                    value={newDataset.datasetLabel}
                    onChange={(e) => setNewDataset({ ...newDataset, datasetLabel: e.target.value })}
                    placeholder="e.g., Subject-Level Analysis Dataset"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="datasetType">Dataset Type</Label>
                  <Select 
                    value={newDataset.datasetType} 
                    onValueChange={(value) => setNewDataset({ ...newDataset, datasetType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BDS">BDS (Basic Data Structure)</SelectItem>
                      <SelectItem value="OCCDS">OCCDS (Occurrence Data Structure)</SelectItem>
                      <SelectItem value="BASIC">BASIC (Basic)</SelectItem>
                      <SelectItem value="OTHER">OTHER</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="class">Class</Label>
                  <Select 
                    value={newDataset.class} 
                    onValueChange={(value) => setNewDataset({ ...newDataset, class: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADSL">ADSL (Subject-Level)</SelectItem>
                      <SelectItem value="ADAE">ADAE (Adverse Events)</SelectItem>
                      <SelectItem value="ADCM">ADCM (Concomitant Medications)</SelectItem>
                      <SelectItem value="ADVS">ADVS (Vital Signs)</SelectItem>
                      <SelectItem value="ADLB">ADLB (Laboratory Data)</SelectItem>
                      <SelectItem value="ADEG">ADEG (ECG Data)</SelectItem>
                      <SelectItem value="ADEX">ADEX (Exposure)</SelectItem>
                      <SelectItem value="ADRS">ADRS (Response)</SelectItem>
                      <SelectItem value="ADTTE">ADTTE (Time-to-Event)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="structure">Structure</Label>
                <Select 
                  value={newDataset.structure} 
                  onValueChange={(value) => setNewDataset({ ...newDataset, structure: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="One record per subject">One record per subject</SelectItem>
                    <SelectItem value="One record per subject per parameter">One record per subject per parameter</SelectItem>
                    <SelectItem value="One record per subject per parameter per timepoint">One record per subject per parameter per timepoint</SelectItem>
                    <SelectItem value="One record per subject per event">One record per subject per event</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="purpose">Purpose</Label>
                <Textarea
                  id="purpose"
                  value={newDataset.purpose}
                  onChange={(e) => setNewDataset({ ...newDataset, purpose: e.target.value })}
                  placeholder="Describe the purpose of this dataset"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="population">Population</Label>
                <Select 
                  value={newDataset.population} 
                  onValueChange={(value) => setNewDataset({ ...newDataset, population: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ITT">ITT (Intent-to-Treat)</SelectItem>
                    <SelectItem value="PP">PP (Per-Protocol)</SelectItem>
                    <SelectItem value="Safety">Safety</SelectItem>
                    <SelectItem value="Efficacy">Efficacy</SelectItem>
                    <SelectItem value="All">All Subjects</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateDataset} disabled={createDatasetMutation.isPending}>
                  {createDatasetMutation.isPending ? "Creating..." : "Create Dataset"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {datasets?.map((dataset) => (
          <Card key={dataset.id} className="border-l-4 border-l-blue-500">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5 text-blue-600" />
                    {dataset.datasetName}
                    <Badge className={getStatusColor(dataset.generationStatus)}>
                      {getStatusIcon(dataset.generationStatus)}
                      {dataset.generationStatus}
                    </Badge>
                  </CardTitle>
                  <p className="text-sm text-gray-600 mt-1">{dataset.datasetLabel}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedDataset(dataset)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button
                    onClick={() => handleGenerateDataset(dataset.id)}
                    disabled={generateDatasetMutation.isPending || dataset.generationStatus === "processing"}
                    size="sm"
                  >
                    <PlayCircle className="h-4 w-4 mr-1" />
                    {dataset.generationStatus === "processing" ? "Generating..." : "Generate"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
              
              {dataset.sourceDomains && dataset.sourceDomains.length > 0 && (
                <div className="mt-4">
                  <span className="font-medium text-gray-700">Source Domains:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {dataset.sourceDomains.map((domain) => (
                      <Badge key={domain} variant="secondary" className="text-xs">
                        {domain}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {dataset.generationLog && dataset.generationLog.steps && (
                <div className="mt-4">
                  <span className="font-medium text-gray-700">Generation Progress:</span>
                  <div className="mt-2 space-y-1">
                    {dataset.generationLog.steps.map((step: any, index: number) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        {getStatusIcon(step.status)}
                        <span className="text-gray-600">{step.step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        
        {!datasets || datasets.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Database className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No ADaM Datasets</h3>
              <p className="text-gray-600 mb-4">
                Create your first ADaM dataset to begin statistical analysis
              </p>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Dataset
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Dataset Details Dialog */}
      {selectedDataset && (
        <Dialog open={!!selectedDataset} onOpenChange={() => setSelectedDataset(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-blue-600" />
                {selectedDataset.datasetName} - {selectedDataset.datasetLabel}
              </DialogTitle>
            </DialogHeader>
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="generation">Generation Log</TabsTrigger>
                <TabsTrigger value="variables">Variables</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Dataset Type</Label>
                    <p className="text-sm text-gray-600">{selectedDataset.datasetType}</p>
                  </div>
                  <div>
                    <Label>Class</Label>
                    <p className="text-sm text-gray-600">{selectedDataset.class}</p>
                  </div>
                  <div>
                    <Label>Structure</Label>
                    <p className="text-sm text-gray-600">{selectedDataset.structure}</p>
                  </div>
                  <div>
                    <Label>Population</Label>
                    <p className="text-sm text-gray-600">{selectedDataset.population}</p>
                  </div>
                </div>
                
                <div>
                  <Label>Purpose</Label>
                  <p className="text-sm text-gray-600">{selectedDataset.purpose}</p>
                </div>
                
                <div>
                  <Label>Source Domains</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedDataset.sourceDomains?.map((domain) => (
                      <Badge key={domain} variant="secondary">
                        {domain}
                      </Badge>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="generation" className="space-y-4">
                {selectedDataset.generationLog ? (
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Badge className={getStatusColor(selectedDataset.generationLog.status)}>
                        {getStatusIcon(selectedDataset.generationLog.status)}
                        {selectedDataset.generationLog.status}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {selectedDataset.generationLog.recordsGenerated} records generated
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      {selectedDataset.generationLog.steps?.map((step: any, index: number) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded">
                          {getStatusIcon(step.status)}
                          <span className="flex-1">{step.step}</span>
                          <span className="text-xs text-gray-500">
                            {new Date(step.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">No generation log available</p>
                )}
              </TabsContent>
              
              <TabsContent value="variables">
                <p className="text-gray-600 text-center py-8">
                  Variable definitions will be displayed here
                </p>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}