import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { TriangleAlert, AlertCircle, Info, Wrench, BookOpen } from "lucide-react";

interface ValidationResult {
  id: string;
  ruleId: string;
  severity: "error" | "warning" | "info";
  message: string;
  location: {
    domain?: string;
    variable?: string;
    records?: number[];
  };
  fixAvailable: boolean;
  fixApplied: boolean;
}

interface ValidationSummary {
  totalRecords: number;
  passed: number;
  warnings: number;
  errors: number;
}

interface ValidationResultsProps {
  summary: ValidationSummary;
  results: ValidationResult[];
  onAutoFix?: (resultId: string) => void;
  onLearnMore?: (ruleId: string) => void;
}

export default function ValidationResults({ 
  summary, 
  results, 
  onAutoFix, 
  onLearnMore 
}: ValidationResultsProps) {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error":
        return <TriangleAlert className="h-4 w-4 text-red-500" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      case "info":
        return <Info className="h-4 w-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "bg-red-50 border-red-200 text-red-700";
      case "warning":
        return "bg-yellow-50 border-yellow-200 text-yellow-700";
      case "info":
        return "bg-blue-50 border-blue-200 text-blue-700";
      default:
        return "bg-gray-50 border-gray-200 text-gray-700";
    }
  };

  const getSeverityButtonColor = (severity: string) => {
    switch (severity) {
      case "error":
        return "bg-red-500 hover:bg-red-600 border-red-500 text-red-500 hover:bg-red-50";
      case "warning":
        return "bg-yellow-500 hover:bg-yellow-600 border-yellow-500 text-yellow-500 hover:bg-yellow-50";
      case "info":
        return "bg-blue-500 hover:bg-blue-600 border-blue-500 text-blue-500 hover:bg-blue-50";
      default:
        return "bg-gray-500 hover:bg-gray-600 border-gray-500 text-gray-500 hover:bg-gray-50";
    }
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold text-clinical-text">Validation Results</h3>
        <p className="text-sm text-clinical-slate">Real-time validation with educational feedback</p>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Validation Status</span>
            <span className="text-sm text-clinical-slate">{summary.totalRecords.toLocaleString()} records processed</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <div className="text-xl font-bold text-clinical-success">{summary.passed.toLocaleString()}</div>
              <div className="text-xs text-clinical-slate">Passed</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-500">{summary.warnings}</div>
              <div className="text-xs text-clinical-slate">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-500">{summary.errors}</div>
              <div className="text-xs text-clinical-slate">Errors</div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {results.map((result) => (
            <Alert key={result.id} className={getSeverityColor(result.severity)}>
              <div className="flex items-start space-x-2">
                {getSeverityIcon(result.severity)}
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium capitalize">{result.severity}</span>
                    <Badge variant="outline" className="text-xs">
                      {result.ruleId}
                    </Badge>
                  </div>
                  <AlertDescription className="text-sm mb-2">
                    {result.message}
                  </AlertDescription>
                  {result.location.domain && (
                    <p className="text-xs text-muted-foreground mb-2">
                      Domain: {result.location.domain}
                      {result.location.variable && ` | Variable: ${result.location.variable}`}
                      {result.location.records && ` | Records: ${result.location.records.join(", ")}`}
                    </p>
                  )}
                  <div className="flex space-x-2">
                    {result.fixAvailable && !result.fixApplied && (
                      <Button
                        size="sm"
                        onClick={() => onAutoFix?.(result.id)}
                        className={`text-xs px-3 py-1 ${getSeverityButtonColor(result.severity).split(" ")[0]} text-white hover:${getSeverityButtonColor(result.severity).split(" ")[1]}`}
                      >
                        <Wrench className="h-3 w-3 mr-1" />
                        Auto-fix
                      </Button>
                    )}
                    {result.fixApplied && (
                      <Badge variant="outline" className="text-xs text-clinical-success">
                        Fixed
                      </Badge>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onLearnMore?.(result.ruleId)}
                      className={`text-xs px-3 py-1 border-${getSeverityButtonColor(result.severity).split("-")[1]}-500 text-${getSeverityButtonColor(result.severity).split("-")[1]}-500 hover:bg-${getSeverityButtonColor(result.severity).split("-")[1]}-50`}
                    >
                      <BookOpen className="h-3 w-3 mr-1" />
                      Learn More
                    </Button>
                  </div>
                </div>
              </div>
            </Alert>
          ))}
        </div>

        {results.length === 0 && (
          <div className="text-center py-8">
            <div className="text-clinical-success text-4xl mb-2">✓</div>
            <p className="text-clinical-text font-medium">All validations passed!</p>
            <p className="text-sm text-clinical-slate">Your data meets all CDISC compliance requirements.</p>
          </div>
        )}

        {results.length > 0 && (
          <Button className="w-full mt-4 clinical-btn-primary">
            View Full Report
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
