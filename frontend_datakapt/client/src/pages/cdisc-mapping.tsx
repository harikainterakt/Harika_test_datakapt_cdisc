import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import EducationalTooltip from "@/components/educational-tooltip";
import { 
  MapPin, 
  ArrowRight, 
  CheckCircle, 
  AlertCircle, 
  Database,
  FileText,
  Link2,
  Settings,
  Download,
  Upload,
  Search,
  Filter,
  Zap
} from "lucide-react";

const mockProject = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  name: "Study ABC-123",
  description: "Phase II Oncology Trial - CDISC Mapping",
  phase: "II",
  therapeuticArea: "Oncology",
  status: "active"
};

const mockDomains = [
  {
    id: "dm-1",
    name: "Demographics (DM)",
    description: "Subject demographic information",
    status: "mapped",
    variables: 12,
    mappedVariables: 12,
    completeness: 100
  },
  {
    id: "vs-1", 
    name: "Vital Signs (VS)",
    description: "Subject vital signs measurements",
    status: "in-progress",
    variables: 18,
    mappedVariables: 14,
    completeness: 78
  },
  {
    id: "ae-1",
    name: "Adverse Events (AE)",
    description: "Adverse event information",
    status: "pending",
    variables: 22,
    mappedVariables: 0,
    completeness: 0
  },
  {
    id: "cm-1",
    name: "Concomitant Medications (CM)",
    description: "Concomitant medication information",
    status: "pending",
    variables: 16,
    mappedVariables: 0,
    completeness: 0
  }
];

const mockMappingRules = [
  {
    id: "rule-1",
    sourceField: "SUBJID",
    targetDomain: "DM",
    targetVariable: "USUBJID",
    transformation: "Concatenate STUDYID + '-' + SUBJID",
    status: "active"
  },
  {
    id: "rule-2",
    sourceField: "BIRTHDATE",
    targetDomain: "DM", 
    targetVariable: "BRTHDTC",
    transformation: "Convert to ISO8601 format",
    status: "active"
  },
  {
    id: "rule-3",
    sourceField: "VITALS_TEMP",
    targetDomain: "VS",
    targetVariable: "VSSTRESN",
    transformation: "Direct mapping with unit conversion",
    status: "draft"
  }
];

export default function CdiscMapping() {
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  const handleDomainSelect = (domainId: string) => {
    setSelectedDomain(domainId);
    setActiveTab("mapping");
  };

  const selectedDomainData = mockDomains.find(d => d.id === selectedDomain);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">CDISC Mapping</h1>
            <p className="text-muted-foreground mt-2">
              Transform your clinical data to CDISC standards with intelligent mapping tools
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Mappings
            </Button>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Import Rules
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
                <Database className="h-5 w-5" />
                <span>Project: {mockProject.name}</span>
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">4</div>
              <div className="text-sm text-muted-foreground">Total Domains</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">1</div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-muted-foreground">2</div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Domain List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5" />
                <span>CDISC Domains</span>
                <EducationalTooltip concept="SDTM" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockDomains.map((domain) => (
                <div
                  key={domain.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedDomain === domain.id
                      ? "border-blue-500 bg-blue-50"
                      : "border-border hover:border-blue-300"
                  }`}
                  onClick={() => handleDomainSelect(domain.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-foreground">{domain.name}</div>
                    <Badge
                      variant={
                        domain.status === "mapped"
                          ? "default"
                          : domain.status === "in-progress"
                          ? "secondary"
                          : "outline"
                      }
                      className={
                        domain.status === "mapped"
                          ? "bg-green-100 text-green-700"
                          : domain.status === "in-progress"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                      }
                    >
                      {domain.status === "mapped" ? "Complete" : 
                       domain.status === "in-progress" ? "In Progress" : "Pending"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {domain.description}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Variables Mapped</span>
                      <span>{domain.mappedVariables}/{domain.variables}</span>
                    </div>
                    <Progress value={domain.completeness} className="h-2" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <Card>
              <CardHeader>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="mapping">Mapping Rules</TabsTrigger>
                  <TabsTrigger value="validation">Validation</TabsTrigger>
                </TabsList>
              </CardHeader>
              <CardContent>
                <TabsContent value="overview">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Mapping Progress</h3>
                    <div className="space-y-4">
                      {mockDomains.map((domain) => (
                        <div key={domain.id} className="flex items-center space-x-4">
                          <div className="w-4 h-4">
                            {domain.status === "mapped" ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : domain.status === "in-progress" ? (
                              <AlertCircle className="h-4 w-4 text-blue-500" />
                            ) : (
                              <div className="h-4 w-4 rounded-full border-2 border-gray-300" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{domain.name}</div>
                            <Progress value={domain.completeness} className="h-2 mt-1" />
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {domain.completeness}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Button variant="outline" className="h-auto p-4">
                        <div className="text-left">
                          <div className="font-medium">Auto-Generate Mappings</div>
                          <div className="text-sm text-muted-foreground">
                            Use AI to suggest variable mappings
                          </div>
                        </div>
                        <Zap className="h-5 w-5 ml-2" />
                      </Button>
                      <Button variant="outline" className="h-auto p-4">
                        <div className="text-left">
                          <div className="font-medium">Import Standards</div>
                          <div className="text-sm text-muted-foreground">
                            Load standard CDISC mappings
                          </div>
                        </div>
                        <Upload className="h-5 w-5 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="mapping">
                {selectedDomainData ? (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">
                        Mapping Rules for {selectedDomainData.name}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {selectedDomainData.description}
                      </p>
                    </div>

                    <div className="space-y-4">
                      {mockMappingRules
                        .filter(rule => rule.targetDomain === selectedDomainData.name.split(' ')[0])
                        .map((rule) => (
                        <div key={rule.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{rule.sourceField}</Badge>
                              <ArrowRight className="h-4 w-4 text-muted-foreground" />
                              <Badge variant="secondary">{rule.targetVariable}</Badge>
                            </div>
                            <Badge 
                              variant={rule.status === "active" ? "default" : "secondary"}
                              className={rule.status === "active" ? "bg-green-100 text-green-700" : ""}
                            >
                              {rule.status}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            <strong>Transformation:</strong> {rule.transformation}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t pt-4">
                      <Button>
                        <Link2 className="h-4 w-4 mr-2" />
                        Add New Mapping Rule
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Select a Domain</h3>
                    <p className="text-muted-foreground">
                      Choose a domain from the list to view and edit mapping rules
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="validation">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Mapping Validation</h3>
                    <p className="text-muted-foreground mb-4">
                      Validate your mappings against CDISC standards and business rules
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Validation Status</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-green-600">98%</div>
                        <div className="text-sm text-muted-foreground">Compliant</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Issues Found</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-orange-600">3</div>
                        <div className="text-sm text-muted-foreground">Warnings</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Coverage</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-blue-600">89%</div>
                        <div className="text-sm text-muted-foreground">Variables Mapped</div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-t pt-4">
                    <Button className="w-full">
                      <Settings className="h-4 w-4 mr-2" />
                      Run Full Validation
                    </Button>
                  </div>
                </div>
              </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </div>
      </div>
    </div>
  );
}