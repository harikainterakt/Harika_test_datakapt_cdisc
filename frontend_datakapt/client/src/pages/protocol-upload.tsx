import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
import { apiRequest } from "@/lib/queryClient";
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

// Mock protocol documents with analysis results
const mockProtocolDocuments = [
  {
    id: "1",
    fileName: "Phase_3_Oncology_Protocol_v2.1.pdf",
    fileSize: 2048576,
    createdAt: "2024-01-15T10:30:00Z",
    analysisStatus: "complete",
    analysisResults: {
      studyDesign: "Phase 3, Randomized, Double-blind, Placebo-controlled",
      riskAssessment: "Medium Risk",
      feasibilityScore: 78,
      costEstimate: "$2.4M",
      timelineEstimate: "18 months",
      primaryEndpoints: [
        "Overall Survival (OS)",
        "Progression-Free Survival (PFS)"
      ],
      secondaryEndpoints: [
        "Objective Response Rate (ORR)",
        "Duration of Response (DoR)",
        "Quality of Life (QoL)",
        "Safety and Tolerability"
      ],
      visitSchedule: [
        { visit: "Screening", window: "Day -28 to -1" },
        { visit: "Baseline", window: "Day 1" },
        { visit: "Week 2", window: "Day 14 ± 3" },
        { visit: "Week 4", window: "Day 28 ± 3" },
        { visit: "Week 8", window: "Day 56 ± 3" },
        { visit: "Week 12", window: "Day 84 ± 3" },
        { visit: "Week 16", window: "Day 112 ± 3" },
        { visit: "EOS", window: "End of Study" }
      ],
      recommendedDomains: ["DM", "VS", "LB", "AE", "CM", "EX", "RS", "TU", "PR"]
    }
  },
  {
    id: "2", 
    fileName: "Cardiology_Heart_Failure_Protocol_v1.3.pdf",
    fileSize: 1536000,
    createdAt: "2024-01-10T14:20:00Z",
    analysisStatus: "processing",
    analysisResults: null
  },
  {
    id: "3",
    fileName: "Neurology_Alzheimers_Protocol_v1.0.pdf", 
    fileSize: 3072000,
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

  // Fetch protocol documents (using mock data for demonstration)
  const { data: documents, isLoading, refetch } = useQuery({
    queryKey: ["/api/projects", mockProjectId, "protocol-documents"],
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-clinical-text">Protocol Intelligence</h2>
            <p className="text-clinical-slate mt-1">
              Upload your protocol document for AI-powered analysis and optimization
            </p>
          </div>
          <EducationalTooltip concept="CDASH" detailed />
        </div>
      </div>

      {/* Upload Section */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-clinical-text mb-4">Upload Protocol Document</h3>
        <FileUpload 
          projectId={mockProjectId}
          onUploadComplete={handleFileUpload}
          acceptedFileTypes={[".pdf", ".doc", ".docx"]}
          maxFileSize={50 * 1024 * 1024} // 50MB
        />
      </div>

      {/* Documents List */}
      {documents && documents.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-clinical-text mb-4">Protocol Documents</h3>
          <div className="space-y-4">
            {documents.map((doc: any) => {
              const StatusIcon = getAnalysisStatus(doc.analysisStatus).icon;
              const statusColor = getAnalysisStatus(doc.analysisStatus).color;
              const statusLabel = getAnalysisStatus(doc.analysisStatus).label;
              
              return (
                <Card key={doc.id} className={`cursor-pointer transition-all ${
                  selectedDocument === doc.id ? "ring-2 ring-clinical-blue shadow-lg" : ""
                }`} onClick={() => setSelectedDocument(doc.id)}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-8 w-8 text-red-500" />
                        <div>
                          <h4 className="font-medium text-clinical-text">{doc.fileName}</h4>
                          <p className="text-sm text-clinical-slate">
                            {formatFileSize(doc.fileSize)} • Uploaded {new Date(doc.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <StatusIcon className={`h-5 w-5 ${statusColor}`} />
                        <Badge variant="outline" className={statusColor}>
                          {statusLabel}
                        </Badge>
                        {doc.analysisStatus === "complete" && (
                          <Badge variant="default" className="bg-green-100 text-green-700">
                            Ready for CDASH
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {selectedDocument && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-clinical-text mb-4">Analysis Results</h3>
          
          {/* Find the selected document */}
          {(() => {
            const doc = documents?.find((d: any) => d.id === selectedDocument);
            if (!doc) return null;

            if (doc.analysisStatus === "pending") {
              return (
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription>
                    Analysis is queued and will begin shortly. This typically takes 3-5 minutes.
                  </AlertDescription>
                </Alert>
              );
            }

            if (doc.analysisStatus === "processing") {
              return (
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2 mb-4">
                      <div className="animate-spin">
                        <Zap className="h-5 w-5 text-clinical-blue" />
                      </div>
                      <span className="text-sm font-medium">AI Analysis in Progress</span>
                    </div>
                    <Progress value={65} className="mb-2" />
                    <p className="text-sm text-clinical-slate">
                      Extracting study design, endpoints, and visit schedules...
                    </p>
                  </CardContent>
                </Card>
              );
            }

            if (doc.analysisStatus === "complete" && doc.analysisResults) {
              const results = doc.analysisResults;
              return (
                <div className="space-y-6">
                  {/* Study Overview */}
                  <Card>
                    <CardHeader>
                      <h4 className="font-semibold text-clinical-text">Study Overview</h4>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm font-medium text-clinical-text">Study Design</p>
                          <p className="text-sm text-clinical-slate">{results.studyDesign}</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="text-sm font-medium text-clinical-text">Risk Assessment</p>
                          <p className="text-sm text-clinical-slate">{results.riskAssessment}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <TrendingUp className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                          <p className="text-sm font-medium text-clinical-text">Feasibility Score</p>
                          <p className="text-2xl font-bold text-purple-500">{results.feasibilityScore}/100</p>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <DollarSign className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                          <p className="text-sm font-medium text-clinical-text">Cost Estimate</p>
                          <p className="text-lg font-bold text-orange-500">{results.costEstimate}</p>
                        </div>
                        <div className="text-center p-3 bg-indigo-50 rounded-lg">
                          <Calendar className="h-8 w-8 text-indigo-500 mx-auto mb-2" />
                          <p className="text-sm font-medium text-clinical-text">Timeline</p>
                          <p className="text-lg font-bold text-indigo-500">{results.timelineEstimate}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Endpoints */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <h4 className="font-semibold text-clinical-text">Primary Endpoints</h4>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {results.primaryEndpoints.map((endpoint: string, index: number) => (
                            <li key={index} className="flex items-center space-x-2">
                              <Target className="h-4 w-4 text-clinical-success" />
                              <span className="text-sm">{endpoint}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <h4 className="font-semibold text-clinical-text">Secondary Endpoints</h4>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {results.secondaryEndpoints.map((endpoint: string, index: number) => (
                            <li key={index} className="flex items-center space-x-2">
                              <Target className="h-4 w-4 text-clinical-blue" />
                              <span className="text-sm">{endpoint}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Visit Schedule */}
                  <Card>
                    <CardHeader>
                      <h4 className="font-semibold text-clinical-text">Visit Schedule</h4>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {results.visitSchedule.map((visit: any, index: number) => (
                          <div key={index} className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-medium text-clinical-text">{visit.visit}</p>
                            <p className="text-xs text-clinical-slate">{visit.window}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recommended Domains */}
                  <Card>
                    <CardHeader>
                      <h4 className="font-semibold text-clinical-text">Recommended CDISC Domains</h4>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-3 md:grid-cols-6 lg:grid-cols-9 gap-2">
                        {results.recommendedDomains.map((domain: string, index: number) => (
                          <Badge key={index} variant="secondary" className="text-center">
                            {domain}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              );
            }

            return null;
          })()}
        </div>
      )}

      {/* Action Buttons */}
      {selectedDocument && documents?.find((d: any) => d.id === selectedDocument)?.analysisStatus === "complete" && (
        <div className="space-y-4">
          <div className="flex space-x-4">
            <Button className="clinical-btn-primary">
              <Zap className="h-4 w-4 mr-2" />
              Generate CDASH Forms
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <FileText className="h-4 w-4 mr-2" />
              Export Analysis
            </Button>
            <Button variant="outline" className="clinical-btn-secondary">
              <TrendingUp className="h-4 w-4 mr-2" />
              Optimize Protocol
            </Button>
          </div>
          
          {/* Next Steps Guide */}
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <h4 className="font-semibold text-clinical-text mb-2">Next Steps</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Protocol uploaded and analyzed</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Target className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Generate CDASH forms based on analysis</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-500">Map to SDTM domains</span>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-500">Validate and export</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
