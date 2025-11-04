import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "@/components/file-upload";
import EducationalTooltip from "@/components/educational-tooltip";
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Calendar,
  DollarSign,
  Users,
  Target,
  Zap,
  Brain,
  Shield,
  Award,
  ArrowRight,
  Settings
} from "lucide-react";

const mockProjectId = "550e8400-e29b-41d4-a716-446655440000";

// Mock protocol documents
const mockProtocolDocuments = [
  {
    id: "1",
    fileName: "ONB-004_Protocol_v2.1.pdf",
    fileSize: 2048576,
    createdAt: "2024-01-15T10:30:00Z",
    analysisStatus: "complete",
    analysisResults: {
      studyDesign: "Randomized, Double-blind, Placebo-controlled",
      riskAssessment: "Medium Risk",
      feasibilityScore: 78,
      costEstimate: "$2.4M",
      timelineEstimate: "18 months",
      primaryEndpoints: ["Overall Response Rate (ORR)", "Progression-Free Survival (PFS)"],
      secondaryEndpoints: ["Overall Survival (OS)", "Quality of Life (QoL)", "Safety Profile"],
      visitSchedule: [
        { visit: "Screening", window: "Day -28 to -1" },
        { visit: "Baseline", window: "Day 1" },
        { visit: "Week 2", window: "Day 14 ± 2" },
        { visit: "Week 4", window: "Day 28 ± 3" },
        { visit: "Week 8", window: "Day 56 ± 3" },
        { visit: "Week 12", window: "Day 84 ± 3" },
        { visit: "Follow-up", window: "Day 112 ± 7" },
        { visit: "EOS", window: "Day 140 ± 7" }
      ],
      recommendedDomains: ["DM", "VS", "LB", "AE", "CM", "EX", "RS", "TU", "PR"]
    }
  },
  {
    id: "2",
    fileName: "ONB-005_Amendment_1.pdf",
    fileSize: 1536000,
    createdAt: "2024-01-10T14:20:00Z",
    analysisStatus: "processing",
    analysisResults: null
  },
  {
    id: "3",
    fileName: "ONB-006_Protocol_Draft.docx",
    fileSize: 1024000,
    createdAt: "2024-01-05T09:15:00Z",
    analysisStatus: "pending",
    analysisResults: null
  }
];

// Mock optimization data
const mockOptimizationResults = {
  currentProtocol: {
    feasibilityScore: 78,
    costEstimate: 2400000,
    timelineMonths: 18,
    riskLevel: "Medium",
    complexityScore: 65
  },
  optimizedProtocol: {
    feasibilityScore: 89,
    costEstimate: 2100000,
    timelineMonths: 15,
    riskLevel: "Low",
    complexityScore: 52
  },
  recommendations: [
    {
      id: "1",
      category: "Visit Schedule",
      priority: "High",
      impact: "Cost Reduction",
      title: "Optimize Visit Frequency",
      description: "Reduce follow-up visits from bi-weekly to monthly after Week 8",
      savings: "$180,000",
      timeReduction: "2 months",
      feasibilityGain: 8,
      status: "recommended"
    },
    {
      id: "2",
      category: "Endpoints",
      priority: "Medium", 
      impact: "Timeline Reduction",
      title: "Streamline Secondary Endpoints",
      description: "Remove redundant QoL assessments and focus on core efficacy measures",
      savings: "$85,000",
      timeReduction: "1 month",
      feasibilityGain: 5,
      status: "recommended"
    },
    {
      id: "3",
      category: "Sample Size",
      priority: "High",
      impact: "Cost & Time Reduction",
      title: "Adaptive Sample Size Design",
      description: "Implement interim analysis for potential early stopping",
      savings: "$220,000",
      timeReduction: "3 months",
      feasibilityGain: 12,
      status: "recommended"
    }
  ]
};

export default function ProtocolUpload() {
  const [selectedDocument, setSelectedDocument] = useState<string | null>("1");
  const [selectedOptimizations, setSelectedOptimizations] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("upload");
  const { toast } = useToast();

  const { data: documents, refetch } = useQuery({
    queryKey: [`/api/projects/${mockProjectId}/protocol-documents`],
    retry: false,
    queryFn: () => Promise.resolve(mockProtocolDocuments)
  });

  const handleFileUpload = (file: any) => {
    toast({
      title: "Protocol uploaded successfully",
      description: "AI analysis has started and will complete in a few minutes.",
    });
    refetch();
  };

  const handleOptimizationToggle = (id: string) => {
    setSelectedOptimizations(prev => 
      prev.includes(id) 
        ? prev.filter(r => r !== id)
        : [...prev, id]
    );
  };

  const calculateOptimizedMetrics = () => {
    const selectedRecs = mockOptimizationResults.recommendations.filter(r => 
      selectedOptimizations.includes(r.id)
    );
    
    const totalSavings = selectedRecs.reduce((sum, rec) => {
      const savings = parseInt(rec.savings.replace(/[$,]/g, ''));
      return sum + savings;
    }, 0);
    
    const totalTimeReduction = selectedRecs.reduce((sum, rec) => {
      const months = parseInt(rec.timeReduction.split(' ')[0]);
      return sum + (isNaN(months) ? 0 : months);
    }, 0);
    
    const totalFeasibilityGain = selectedRecs.reduce((sum, rec) => 
      sum + rec.feasibilityGain, 0
    );

    return {
      costReduction: totalSavings,
      timeReduction: totalTimeReduction,
      feasibilityGain: totalFeasibilityGain,
      newCost: mockOptimizationResults.currentProtocol.costEstimate - totalSavings,
      newTimeline: mockOptimizationResults.currentProtocol.timelineMonths - totalTimeReduction,
      newFeasibility: mockOptimizationResults.currentProtocol.feasibilityScore + totalFeasibilityGain
    };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High": return "bg-red-100 text-red-700";
      case "Medium": return "bg-yellow-100 text-yellow-700";
      case "Low": return "bg-green-100 text-green-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case "Cost Reduction": return <DollarSign className="h-4 w-4" />;
      case "Timeline Reduction": return <Clock className="h-4 w-4" />;
      case "Cost & Time Reduction": return <Target className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const getAnalysisStatus = (status: string) => {
    switch (status) {
      case "complete":
        return { icon: CheckCircle, color: "text-clinical-success", label: "Complete" };
      case "processing":
        return { icon: Clock, color: "text-clinical-blue", label: "Processing" };
      case "pending":
        return { icon: Clock, color: "text-clinical-slate", label: "Pending" };
      case "failed":
        return { icon: AlertTriangle, color: "text-red-500", label: "Failed" };
      default:
        return { icon: Clock, color: "text-clinical-slate", label: "Unknown" };
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const optimized = calculateOptimizedMetrics();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-clinical-text">Protocol Upload & Optimization</h2>
        <p className="text-clinical-slate mt-1">
          Upload, analyze, and optimize study protocols with AI-powered insights
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">Upload & Analysis</TabsTrigger>
          <TabsTrigger value="optimization">Protocol Optimization</TabsTrigger>
          <TabsTrigger value="implementation">Implementation</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* File Upload Section */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                {/* Upload Card */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">Upload Protocol Document</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FileUpload
                      projectId={mockProjectId}
                      onUploadComplete={handleFileUpload}
                      acceptedFileTypes={[".pdf", ".docx", ".doc"]}
                      maxFileSize={50 * 1024 * 1024} // 50MB
                    />
                  </CardContent>
                </Card>

                {/* Protocol Documents List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg font-semibold">Protocol Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {documents?.length === 0 ? (
                      <div className="text-center py-8">
                        <FileText className="mx-auto h-12 w-12 text-clinical-slate" />
                        <p className="mt-2 text-clinical-slate">No protocol documents uploaded yet</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {documents?.map((doc) => {
                          const statusInfo = getAnalysisStatus(doc.analysisStatus);
                          const StatusIcon = statusInfo.icon;
                          
                          return (
                            <div
                              key={doc.id}
                              className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                                selectedDocument === doc.id
                                  ? "border-clinical-blue bg-clinical-blue/5"
                                  : "border-clinical-light hover:border-clinical-blue/50"
                              }`}
                              onClick={() => setSelectedDocument(doc.id)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-2">
                                    <FileText className="h-5 w-5 text-clinical-blue" />
                                    <h4 className="font-medium text-clinical-text">{doc.fileName}</h4>
                                  </div>
                                  <div className="mt-2 flex items-center space-x-4 text-sm text-clinical-slate">
                                    <span>{formatFileSize(doc.fileSize)}</span>
                                    <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                                  </div>
                                </div>
                                <Badge variant="secondary" className={`${statusInfo.color}`}>
                                  <StatusIcon className="h-3 w-3 mr-1" />
                                  {statusInfo.label}
                                </Badge>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Analysis Results Sidebar */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Analysis Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedDocument && documents?.find(d => d.id === selectedDocument)?.analysisResults ? (
                    <div className="space-y-6">
                      {/* Protocol Overview */}
                      <div>
                        <h4 className="font-medium text-clinical-text mb-3">Protocol Overview</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-clinical-slate">Study Phase</span>
                            <Badge variant="outline">Phase II</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-clinical-slate">Duration</span>
                            <span className="text-sm">18 months</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-clinical-slate">Participants</span>
                            <span className="text-sm">280</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-clinical-slate">Primary Endpoint</span>
                            <span className="text-sm">ORR</span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Optimization Preview */}
                      <div>
                        <h4 className="font-medium text-clinical-text mb-3">
                          <EducationalTooltip concept="protocolOptimization">
                            Quick Optimization Preview
                          </EducationalTooltip>
                        </h4>
                        <div className="space-y-3">
                          <div className="p-3 bg-green-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <DollarSign className="h-4 w-4 text-green-600" />
                              <span className="text-sm font-medium text-green-800">$485K Potential Savings</span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-800">6 Months Faster</span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-purple-50 rounded-lg">
                            <div className="flex items-center space-x-2">
                              <TrendingUp className="h-4 w-4 text-purple-600" />
                              <span className="text-sm font-medium text-purple-800">+25 Feasibility Score</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Protocol Metrics */}
                      <div>
                        <h4 className="font-medium text-clinical-text mb-3">Protocol Metrics</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-clinical-slate">Feasibility Score</span>
                              <span className="text-clinical-text">78/100</span>
                            </div>
                            <Progress value={78} className="h-2" />
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-clinical-slate">Complexity Score</span>
                              <span className="text-clinical-text">65/100</span>
                            </div>
                            <Progress value={65} className="h-2" />
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-clinical-slate">Risk Assessment</span>
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Medium</Badge>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Button 
                          className="w-full clinical-btn-primary"
                          onClick={() => setActiveTab("optimization")}
                        >
                          <Brain className="h-4 w-4 mr-2" />
                          View Full Optimization
                        </Button>
                        <Button variant="outline" className="w-full">
                          <Calendar className="h-4 w-4 mr-2" />
                          Generate Timeline
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <AlertTriangle className="mx-auto h-12 w-12 text-clinical-slate" />
                      <p className="mt-2 text-clinical-slate">
                        {selectedDocument ? "Analysis in progress..." : "Select a document to view analysis"}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          {/* Optimization Impact Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5" />
                <span>AI-Powered Protocol Optimization</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Cost Optimization */}
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <DollarSign className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-600">
                    ${(optimized.costReduction / 1000).toFixed(0)}K
                  </p>
                  <p className="text-sm text-gray-600">Potential Savings</p>
                  <p className="text-xs text-gray-500">
                    ${(optimized.newCost / 1000000).toFixed(1)}M total cost
                  </p>
                </div>

                {/* Timeline Optimization */}
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-600">
                    {optimized.timeReduction} months
                  </p>
                  <p className="text-sm text-gray-600">Time Reduction</p>
                  <p className="text-xs text-gray-500">
                    {optimized.newTimeline} months total
                  </p>
                </div>

                {/* Feasibility Improvement */}
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <TrendingUp className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-purple-600">
                    +{optimized.feasibilityGain}
                  </p>
                  <p className="text-sm text-gray-600">Feasibility Score</p>
                  <p className="text-xs text-gray-500">
                    {optimized.newFeasibility}/100 total
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Optimization Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Optimization Recommendations</CardTitle>
              <p className="text-sm text-muted-foreground">
                Select recommendations to see their combined impact on your protocol
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockOptimizationResults.recommendations.map((rec) => (
                  <Card key={rec.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          id={rec.id}
                          checked={selectedOptimizations.includes(rec.id)}
                          onCheckedChange={() => handleOptimizationToggle(rec.id)}
                        />
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{rec.title}</h4>
                            <div className="flex items-center space-x-2">
                              <Badge variant="secondary" className={getPriorityColor(rec.priority)}>
                                {rec.priority}
                              </Badge>
                              <Badge variant="outline" className="flex items-center space-x-1">
                                {getImpactIcon(rec.impact)}
                                <span className="text-xs">{rec.impact}</span>
                              </Badge>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{rec.description}</p>
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="flex items-center space-x-1">
                              <DollarSign className="h-3 w-3 text-green-500" />
                              <span className="text-green-600">{rec.savings}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="h-3 w-3 text-blue-500" />
                              <span className="text-blue-600">{rec.timeReduction}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <TrendingUp className="h-3 w-3 text-purple-500" />
                              <span className="text-purple-600">+{rec.feasibilityGain} feasibility</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Before/After Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Protocol Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-semibold text-clinical-text">Current Protocol</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Feasibility Score</span>
                      <span className="text-sm font-medium">78/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Total Cost</span>
                      <span className="text-sm font-medium">$2.4M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Timeline</span>
                      <span className="text-sm font-medium">18 months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Risk Level</span>
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Medium</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold text-clinical-text">Optimized Protocol</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Feasibility Score</span>
                      <span className="text-sm font-medium text-green-600">{optimized.newFeasibility}/100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Total Cost</span>
                      <span className="text-sm font-medium text-green-600">${(optimized.newCost / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Timeline</span>
                      <span className="text-sm font-medium text-green-600">{optimized.newTimeline} months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Risk Level</span>
                      <Badge variant="secondary" className="bg-green-100 text-green-700">Low</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="implementation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Implementation Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                  <div>
                    <h4 className="font-medium">Phase 1: Protocol Amendment</h4>
                    <p className="text-sm text-muted-foreground">Submit regulatory amendments for approved optimizations</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  <div>
                    <h4 className="font-medium">Phase 2: Site Training</h4>
                    <p className="text-sm text-muted-foreground">Train sites on new procedures and visit schedules</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                  <Award className="h-5 w-5 text-green-500" />
                  <div>
                    <h4 className="font-medium">Phase 3: Full Implementation</h4>
                    <p className="text-sm text-muted-foreground">Roll out optimizations across all study sites</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button className="w-full clinical-btn-primary">
                  <Zap className="h-4 w-4 mr-2" />
                  Apply Selected Optimizations
                </Button>
                <Button variant="outline" className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Configure Implementation Settings
                </Button>
                <Button variant="outline" className="w-full">
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Optimization Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}