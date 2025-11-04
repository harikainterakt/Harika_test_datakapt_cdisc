import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Eye,
  DollarSign,
  Users,
  Shield,
  Scale,
  Calendar,
  Brain,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowRight,
  Lightbulb,
  Target,
  BarChart3,
  Activity,
  Globe,
  Award,
  Settings,
  Filter
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function ProtocolOptimizationPage() {
  const [location] = useLocation();
  const [activeView, setActiveView] = useState("overview");

  // Demo data for project
  const projectId = "550e8400-e29b-41d4-a716-446655440000";

  // Parse URL parameters to determine the view
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const view = urlParams.get('view');
    
    if (view && ['overview', 'cost', 'enrollment', 'risk', 'regulatory', 'timeline', 'insights'].includes(view)) {
      setActiveView(view);
    }
  }, [location]);

  // Sample optimization data
  const optimizationData = {
    overview: {
      totalRecommendations: 24,
      potentialSavings: "$2.3M",
      timelineSavings: "8 weeks",
      riskReduction: "35%",
      complianceScore: 94
    },
    costOptimization: {
      totalPotentialSavings: "$2.3M",
      categories: [
        { name: "Site Selection", current: "$1.2M", optimized: "$950K", savings: "$250K" },
        { name: "Patient Recruitment", current: "$800K", optimized: "$600K", savings: "$200K" },
        { name: "Endpoint Assessments", current: "$500K", optimized: "$400K", savings: "$100K" },
        { name: "Laboratory Tests", current: "$300K", optimized: "$250K", savings: "$50K" }
      ]
    },
    enrollmentOptimization: {
      currentTimeline: "18 months",
      optimizedTimeline: "12 months",
      strategies: [
        { name: "Expanded Site Network", impact: "40% faster enrollment", priority: "high" },
        { name: "Digital Pre-screening", impact: "25% better conversion", priority: "medium" },
        { name: "Patient Referral Program", impact: "30% more referrals", priority: "high" }
      ]
    },
    riskMitigation: {
      totalRisks: 18,
      highRisks: 3,
      mediumRisks: 8,
      lowRisks: 7,
      mitigationStrategies: [
        { risk: "Regulatory Changes", probability: "high", impact: "critical", mitigation: "Early FDA engagement" },
        { risk: "Slow Enrollment", probability: "medium", impact: "high", mitigation: "Backup site activation" },
        { risk: "Data Quality Issues", probability: "low", impact: "medium", mitigation: "Enhanced monitoring" }
      ]
    }
  };

  const { data: optimizationResults } = useQuery({
    queryKey: ['/api/projects', projectId, 'optimization-results'],
  });

  const submenuItems = [
    { id: "overview", label: "Overview", icon: Eye, description: "Complete optimization summary" },
    { id: "cost", label: "Cost Optimization", icon: DollarSign, description: "Budget and cost analysis" },
    { id: "enrollment", label: "Enrollment", icon: Users, description: "Patient recruitment strategies" },
    { id: "risk", label: "Risk Mitigation", icon: Shield, description: "Risk assessment and mitigation" },
    { id: "regulatory", label: "Regulatory", icon: Scale, description: "Compliance and regulatory optimization" },
    { id: "timeline", label: "Timeline", icon: Calendar, description: "Schedule optimization" },
    { id: "insights", label: "AI Insights", icon: Brain, description: "Advanced AI recommendations" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Protocol Optimization</h1>
          <p className="text-muted-foreground">
            AI-powered optimization recommendations for your clinical protocol
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Submenu Navigation */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Optimization Categories</CardTitle>
          <CardDescription>Select an optimization category to view detailed recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {submenuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant={activeView === item.id ? "default" : "outline"}
                  className="h-auto p-4 flex-col items-start justify-start text-left"
                  onClick={() => setActiveView(item.id)}
                >
                  <div className="flex items-center w-full mb-2">
                    <Icon className="h-5 w-5 mr-2" />
                    <span className="font-medium">{item.label}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Content Area */}
      <div className="space-y-6">
        {/* Overview */}
        {activeView === "overview" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Eye className="h-5 w-5 mr-2" />
                  Optimization Overview
                </CardTitle>
                <CardDescription>Complete summary of optimization opportunities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-clinical-blue">{optimizationData.overview.totalRecommendations}</div>
                    <div className="text-sm text-muted-foreground">Total Recommendations</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{optimizationData.overview.potentialSavings}</div>
                    <div className="text-sm text-muted-foreground">Potential Savings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{optimizationData.overview.timelineSavings}</div>
                    <div className="text-sm text-muted-foreground">Timeline Savings</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{optimizationData.overview.riskReduction}</div>
                    <div className="text-sm text-muted-foreground">Risk Reduction</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-clinical-blue">{optimizationData.overview.complianceScore}%</div>
                    <div className="text-sm text-muted-foreground">Compliance Score</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Top Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { title: "Optimize Site Selection", impact: "High", savings: "$250K" },
                      { title: "Implement Digital Recruitment", impact: "Medium", savings: "$200K" },
                      { title: "Streamline Endpoint Assessments", impact: "Medium", savings: "$100K" }
                    ].map((rec, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <div className="font-medium">{rec.title}</div>
                          <div className="text-sm text-muted-foreground">Impact: {rec.impact}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-green-600">{rec.savings}</div>
                          <Button size="sm" variant="outline">
                            <ArrowRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Optimization Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { category: "Cost Optimization", progress: 75, status: "In Progress" },
                      { category: "Timeline Optimization", progress: 50, status: "Planning" },
                      { category: "Risk Mitigation", progress: 90, status: "Near Complete" }
                    ].map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>{item.category}</span>
                          <span className="text-muted-foreground">{item.status}</span>
                        </div>
                        <Progress value={item.progress} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Cost Optimization */}
        {activeView === "cost" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Cost Optimization Analysis
                </CardTitle>
                <CardDescription>Detailed cost analysis and optimization recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold">Cost Categories</h3>
                        <Badge variant="secondary">Total Savings: {optimizationData.costOptimization.totalPotentialSavings}</Badge>
                      </div>
                      <div className="space-y-3">
                        {optimizationData.costOptimization.categories.map((category, index) => (
                          <Card key={index}>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium">{category.name}</h4>
                                <Badge variant="outline" className="text-green-600">{category.savings}</Badge>
                              </div>
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                  <div className="text-muted-foreground">Current</div>
                                  <div className="font-medium">{category.current}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Optimized</div>
                                  <div className="font-medium">{category.optimized}</div>
                                </div>
                                <div>
                                  <div className="text-muted-foreground">Savings</div>
                                  <div className="font-bold text-green-600">{category.savings}</div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Implementation Priority</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {[
                            { action: "Negotiate site fees", priority: "high", impact: "$250K" },
                            { action: "Optimize recruitment budget", priority: "high", impact: "$200K" },
                            { action: "Reduce assessment frequency", priority: "medium", impact: "$100K" }
                          ].map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-2 border rounded">
                              <div>
                                <div className="text-sm font-medium">{item.action}</div>
                                <Badge 
                                  variant={item.priority === "high" ? "destructive" : "secondary"}
                                  className="text-xs"
                                >
                                  {item.priority}
                                </Badge>
                              </div>
                              <div className="text-sm font-bold text-green-600">{item.impact}</div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Enrollment Optimization */}
        {activeView === "enrollment" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Enrollment Optimization
                </CardTitle>
                <CardDescription>Patient recruitment strategies and timeline optimization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Timeline Improvement</h3>
                      <Badge variant="secondary">6 months saved</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 border rounded">
                        <div className="text-2xl font-bold text-red-600">{optimizationData.enrollmentOptimization.currentTimeline}</div>
                        <div className="text-sm text-muted-foreground">Current Timeline</div>
                      </div>
                      <div className="text-center p-4 border rounded">
                        <div className="text-2xl font-bold text-green-600">{optimizationData.enrollmentOptimization.optimizedTimeline}</div>
                        <div className="text-sm text-muted-foreground">Optimized Timeline</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Optimization Strategies</h3>
                    <div className="space-y-3">
                      {optimizationData.enrollmentOptimization.strategies.map((strategy, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{strategy.name}</h4>
                              <Badge variant={strategy.priority === "high" ? "destructive" : "secondary"}>
                                {strategy.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{strategy.impact}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Risk Mitigation */}
        {activeView === "risk" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Risk Mitigation Analysis
                </CardTitle>
                <CardDescription>Comprehensive risk assessment and mitigation strategies</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Risk Summary</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center">
                          <AlertTriangle className="h-4 w-4 mr-2 text-red-500" />
                          <span>High Risk</span>
                        </div>
                        <Badge variant="destructive">{optimizationData.riskMitigation.highRisks}</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-2 text-orange-500" />
                          <span>Medium Risk</span>
                        </div>
                        <Badge variant="secondary">{optimizationData.riskMitigation.mediumRisks}</Badge>
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center">
                          <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                          <span>Low Risk</span>
                        </div>
                        <Badge variant="outline">{optimizationData.riskMitigation.lowRisks}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-2">
                    <h3 className="text-lg font-semibold mb-4">Mitigation Strategies</h3>
                    <div className="space-y-3">
                      {optimizationData.riskMitigation.mitigationStrategies.map((strategy, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{strategy.risk}</h4>
                              <div className="flex space-x-2">
                                <Badge variant={strategy.probability === "high" ? "destructive" : strategy.probability === "medium" ? "secondary" : "outline"}>
                                  {strategy.probability}
                                </Badge>
                                <Badge variant={strategy.impact === "critical" ? "destructive" : strategy.impact === "high" ? "secondary" : "outline"}>
                                  {strategy.impact}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground">{strategy.mitigation}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Regulatory Optimization */}
        {activeView === "regulatory" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Scale className="h-5 w-5 mr-2" />
                  Regulatory Optimization
                </CardTitle>
                <CardDescription>Compliance optimization and regulatory strategy</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Compliance Score</h3>
                    <div className="text-center p-6 border rounded">
                      <div className="text-4xl font-bold text-clinical-blue">94%</div>
                      <div className="text-sm text-muted-foreground">Current Compliance</div>
                      <Progress value={94} className="mt-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Regulatory Recommendations</h3>
                    <div className="space-y-3">
                      {[
                        { title: "Early FDA Meeting", status: "recommended", impact: "high" },
                        { title: "ICH GCP Training", status: "required", impact: "medium" },
                        { title: "Data Integrity Review", status: "optional", impact: "low" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded">
                          <div>
                            <div className="font-medium">{item.title}</div>
                            <div className="text-sm text-muted-foreground">Impact: {item.impact}</div>
                          </div>
                          <Badge variant={item.status === "required" ? "destructive" : "secondary"}>
                            {item.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Timeline Optimization */}
        {activeView === "timeline" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Timeline Optimization
                </CardTitle>
                <CardDescription>Study timeline analysis and optimization opportunities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Timeline Comparison</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border rounded">
                        <div>
                          <div className="font-medium">Current Timeline</div>
                          <div className="text-sm text-muted-foreground">Full study duration</div>
                        </div>
                        <div className="text-xl font-bold text-red-600">36 months</div>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded">
                        <div>
                          <div className="font-medium">Optimized Timeline</div>
                          <div className="text-sm text-muted-foreground">With recommendations</div>
                        </div>
                        <div className="text-xl font-bold text-green-600">28 months</div>
                      </div>
                      <div className="flex items-center justify-between p-4 border rounded bg-green-50">
                        <div>
                          <div className="font-medium">Time Savings</div>
                          <div className="text-sm text-muted-foreground">Total reduction</div>
                        </div>
                        <div className="text-xl font-bold text-green-600">8 months</div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Critical Path Optimization</h3>
                    <div className="space-y-3">
                      {[
                        { phase: "Site Activation", current: "4 months", optimized: "2 months", savings: "2 months" },
                        { phase: "Patient Recruitment", current: "18 months", optimized: "12 months", savings: "6 months" },
                        { phase: "Data Analysis", current: "6 months", optimized: "6 months", savings: "0 months" }
                      ].map((phase, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{phase.phase}</h4>
                              <Badge variant="outline" className="text-green-600">{phase.savings}</Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-sm">
                              <div>
                                <div className="text-muted-foreground">Current</div>
                                <div className="font-medium">{phase.current}</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">Optimized</div>
                                <div className="font-medium">{phase.optimized}</div>
                              </div>
                              <div>
                                <div className="text-muted-foreground">Savings</div>
                                <div className="font-bold text-green-600">{phase.savings}</div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* AI Insights */}
        {activeView === "insights" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Brain className="h-5 w-5 mr-2" />
                  AI-Powered Insights
                </CardTitle>
                <CardDescription>Advanced AI analysis and predictive recommendations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Predictive Analytics</h3>
                    <div className="space-y-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <TrendingUp className="h-4 w-4 mr-2 text-green-500" />
                              <span className="font-medium">Enrollment Success</span>
                            </div>
                            <Badge variant="secondary">89% confidence</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Based on historical data and site capabilities, enrollment is predicted to complete 2 months early.
                          </p>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <AlertTriangle className="h-4 w-4 mr-2 text-orange-500" />
                              <span className="font-medium">Budget Risk</span>
                            </div>
                            <Badge variant="secondary">72% confidence</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Current budget allocation may exceed planned costs by 15% without optimization.
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Smart Recommendations</h3>
                    <div className="space-y-3">
                      {[
                        { 
                          title: "Dynamic Site Selection", 
                          description: "AI-optimized site selection based on real-time performance data",
                          impact: "25% faster enrollment",
                          confidence: "high"
                        },
                        { 
                          title: "Adaptive Trial Design", 
                          description: "Implement adaptive randomization based on interim analysis",
                          impact: "30% sample size reduction",
                          confidence: "medium"
                        },
                        { 
                          title: "Predictive Monitoring", 
                          description: "AI-powered risk-based monitoring system",
                          impact: "40% monitoring cost reduction",
                          confidence: "high"
                        }
                      ].map((insight, index) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{insight.title}</h4>
                              <Badge variant={insight.confidence === "high" ? "default" : "secondary"}>
                                {insight.confidence}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
                            <div className="flex items-center">
                              <Lightbulb className="h-3 w-3 mr-1 text-yellow-500" />
                              <span className="text-sm font-medium text-green-600">{insight.impact}</span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}