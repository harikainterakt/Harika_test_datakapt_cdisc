import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Brain, Sparkles, Database, MessageSquare, Loader2, Zap } from "lucide-react";

interface HakaseAIIntegrationProps {
  context?: string;
  onAnalysis?: (analysis: any) => void;
}

interface AIAnalysis {
  insights: string[];
  recommendations: string[];
  dataQuality: {
    score: number;
    issues: string[];
  };
  compliance: {
    cdisc: boolean;
    send: boolean;
    warnings: string[];
  };
}

const mockAnalysis: AIAnalysis = {
  insights: [
    "Protocol shows high feasibility score of 85/100 for CDISC compliance",
    "Identified 12 primary domains with optimal visit scheduling",
    "Data structure suggests efficient SDTM mapping potential"
  ],
  recommendations: [
    "Consider implementing adaptive randomization for better enrollment",
    "Add biomarker collection at Week 4 for enhanced analysis",
    "Optimize primary endpoint timing based on historical data patterns"
  ],
  dataQuality: {
    score: 92,
    issues: [
      "Missing laboratory normal ranges for 2 sites",
      "Inconsistent date formats in screening logs"
    ]
  },
  compliance: {
    cdisc: true,
    send: true,
    warnings: [
      "USUBJID format should follow study-specific conventions",
      "Consider adding EPOCH variable for better traceability"
    ]
  }
};

export default function HakaseAIIntegration({ context, onAnalysis }: HakaseAIIntegrationProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [userQuery, setUserQuery] = useState("");

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    // Simulate API call to HakaseAI
    await new Promise(resolve => setTimeout(resolve, 2000));
    setAnalysis(mockAnalysis);
    setIsAnalyzing(false);
    onAnalysis?.(mockAnalysis);
  };

  const handleQuerySubmit = async () => {
    if (!userQuery.trim()) return;
    
    setIsAnalyzing(true);
    // Simulate HakaseAI-powered query processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Mock response based on query
    const mockResponse = {
      ...mockAnalysis,
      insights: [
        `Based on your query: "${userQuery}"`,
        "HakaseAI analyzed multiple database sources for optimal recommendations",
        "HakaseAI processed your request using advanced clinical trial knowledge"
      ]
    };
    
    setAnalysis(mockResponse);
    setIsAnalyzing(false);
    setUserQuery("");
  };

  return (
    <div className="space-y-6">
      {/* HakaseAI Header */}
      <Card>
        <CardHeader className="border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-clinical-text">HakaseAI Intelligence</h3>
                <p className="text-sm text-clinical-slate">Advanced AI analysis with multi-database integration</p>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
              <Sparkles className="h-3 w-3 mr-1" />
              HakaseAI
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4 mb-4">
            <Database className="h-5 w-5 text-clinical-blue" />
            <span className="text-sm text-clinical-slate">
              Connected to 15+ clinical databases including FDA, EMA, and proprietary trial repositories
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Button 
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="clinical-btn-primary"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Brain className="h-4 w-4 mr-2" />
              )}
              Run HakaseAI Analysis
            </Button>
            
            <div className="flex items-center space-x-2">
              <Textarea
                placeholder="Ask HakaseAI anything about your protocol..."
                value={userQuery}
                onChange={(e) => setUserQuery(e.target.value)}
                className="flex-1 min-h-[40px] resize-none"
                rows={1}
              />
              <Button
                onClick={handleQuerySubmit}
                disabled={isAnalyzing || !userQuery.trim()}
                variant="outline"
                className="clinical-btn-secondary"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Insights */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5 text-purple-500" />
                <h4 className="text-lg font-semibold text-clinical-text">AI Insights</h4>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-clinical-slate">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center space-x-2">
                <Brain className="h-5 w-5 text-blue-500" />
                <h4 className="text-lg font-semibold text-clinical-text">HakaseAI Recommendations</h4>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {analysis.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-clinical-slate">{rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Data Quality */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Database className="h-5 w-5 text-clinical-blue" />
                  <h4 className="text-lg font-semibold text-clinical-text">Data Quality</h4>
                </div>
                <Badge className="bg-clinical-success text-white">
                  Score: {analysis.dataQuality.score}/100
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                {analysis.dataQuality.issues.map((issue, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-sm text-clinical-slate">{issue}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Compliance */}
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-clinical-success" />
                <h4 className="text-lg font-semibold text-clinical-text">Compliance Status</h4>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">CDISC Compliance</span>
                  <Badge className={analysis.compliance.cdisc ? "bg-clinical-success" : "bg-red-500"}>
                    {analysis.compliance.cdisc ? "Compliant" : "Issues Found"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">SEND Compliance</span>
                  <Badge className={analysis.compliance.send ? "bg-clinical-success" : "bg-red-500"}>
                    {analysis.compliance.send ? "Compliant" : "Issues Found"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  {analysis.compliance.warnings.map((warning, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                      <p className="text-sm text-clinical-slate">{warning}</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}