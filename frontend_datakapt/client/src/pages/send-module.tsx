import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "@/components/file-upload";
import EducationalTooltip from "@/components/educational-tooltip";
import SendDataImport from "@/components/send-data-import";
import { 
  FileText, 
  Users, 
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  TestTube,
  Target,
  Shield,
  BarChart3,
  Mouse,
  Beaker,
  Microscope,
  TrendingUp,
  Download,
  Upload,
  Settings,
  Database,
  FlaskConical,
  Brain,
  Stethoscope,
  Dna
} from "lucide-react";

const mockProjectId = "550e8400-e29b-41d4-a716-446655440000";

// Mock SEND data
const mockSendDomains = [
  {
    id: "1",
    domainCode: "DM",
    domainName: "Demographics",
    species: "Rat",
    strain: "Sprague-Dawley",
    studyPhase: "main",
    recordCount: 120,
    dataStatus: "validated",
    lastValidated: "2024-01-15T10:30:00Z"
  },
  {
    id: "2",
    domainCode: "EX",
    domainName: "Exposure",
    species: "Rat",
    strain: "Sprague-Dawley",
    studyPhase: "main",
    recordCount: 360,
    dataStatus: "draft",
    lastValidated: null
  },
  {
    id: "3",
    domainCode: "LB",
    domainName: "Laboratory Tests",
    species: "Rat",
    strain: "Sprague-Dawley",
    studyPhase: "main",
    recordCount: 2880,
    dataStatus: "validated",
    lastValidated: "2024-01-15T14:20:00Z"
  },
  {
    id: "4",
    domainCode: "MA",
    domainName: "Macroscopic Findings",
    species: "Rat",
    strain: "Sprague-Dawley",
    studyPhase: "main",
    recordCount: 156,
    dataStatus: "processing",
    lastValidated: null
  },
  {
    id: "5",
    domainCode: "MI",
    domainName: "Microscopic Findings",
    species: "Rat",
    strain: "Sprague-Dawley",
    studyPhase: "main",
    recordCount: 89,
    dataStatus: "draft",
    lastValidated: null
  }
];

const mockSendAnimals = [
  {
    id: "1",
    usubjid: "001-001",
    species: "Rat",
    strain: "Sprague-Dawley",
    sex: "M",
    age: 56,
    bodyWeight: 298.5,
    treatmentGroup: "Control",
    doseLevel: "Vehicle",
    route: "IV",
    studyDay: 1,
    animalStatus: "alive"
  },
  {
    id: "2",
    usubjid: "001-002",
    species: "Rat",
    strain: "Sprague-Dawley",
    sex: "F",
    age: 56,
    bodyWeight: 245.2,
    treatmentGroup: "Low Dose",
    doseLevel: "10 mg/kg",
    route: "IV",
    studyDay: 1,
    animalStatus: "alive"
  },
  {
    id: "3",
    usubjid: "001-003",
    species: "Rat",
    strain: "Sprague-Dawley",
    sex: "M",
    age: 56,
    bodyWeight: 312.7,
    treatmentGroup: "High Dose",
    doseLevel: "100 mg/kg",
    route: "IV",
    studyDay: 1,
    animalStatus: "sacrificed"
  }
];

const mockSendFindings = [
  {
    id: "1",
    usubjid: "001-003",
    domain: "MA",
    organ: "Liver",
    tissue: "Hepatocytes",
    finding: "Pale discoloration",
    severity: "mild",
    distribution: "diffuse",
    inhandTerm: "Discoloration, pale",
    treatmentRelated: true,
    backgroundLesion: false,
    studyDay: 15
  },
  {
    id: "2",
    usubjid: "001-002",
    domain: "MI",
    organ: "Kidney",
    tissue: "Tubular epithelium",
    finding: "Tubular degeneration",
    severity: "minimal",
    distribution: "focal",
    inhandTerm: "Degeneration, tubular",
    treatmentRelated: false,
    backgroundLesion: true,
    studyDay: 15
  }
];

const mockSendValidation = [
  {
    id: "1",
    domain: "EX",
    ruleId: "EX001",
    ruleDescription: "EXDOSE must be numeric",
    severity: "error",
    message: "Non-numeric value found in EXDOSE field",
    recordId: "EX-001-045",
    status: "open"
  },
  {
    id: "2",
    domain: "LB",
    ruleId: "LB005",
    ruleDescription: "LBSTRESN out of normal range",
    severity: "warning",
    message: "ALT value exceeds normal range",
    recordId: "LB-002-123",
    status: "resolved"
  }
];

export default function SendModule() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedSpecies, setSelectedSpecies] = useState("Rat");
  const { toast } = useToast();

  const { data: sendDomains } = useQuery({
    queryKey: [`/api/projects/${mockProjectId}/send-domains`],
    retry: false,
    queryFn: () => Promise.resolve(mockSendDomains)
  });

  const { data: sendAnimals } = useQuery({
    queryKey: [`/api/projects/${mockProjectId}/send-animals`],
    retry: false,
    queryFn: () => Promise.resolve(mockSendAnimals)
  });

  const { data: sendFindings } = useQuery({
    queryKey: [`/api/projects/${mockProjectId}/send-findings`],
    retry: false,
    queryFn: () => Promise.resolve(mockSendFindings)
  });

  const { data: sendValidation } = useQuery({
    queryKey: [`/api/projects/${mockProjectId}/send-validation`],
    retry: false,
    queryFn: () => Promise.resolve(mockSendValidation)
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "validated": return "bg-green-100 text-green-700";
      case "processing": return "bg-blue-100 text-blue-700";
      case "draft": return "bg-yellow-100 text-yellow-700";
      case "error": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "validated": return CheckCircle;
      case "processing": return Clock;
      case "draft": return FileText;
      case "error": return AlertTriangle;
      default: return Clock;
    }
  };

  const getDomainIcon = (domainCode: string) => {
    switch (domainCode) {
      case "DM": return Users;
      case "EX": return TestTube;
      case "LB": return FlaskConical;
      case "MA": return Stethoscope;
      case "MI": return Microscope;
      case "BW": return BarChart3;
      case "CL": return Activity;
      default: return Database;
    }
  };

  const calculateOverallProgress = () => {
    if (!sendDomains) return 0;
    const validatedDomains = sendDomains.filter(d => d.dataStatus === "validated").length;
    return Math.round((validatedDomains / sendDomains.length) * 100);
  };

  const getValidationSummary = () => {
    if (!sendValidation) return { errors: 0, warnings: 0, resolved: 0 };
    
    const errors = sendValidation.filter(v => v.severity === "error" && v.status === "open").length;
    const warnings = sendValidation.filter(v => v.severity === "warning" && v.status === "open").length;
    const resolved = sendValidation.filter(v => v.status === "resolved").length;
    
    return { errors, warnings, resolved };
  };

  const validationSummary = getValidationSummary();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-clinical-text">SEND Module</h2>
            <p className="text-clinical-slate mt-1">
              Nonclinical data standardization and SEND compliance management
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <EducationalTooltip concept="SEND" detailed />
            <Badge variant="outline" className="bg-purple-50 text-purple-700">
              <Mouse className="h-3 w-3 mr-1" />
              Preclinical Phase
            </Badge>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="import">Data Import</TabsTrigger>
          <TabsTrigger value="domains">SEND Domains</TabsTrigger>
          <TabsTrigger value="animals">Animal Data</TabsTrigger>
          <TabsTrigger value="pathology">Pathology</TabsTrigger>
          <TabsTrigger value="validation">Validation</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-6">
          <SendDataImport 
            projectId={mockProjectId} 
            onImportComplete={(data) => {
              toast({
                title: "Data imported successfully",
                description: `${data.domain} data has been processed and validated.`,
              });
            }}
          />
        </TabsContent>

        <TabsContent value="overview" className="space-y-6">
          {/* Study Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mouse className="h-5 w-5" />
                  <span>Study Species</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Species</span>
                    <span className="font-medium">Rat</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Strain</span>
                    <span className="font-medium">Sprague-Dawley</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Total Animals</span>
                    <span className="font-medium">120</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Study Phase</span>
                    <Badge variant="outline">Main Study</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Data Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Overall Progress</span>
                      <span>{calculateOverallProgress()}%</span>
                    </div>
                    <Progress value={calculateOverallProgress()} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Validated Domains</span>
                      <span>{sendDomains?.filter(d => d.dataStatus === "validated").length}/5</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Total Records</span>
                      <span>{sendDomains?.reduce((sum, d) => sum + d.recordCount, 0).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Validation Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Errors</span>
                    <Badge variant="destructive">{validationSummary.errors}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Warnings</span>
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                      {validationSummary.warnings}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Resolved</span>
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      {validationSummary.resolved}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* SEND AI Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5" />
                <span>SEND AI Features</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Dna className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium">Species Intelligence</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Automatic species detection and strain-specific normal ranges
                  </p>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Microscope className="h-5 w-5 text-green-600" />
                    <h4 className="font-medium">Pathology AI</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    INHAND terminology mapping and finding standardization
                  </p>
                </div>
                
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <TestTube className="h-5 w-5 text-purple-600" />
                    <h4 className="font-medium">TK/PK Intelligence</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Automated toxicokinetics analysis and parameter calculations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button className="clinical-btn-primary justify-start">
                  <Upload className="h-4 w-4 mr-2" />
                  Import SEND Data
                </Button>
                <Button variant="outline" className="justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Run AI Analysis
                </Button>
                <Button variant="outline" className="justify-start">
                  <Shield className="h-4 w-4 mr-2" />
                  Validate All Domains
                </Button>
                <Button variant="outline" className="justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Export SEND Package
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="domains" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SEND Domain Status</CardTitle>
              <p className="text-sm text-muted-foreground">
                Monitor the status of all SEND domains for your nonclinical study
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sendDomains?.map((domain) => {
                  const StatusIcon = getStatusIcon(domain.dataStatus);
                  const DomainIcon = getDomainIcon(domain.domainCode);
                  
                  return (
                    <Card key={domain.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <DomainIcon className="h-6 w-6 text-blue-600" />
                            <div>
                              <h4 className="font-medium">{domain.domainCode} - {domain.domainName}</h4>
                              <p className="text-sm text-muted-foreground">
                                {domain.species} • {domain.strain} • {domain.recordCount.toLocaleString()} records
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="secondary" className={getStatusColor(domain.dataStatus)}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {domain.dataStatus}
                            </Badge>
                            {domain.lastValidated && (
                              <span className="text-xs text-gray-500">
                                Last validated: {new Date(domain.lastValidated).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="animals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animal Demographics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Subject ID</th>
                      <th className="text-left p-2">Species</th>
                      <th className="text-left p-2">Sex</th>
                      <th className="text-left p-2">Age (days)</th>
                      <th className="text-left p-2">Weight (g)</th>
                      <th className="text-left p-2">Treatment</th>
                      <th className="text-left p-2">Dose</th>
                      <th className="text-left p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sendAnimals?.map((animal) => (
                      <tr key={animal.id} className="border-b">
                        <td className="p-2 font-mono">{animal.usubjid}</td>
                        <td className="p-2">{animal.species}</td>
                        <td className="p-2">{animal.sex}</td>
                        <td className="p-2">{animal.age}</td>
                        <td className="p-2">{animal.bodyWeight}</td>
                        <td className="p-2">{animal.treatmentGroup}</td>
                        <td className="p-2">{animal.doseLevel}</td>
                        <td className="p-2">
                          <Badge variant={animal.animalStatus === "alive" ? "default" : "secondary"}>
                            {animal.animalStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pathology" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Microscope className="h-5 w-5" />
                <span>Pathology Findings</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sendFindings?.map((finding) => (
                  <Card key={finding.id} className="border-l-4 border-l-orange-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{finding.domain}</Badge>
                            <span className="font-medium">{finding.organ}</span>
                            {finding.treatmentRelated && (
                              <Badge variant="destructive" className="text-xs">Treatment Related</Badge>
                            )}
                          </div>
                          <p className="text-sm">
                            <strong>Finding:</strong> {finding.finding}
                          </p>
                          <p className="text-sm">
                            <strong>INHAND Term:</strong> {finding.inhandTerm}
                          </p>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>Subject: {finding.usubjid}</span>
                            <span>Severity: {finding.severity}</span>
                            <span>Distribution: {finding.distribution}</span>
                            <span>Study Day: {finding.studyDay}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {finding.backgroundLesion && (
                            <Badge variant="secondary" className="bg-gray-100 text-gray-700">
                              Background
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SEND Validation Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {sendValidation?.map((validation) => (
                  <Alert key={validation.id} className={validation.severity === "error" ? "border-red-200" : "border-yellow-200"}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{validation.domain}</Badge>
                            <span className="font-medium">{validation.ruleId}</span>
                            <Badge variant={validation.severity === "error" ? "destructive" : "secondary"}>
                              {validation.severity}
                            </Badge>
                          </div>
                          <Badge variant={validation.status === "resolved" ? "default" : "outline"}>
                            {validation.status}
                          </Badge>
                        </div>
                        <p className="text-sm">{validation.message}</p>
                        <p className="text-xs text-muted-foreground">
                          Rule: {validation.ruleDescription}
                        </p>
                        {validation.recordId && (
                          <p className="text-xs text-muted-foreground">
                            Record: {validation.recordId}
                          </p>
                        )}
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
}