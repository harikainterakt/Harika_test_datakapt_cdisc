import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search, 
  Download, 
  Copy, 
  ThumbsUp, 
  ThumbsDown, 
  X,
  Bot,
  Sparkles
} from "lucide-react";

interface FAQResponse {
  id: string;
  question: string;
  answer: string;
  confidence: number;
  category: string;
  helpful: boolean | null;
  timestamp: string;
}

// Claude AI will handle the knowledge base dynamically

export default function StandardsAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState<FAQResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const claudeMutation = useMutation({
    mutationFn: async (userQuery: string) => {
      return await apiRequest('/api/standards-assistant', {
        method: 'POST',
        body: { query: userQuery }
      });
    },
    onSuccess: (data) => {
      const claudeResponse: FAQResponse = {
        id: Date.now().toString(),
        question: query,
        answer: data.answer,
        confidence: data.confidence,
        category: data.category,
        helpful: null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setResponse(claudeResponse);
    },
    onError: (error) => {
      console.error('Standards Assistant error:', error);
      const errorResponse: FAQResponse = {
        id: Date.now().toString(),
        question: query,
        answer: "I'm sorry, I encountered an error processing your question. Please try again or contact support if the issue persists.",
        confidence: 0.5,
        category: "System Error",
        helpful: null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setResponse(errorResponse);
    }
  });

  const handleSearch = async () => {
    if (!query.trim()) return;
    claudeMutation.mutate(query);
  };

  const handleCopy = () => {
    if (response) {
      navigator.clipboard.writeText(response.answer);
    }
  };

  const handleDownload = () => {
    if (response) {
      const content = `Question: ${response.question}\n\nAnswer: ${response.answer}\n\nCategory: ${response.category}\nConfidence: ${Math.round(response.confidence * 100)}%\nTime: ${response.timestamp}`;
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `faq-response-${response.id}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleFeedback = (helpful: boolean) => {
    if (response) {
      setResponse({ ...response, helpful });
    }
  };

  const handleClear = () => {
    setQuery("");
    setResponse(null);
  };

  if (!isOpen) {
    return (
      <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-clinical-blue/20">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-clinical-blue/10 rounded-full">
                <Bot className="h-5 w-5 text-clinical-blue" />
              </div>
              <div>
                <h3 className="font-semibold text-clinical-blue">Standards Assistant</h3>
                <p className="text-sm text-muted-foreground">
                  Ask about modules, workflows, or CDISC standards
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setIsOpen(true)}
              className="bg-clinical-blue hover:bg-clinical-blue/90 text-white"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Ask Question
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-clinical-blue/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-clinical-blue flex items-center">
            <Bot className="h-5 w-5 mr-2" />
            Standards Assistant
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              disabled={!response}
              className="text-xs"
            >
              <Download className="h-3 w-3 mr-1" />
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="text-xs"
            >
              <X className="h-3 w-3 mr-1" />
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search Input */}
        <div className="flex space-x-2">
          <Input
            placeholder="Ask about modules, workflows, licensing, or CDISC standards..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button 
            onClick={handleSearch}
            disabled={claudeMutation.isPending || !query.trim()}
            className="bg-clinical-blue hover:bg-clinical-blue/90 text-white"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {/* Welcome Message */}
        {!response && !claudeMutation.isPending && (
          <div className="flex items-start space-x-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <Avatar className="h-8 w-8 bg-clinical-blue">
              <AvatarFallback className="text-white text-xs">AI</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">
                Welcome! I'm the Standards Assistant powered by HakaseAI. I can help you understand the Datakapt CDISC platform's modules, workflows, and best practices. What would you like to know?
              </p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {claudeMutation.isPending && (
          <div className="flex items-start space-x-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <Avatar className="h-8 w-8 bg-clinical-blue">
              <AvatarFallback className="text-white text-xs">AI</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <div className="animate-pulse w-2 h-2 bg-clinical-blue rounded-full"></div>
                <div className="animate-pulse w-2 h-2 bg-clinical-blue rounded-full" style={{animationDelay: '0.2s'}}></div>
                <div className="animate-pulse w-2 h-2 bg-clinical-blue rounded-full" style={{animationDelay: '0.4s'}}></div>
                <span className="text-sm text-muted-foreground ml-2">HakaseAI is analyzing your question...</span>
              </div>
            </div>
          </div>
        )}

        {/* Response */}
        {response && (
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Avatar className="h-8 w-8 bg-clinical-blue">
                <AvatarFallback className="text-white text-xs">AI</AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-muted-foreground">{response.timestamp}</span>
                  <Badge variant="secondary" className="text-xs">
                    {Math.round(response.confidence * 100)}% confidence
                  </Badge>
                </div>
                <p className="text-sm leading-relaxed">{response.answer}</p>
                
                {/* Action Buttons */}
                <div className="flex items-center space-x-2 pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="text-xs"
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDownload}
                    className="text-xs"
                  >
                    <Download className="h-3 w-3 mr-1" />
                    Download
                  </Button>
                  <div className="flex items-center space-x-1 ml-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback(true)}
                      className={`text-xs ${response.helpful === true ? 'text-green-600' : 'text-muted-foreground'}`}
                    >
                      <ThumbsUp className="h-3 w-3 mr-1" />
                      Helpful
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFeedback(false)}
                      className={`text-xs ${response.helpful === false ? 'text-red-600' : 'text-muted-foreground'}`}
                    >
                      <ThumbsDown className="h-3 w-3 mr-1" />
                      Not helpful
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}