import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Upload, 
  FileSpreadsheet, 
  Database, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  Download, 
  Eye,
  Users,
  TestTube,
  Microscope,
  Activity,
  BarChart3,
  Target
} from "lucide-react";

interface SendDataImportProps {
  projectId: string;
  onImportComplete?: (data: any) => void;
}

// Sample data formats for each SEND domain
const sampleDataFormats = {
  DM: {
    name: "Demographics (DM)",
    description: "Animal demographics and study assignment",
    requiredColumns: ["USUBJID", "SPECIES", "STRAIN", "SEX", "AGE", "AGEUNIT", "SETCD"],
    sampleData: [
      {
        USUBJID: "001-001",
        SPECIES: "RAT",
        STRAIN: "SPRAGUE-DAWLEY",
        SEX: "M",
        AGE: "56",
        AGEUNIT: "DAYS",
        SETCD: "CONTROL"
      },
      {
        USUBJID: "001-002", 
        SPECIES: "RAT",
        STRAIN: "SPRAGUE-DAWLEY",
        SEX: "F",
        AGE: "56",
        AGEUNIT: "DAYS",
        SETCD: "LOW_DOSE"
      }
    ]
  },
  EX: {
    name: "Exposure (EX)",
    description: "Dosing and exposure information",
    requiredColumns: ["USUBJID", "EXTRT", "EXDOSE", "EXDOSU", "EXROUTE", "EXSTDY", "EXENDY"],
    sampleData: [
      {
        USUBJID: "001-001",
        EXTRT: "VEHICLE",
        EXDOSE: "0",
        EXDOSU: "mg/kg",
        EXROUTE: "IV",
        EXSTDY: "1",
        EXENDY: "14"
      },
      {
        USUBJID: "001-002",
        EXTRT: "TEST_ARTICLE",
        EXDOSE: "10",
        EXDOSU: "mg/kg",
        EXROUTE: "IV",
        EXSTDY: "1",
        EXENDY: "14"
      }
    ]
  },
  LB: {
    name: "Laboratory Tests (LB)",
    description: "Clinical pathology and laboratory test results",
    requiredColumns: ["USUBJID", "LBTEST", "LBCAT", "LBSTRESN", "LBSTRESU", "LBDY", "LBSPEC"],
    sampleData: [
      {
        USUBJID: "001-001",
        LBTEST: "Alanine Aminotransferase",
        LBCAT: "CHEMISTRY",
        LBSTRESN: "45",
        LBSTRESU: "U/L",
        LBDY: "15",
        LBSPEC: "SERUM"
      },
      {
        USUBJID: "001-002",
        LBTEST: "Hemoglobin",
        LBCAT: "HEMATOLOGY",
        LBSTRESN: "14.2",
        LBSTRESU: "g/dL",
        LBDY: "15",
        LBSPEC: "BLOOD"
      }
    ]
  },
  MA: {
    name: "Macroscopic Findings (MA)",
    description: "Gross pathology observations",
    requiredColumns: ["USUBJID", "MAORRES", "MAORRES", "MACAT", "MALOC", "MADY"],
    sampleData: [
      {
        USUBJID: "001-003",
        MAORRES: "PALE_DISCOLORATION",
        MACAT: "ORGAN_EXAMINATION",
        MALOC: "LIVER",
        MADY: "15",
        MASEV: "MILD"
      }
    ]
  },
  MI: {
    name: "Microscopic Findings (MI)",
    description: "Histopathology observations",
    requiredColumns: ["USUBJID", "MIORRES", "MICAT", "MILOC", "MIDY", "MISEV"],
    sampleData: [
      {
        USUBJID: "001-003",
        MIORRES: "TUBULAR_DEGENERATION",
        MICAT: "HISTOPATHOLOGY",
        MILOC: "KIDNEY",
        MIDY: "15",
        MISEV: "MINIMAL"
      }
    ]
  },
  BW: {
    name: "Body Weight (BW)",
    description: "Animal body weight measurements",
    requiredColumns: ["USUBJID", "BWSTRESN", "BWSTRESU", "BWDY"],
    sampleData: [
      {
        USUBJID: "001-001",
        BWSTRESN: "298.5",
        BWSTRESU: "g",
        BWDY: "1"
      },
      {
        USUBJID: "001-001",
        BWSTRESN: "315.2",
        BWSTRESU: "g",
        BWDY: "8"
      }
    ]
  }
};

export default function SendDataImport({ projectId, onImportComplete }: SendDataImportProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>("DM");
  const [importMethod, setImportMethod] = useState<string>("csv");
  const [csvData, setCsvData] = useState<string>("");
  const [manualData, setManualData] = useState<any>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setCsvData(text);
        toast({
          title: "File uploaded",
          description: `${file.name} has been uploaded successfully.`,
        });
      };
      reader.readAsText(file);
    }
  };

  const handleImport = async () => {
    setIsProcessing(true);
    
    try {
      const formData = new FormData();
      formData.append('domain', selectedDomain);
      formData.append('importMethod', importMethod);
      
      if (importMethod === 'csv' && csvData) {
        // Create a blob from CSV data and append as file
        const blob = new Blob([csvData], { type: 'text/csv' });
        const file = new File([blob], `${selectedDomain}_data.csv`, { type: 'text/csv' });
        formData.append('file', file);
      } else if (importMethod === 'manual') {
        formData.append('data', JSON.stringify(manualData));
      }
      
      const response = await fetch(`/api/projects/${projectId}/send-import`, {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        throw new Error('Import failed');
      }
      
      const result = await response.json();
      
      toast({
        title: "Import successful",
        description: `${result.successful} of ${result.processed} records imported successfully for ${selectedDomain} domain.`,
      });
      
      if (onImportComplete) {
        onImportComplete({ domain: selectedDomain, method: importMethod, result });
      }
      
      // Reset form
      setCsvData("");
      setManualData({});
      
    } catch (error) {
      console.error('Import error:', error);
      toast({
        title: "Import failed",
        description: "There was an error importing the data. Please check the format and try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadTemplate = (domain: string) => {
    const domainData = sampleDataFormats[domain as keyof typeof sampleDataFormats];
    const headers = domainData.requiredColumns.join(",");
    const rows = domainData.sampleData.map(row => 
      domainData.requiredColumns.map(col => row[col] || "").join(",")
    ).join("\n");
    
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${domain}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case "DM": return Users;
      case "EX": return TestTube;
      case "LB": return Activity;
      case "MA": return Eye;
      case "MI": return Microscope;
      case "BW": return BarChart3;
      default: return Database;
    }
  };

  const currentDomain = sampleDataFormats[selectedDomain as keyof typeof sampleDataFormats];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">SEND Data Import</h3>
          <p className="text-sm text-muted-foreground">
            Import nonclinical study data in SEND format
          </p>
        </div>
        <Badge variant="outline" className="bg-purple-50 text-purple-700">
          Project: {projectId.slice(0, 8)}...
        </Badge>
      </div>

      <Tabs defaultValue="import" className="space-y-4">
        <TabsList>
          <TabsTrigger value="import">Import Data</TabsTrigger>
          <TabsTrigger value="formats">Data Formats</TabsTrigger>
          <TabsTrigger value="validation">Validation Rules</TabsTrigger>
        </TabsList>

        <TabsContent value="import" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>Select SEND Domain</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {Object.entries(sampleDataFormats).map(([domain, info]) => {
                  const Icon = getDomainIcon(domain);
                  return (
                    <Button
                      key={domain}
                      variant={selectedDomain === domain ? "default" : "outline"}
                      className="h-auto p-4 flex flex-col items-center space-y-2"
                      onClick={() => setSelectedDomain(domain)}
                    >
                      <Icon className="h-5 w-5" />
                      <div className="text-center">
                        <div className="font-medium">{domain}</div>
                        <div className="text-xs text-muted-foreground">
                          {info.name.split(' ')[0]}
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </div>

              {currentDomain && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>{currentDomain.name}</strong>: {currentDomain.description}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Import Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-4">
                <Button
                  variant={importMethod === "csv" ? "default" : "outline"}
                  onClick={() => setImportMethod("csv")}
                  className="flex items-center space-x-2"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>CSV Upload</span>
                </Button>
                <Button
                  variant={importMethod === "manual" ? "default" : "outline"}
                  onClick={() => setImportMethod("manual")}
                  className="flex items-center space-x-2"
                >
                  <Database className="h-4 w-4" />
                  <span>Manual Entry</span>
                </Button>
              </div>

              {importMethod === "csv" && (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="outline"
                      onClick={() => downloadTemplate(selectedDomain)}
                      className="flex items-center space-x-2"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download Template</span>
                    </Button>
                    <Input
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleFileUpload}
                      className="flex-1"
                    />
                  </div>

                  {csvData && (
                    <div className="space-y-2">
                      <Label>CSV Preview</Label>
                      <Textarea
                        value={csvData.substring(0, 500) + (csvData.length > 500 ? "..." : "")}
                        readOnly
                        className="h-32"
                      />
                    </div>
                  )}
                </div>
              )}

              {importMethod === "manual" && currentDomain && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {currentDomain.requiredColumns.map((column) => (
                      <div key={column} className="space-y-1">
                        <Label>{column}</Label>
                        <Input
                          placeholder={`Enter ${column}`}
                          value={manualData[column] || ""}
                          onChange={(e) => setManualData(prev => ({
                            ...prev,
                            [column]: e.target.value
                          }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-4">
                <Button
                  onClick={handleImport}
                  disabled={isProcessing || (importMethod === "csv" && !csvData)}
                  className="flex items-center space-x-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>Import Data</span>
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SEND Data Formats</CardTitle>
              <p className="text-sm text-muted-foreground">
                Required columns and sample data for each SEND domain
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.entries(sampleDataFormats).map(([domain, info]) => {
                  const Icon = getDomainIcon(domain);
                  return (
                    <div key={domain} className="border rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-3">
                        <Icon className="h-5 w-5 text-blue-600" />
                        <h4 className="font-medium">{domain} - {info.name}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{info.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">Required Columns</Badge>
                          <span className="text-sm">{info.requiredColumns.join(", ")}</span>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                {info.requiredColumns.map((col) => (
                                  <TableHead key={col}>{col}</TableHead>
                                ))}
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {info.sampleData.map((row, idx) => (
                                <TableRow key={idx}>
                                  {info.requiredColumns.map((col) => (
                                    <TableCell key={col} className="font-mono text-sm">
                                      {row[col] || ""}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SEND Validation Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Required Fields:</strong> All required columns must be present and contain valid data
                  </AlertDescription>
                </Alert>

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Data Types:</strong> Numeric fields must contain valid numbers, dates must be in ISO format
                  </AlertDescription>
                </Alert>

                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Controlled Terminology:</strong> Values must match SEND controlled terminology where applicable
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h4 className="font-medium">Common Validation Rules:</h4>
                  <ul className="space-y-2 text-sm">
                    <li>• USUBJID must be unique within the study</li>
                    <li>• SPECIES must be from controlled terminology (RAT, MOUSE, DOG, etc.)</li>
                    <li>• SEX must be M or F</li>
                    <li>• Numeric results must be within reasonable ranges</li>
                    <li>• Date fields must be in ISO 8601 format</li>
                    <li>• Units must match controlled terminology</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}