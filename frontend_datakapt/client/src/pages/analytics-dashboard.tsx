import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Clock, 
  DollarSign, 
  AlertTriangle,
  CheckCircle,
  BarChart3,
  LineChart,
  PieChart,
  Calendar,
  Users,
  FileText,
  Activity,
  Zap,
  Shield,
  Award,
  Filter
} from "lucide-react";

export default function AnalyticsDashboard() {
  const [selectedProject, setSelectedProject] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<string>("30");

  // Fetch projects
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  // Fetch study progress metrics
  const { data: progressMetrics, isLoading: progressLoading } = useQuery({
    queryKey: ["/api/analytics/progress", selectedProject === "all" ? "" : selectedProject],
    retry: false,
  });

  // Fetch cost analytics
  const { data: costAnalytics, isLoading: costLoading } = useQuery({
    queryKey: ["/api/analytics/cost", selectedProject === "all" ? "" : selectedProject],
    retry: false,
  });

  // Fetch timeline analytics
  const { data: timelineAnalytics, isLoading: timelineLoading } = useQuery({
    queryKey: ["/api/analytics/timeline", selectedProject === "all" ? "" : selectedProject],
    retry: false,
  });

  // Fetch quality trends
  const { data: qualityTrends, isLoading: qualityLoading } = useQuery({
    queryKey: ["/api/analytics/quality-trends", selectedProject === "all" ? "" : selectedProject, timeRange],
    retry: false,
  });

  // Fetch performance benchmarks
  const { data: benchmarks, isLoading: benchmarksLoading } = useQuery({
    queryKey: ["/api/analytics/benchmarks"],
    retry: false,
  });

  // Fetch predictive analytics
  const { data: predictions, isLoading: predictionsLoading } = useQuery({
    queryKey: ["/api/analytics/predictions", selectedProject === "all" ? "" : selectedProject],
    enabled: selectedProject !== "all",
    retry: false,
  });

  const isLoading = progressLoading || costLoading || timelineLoading || qualityLoading || benchmarksLoading;

  const getRiskColor = (score: number) => {
    if (score >= 70) return "text-red-600";
    if (score >= 40) return "text-yellow-600";
    return "text-green-600";
  };

  const getPerformanceColor = (value: number, threshold: number) => {
    if (value >= threshold) return "text-green-600";
    if (value >= threshold * 0.8) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-600">Comprehensive study metrics and insights</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Projects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Projects</SelectItem>
              {projects?.map((project: any) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 days</SelectItem>
              <SelectItem value="30">30 days</SelectItem>
              <SelectItem value="90">90 days</SelectItem>
              <SelectItem value="365">1 year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="cost">Cost & Budget</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Performance Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Overall Progress</p>
                    <p className="text-2xl font-bold">
                      {progressMetrics?.[0]?.completionRate?.toFixed(1) || 0}%
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-blue-600" />
                </div>
                <Progress value={progressMetrics?.[0]?.completionRate || 0} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Budget Utilization</p>
                    <p className="text-2xl font-bold">
                      {costAnalytics?.[0]?.budgetUtilization?.toFixed(1) || 0}%
                    </p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <Progress value={costAnalytics?.[0]?.budgetUtilization || 0} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">On-Time Performance</p>
                    <p className="text-2xl font-bold">
                      {timelineAnalytics?.[0]?.onTimePerformance?.toFixed(1) || 0}%
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-purple-600" />
                </div>
                <Progress value={timelineAnalytics?.[0]?.onTimePerformance || 0} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Quality Score</p>
                    <p className="text-2xl font-bold">
                      {progressMetrics?.[0]?.qualityScore?.toFixed(1) || 0}
                    </p>
                  </div>
                  <Shield className="h-8 w-8 text-yellow-600" />
                </div>
                <Progress value={progressMetrics?.[0]?.qualityScore || 0} className="mt-2" />
              </CardContent>
            </Card>
          </div>

          {/* Project Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Project Performance Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {progressMetrics?.map((project: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{project.projectName}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-600">
                            Progress: {project.completionRate.toFixed(1)}%
                          </span>
                          <span className="text-sm text-gray-600">
                            Quality: {project.qualityScore.toFixed(1)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={project.completionRate >= 80 ? "default" : "secondary"}>
                          {project.completedMilestones}/{project.totalMilestones} milestones
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Cost Analytics Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {costAnalytics?.map((project: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{project.projectName}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="text-sm text-gray-600">
                            Budget: ${project.totalPlanned.toLocaleString()}
                          </span>
                          <span className="text-sm text-gray-600">
                            Spent: ${project.totalActual.toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={project.costVariance <= 0 ? "default" : "destructive"}>
                          {project.costVariance <= 0 ? "Under Budget" : "Over Budget"}
                        </Badge>
                        {project.costVariance > 0 && (
                          <TrendingUp className="h-4 w-4 text-red-500" />
                        )}
                        {project.costVariance < 0 && (
                          <TrendingDown className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Assessment */}
          {predictions && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Risk Assessment & Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">Overall Risk Score:</span>
                      <Badge className={getRiskColor(predictions.riskScore)}>
                        {predictions.riskScore}/100
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Projected Completion:</p>
                      <p className="text-sm text-gray-600">
                        {new Date(predictions.projectedCompletion).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Estimated Total Cost:</p>
                      <p className="text-sm text-gray-600">
                        ${predictions.estimatedCost.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Recommended Actions:</p>
                    <ul className="space-y-1">
                      {predictions.recommendedActions.map((action: string, index: number) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-blue-600">•</span>
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {progressMetrics?.map((project: any, index: number) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{project.projectName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Overall Progress</span>
                      <span className="text-sm font-medium">{project.completionRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={project.completionRate} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Quality Score</span>
                      <span className="text-sm font-medium">{project.qualityScore.toFixed(1)}</span>
                    </div>
                    <Progress value={project.qualityScore} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Compliance Score</span>
                      <span className="text-sm font-medium">{project.complianceScore.toFixed(1)}</span>
                    </div>
                    <Progress value={project.complianceScore} />
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">Milestones</span>
                    </div>
                    <span className="text-sm font-medium">
                      {project.completedMilestones}/{project.totalMilestones}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cost" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {costAnalytics?.map((project: any, index: number) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{project.projectName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-gray-600">Planned</p>
                      <p className="text-xl font-bold">${project.totalPlanned.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-gray-600">Actual</p>
                      <p className="text-xl font-bold">${project.totalActual.toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Budget Utilization</span>
                      <span className="text-sm font-medium">{project.budgetUtilization.toFixed(1)}%</span>
                    </div>
                    <Progress value={project.budgetUtilization} />
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Cost Breakdown</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Personnel:</span>
                        <span>${project.personnelCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Technology:</span>
                        <span>${project.technologyCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Regulatory:</span>
                        <span>${project.regulatoryCost.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Data Mgmt:</span>
                        <span>${project.dataManagementCost.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm">Cost Variance</span>
                    <span className={`text-sm font-medium ${project.costVariance <= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {project.costVariance <= 0 ? '-' : '+'}${Math.abs(project.costVariance).toLocaleString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {timelineAnalytics?.map((project: any, index: number) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{project.projectName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{project.completedTasks}</p>
                      <p className="text-sm text-gray-600">Completed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">{project.inProgressTasks}</p>
                      <p className="text-sm text-gray-600">In Progress</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">{project.delayedTasks}</p>
                      <p className="text-sm text-gray-600">Delayed</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Completion Rate</span>
                      <span className="text-sm font-medium">{project.completionRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={project.completionRate} />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">On-Time Performance</span>
                      <span className="text-sm font-medium">{project.onTimePerformance.toFixed(1)}%</span>
                    </div>
                    <Progress value={project.onTimePerformance} />
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm">Average Completion</span>
                    <span className="text-sm font-medium">{project.averageCompletion.toFixed(1)}%</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LineChart className="h-5 w-5" />
                Quality Trends ({timeRange} days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {qualityTrends && qualityTrends.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {qualityTrends[qualityTrends.length - 1]?.qualityScore?.toFixed(1) || 0}
                      </p>
                      <p className="text-sm text-gray-600">Quality Score</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {qualityTrends[qualityTrends.length - 1]?.complianceScore?.toFixed(1) || 0}
                      </p>
                      <p className="text-sm text-gray-600">Compliance Score</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-purple-600">
                        {qualityTrends[qualityTrends.length - 1]?.dataIntegrityScore?.toFixed(1) || 0}
                      </p>
                      <p className="text-sm text-gray-600">Data Integrity</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-yellow-600">
                        {qualityTrends[qualityTrends.length - 1]?.validationScore?.toFixed(1) || 0}
                      </p>
                      <p className="text-sm text-gray-600">Validation Score</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-gray-500">No quality trend data available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          {predictions ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    Predictive Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Risk Score</span>
                      <Badge className={getRiskColor(predictions.riskScore)}>
                        {predictions.riskScore}/100
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Projected Completion</span>
                      <span className="text-sm font-medium">
                        {new Date(predictions.projectedCompletion).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Estimated Total Cost</span>
                      <span className="text-sm font-medium">
                        ${predictions.estimatedCost.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {predictions.recommendedActions.map((action: string, index: number) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-blue-600 mt-1">•</span>
                        {action}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-gray-500">Select a project to view predictive analytics</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}