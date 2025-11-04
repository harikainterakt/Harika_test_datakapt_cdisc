import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Target, 
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  PieChart,
  Calculator,
  Zap,
  Filter,
  Plus,
  Edit,
  Trash2,
  Users,
  Building,
  Laptop,
  FileText,
  Shield,
  Activity,
  Timer,
  Gauge
} from "lucide-react";

export default function CostTimelineDashboard() {
  const [selectedProject, setSelectedProject] = useState<string>("");
  const [showAddCostDialog, setShowAddCostDialog] = useState(false);
  const [showAddTimelineDialog, setShowAddTimelineDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch projects
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  // Fetch cost analytics
  const { data: costAnalytics, isLoading: costLoading } = useQuery({
    queryKey: ["/api/cost-analytics", selectedProject],
    retry: false,
  });

  // Fetch timeline analytics
  const { data: timelineAnalytics, isLoading: timelineLoading } = useQuery({
    queryKey: ["/api/timeline-analytics", selectedProject],
    retry: false,
  });

  // Fetch resource utilization
  const { data: resourceUtilization, isLoading: resourceLoading } = useQuery({
    queryKey: ["/api/resource-utilization", selectedProject],
    enabled: !!selectedProject,
    retry: false,
  });

  // Fetch project risk assessment
  const { data: riskAssessment, isLoading: riskLoading } = useQuery({
    queryKey: ["/api/project-risk", selectedProject],
    enabled: !!selectedProject,
    retry: false,
  });

  // Fetch ROI calculation
  const { data: roiData, isLoading: roiLoading } = useQuery({
    queryKey: ["/api/project-roi", selectedProject],
    enabled: !!selectedProject,
    retry: false,
  });

  // Fetch timeline optimization
  const { data: timelineOptimization, isLoading: optimizationLoading } = useQuery({
    queryKey: ["/api/timeline-optimization", selectedProject],
    enabled: !!selectedProject,
    retry: false,
  });

  const isLoading = costLoading || timelineLoading || resourceLoading || riskLoading || roiLoading || optimizationLoading;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'High': return 'text-red-600 bg-red-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'Low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getVarianceColor = (variance: number) => {
    if (variance > 0) return 'text-red-600';
    if (variance < 0) return 'text-green-600';
    return 'text-gray-600';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getCostCategoryIcon = (category: string) => {
    switch (category) {
      case 'personnel': return <Users className="h-4 w-4" />;
      case 'technology': return <Laptop className="h-4 w-4" />;
      case 'regulatory': return <Shield className="h-4 w-4" />;
      case 'data_management': return <FileText className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Cost & Timeline Management</h1>
          <p className="text-gray-600">Budget tracking, timeline optimization, and resource management</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedProject} onValueChange={setSelectedProject}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select Project" />
            </SelectTrigger>
            <SelectContent>
              {projects?.map((project: any) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setShowAddCostDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Cost Entry
          </Button>
          <Button onClick={() => setShowAddTimelineDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Timeline Task
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="budget">Budget Analysis</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
          <TabsTrigger value="roi">ROI Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Budget</p>
                    <p className="text-2xl font-bold">
                      {formatCurrency(costAnalytics?.totalPlanned || 0)}
                    </p>
                  </div>
                  <Calculator className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Spent: {formatCurrency(costAnalytics?.totalActual || 0)}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Budget Utilization</p>
                    <p className="text-2xl font-bold">
                      {costAnalytics?.averageUtilization?.toFixed(1) || 0}%
                    </p>
                  </div>
                  <Gauge className="h-8 w-8 text-green-600" />
                </div>
                <Progress value={costAnalytics?.averageUtilization || 0} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Timeline Progress</p>
                    <p className="text-2xl font-bold">
                      {timelineAnalytics?.completionRate?.toFixed(1) || 0}%
                    </p>
                  </div>
                  <Timer className="h-8 w-8 text-purple-600" />
                </div>
                <Progress value={timelineAnalytics?.completionRate || 0} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Risk Level</p>
                    <p className="text-2xl font-bold">
                      {riskAssessment?.riskLevel || 'N/A'}
                    </p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
                <div className="mt-2">
                  <Badge className={getRiskColor(riskAssessment?.riskLevel || 'Low')}>
                    {riskAssessment?.overallRisk?.toFixed(0) || 0}/100
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cost vs Timeline Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Budget Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Planned</span>
                    <span className="font-medium">{formatCurrency(costAnalytics?.totalPlanned || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Actual</span>
                    <span className="font-medium">{formatCurrency(costAnalytics?.totalActual || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Forecast</span>
                    <span className="font-medium">{formatCurrency(costAnalytics?.totalForecast || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm">Variance</span>
                    <span className={`font-medium ${getVarianceColor(costAnalytics?.overallVariance || 0)}`}>
                      {costAnalytics?.overallVariance && costAnalytics.overallVariance > 0 ? '+' : ''}
                      {formatCurrency(costAnalytics?.overallVariance || 0)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Timeline Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">
                        {timelineAnalytics?.completedTasks || 0}
                      </p>
                      <p className="text-sm text-gray-600">Completed</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        {timelineAnalytics?.inProgressTasks || 0}
                      </p>
                      <p className="text-sm text-gray-600">In Progress</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-red-600">
                        {timelineAnalytics?.delayedTasks || 0}
                      </p>
                      <p className="text-sm text-gray-600">Delayed</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">On-Time Performance</span>
                      <span className="font-medium">
                        {timelineAnalytics?.onTimePerformance?.toFixed(1) || 0}%
                      </span>
                    </div>
                    <Progress value={timelineAnalytics?.onTimePerformance || 0} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* ROI Summary */}
          {roiData && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  ROI Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">
                      {roiData.roi?.toFixed(1) || 0}%
                    </p>
                    <p className="text-sm text-gray-600">Return on Investment</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {formatCurrency(roiData.totalBenefits || 0)}
                    </p>
                    <p className="text-sm text-gray-600">Total Benefits</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {formatCurrency(roiData.totalInvestment || 0)}
                    </p>
                    <p className="text-sm text-gray-600">Total Investment</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {roiData.paybackPeriod?.toFixed(1) || 0}
                    </p>
                    <p className="text-sm text-gray-600">Payback Period (Years)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="budget" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Budget Breakdown by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {costAnalytics?.categoryAnalysis?.map((category: any) => (
                  <div key={category.category} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getCostCategoryIcon(category.category)}
                        <span className="font-medium capitalize">
                          {category.category.replace('_', ' ')}
                        </span>
                      </div>
                      <Badge variant={category.variance <= 0 ? "default" : "destructive"}>
                        {category.variance <= 0 ? 'Under' : 'Over'} Budget
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Planned</span>
                        <span className="font-medium">{formatCurrency(category.planned)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Actual</span>
                        <span className="font-medium">{formatCurrency(category.actual)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Forecast</span>
                        <span className="font-medium">{formatCurrency(category.forecast)}</span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-sm">Utilization</span>
                        <span className="font-medium">{category.utilizationRate?.toFixed(1)}%</span>
                      </div>
                      <Progress value={category.utilizationRate} className="mt-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Timeline Optimization
              </CardTitle>
            </CardHeader>
            <CardContent>
              {timelineOptimization ? (
                <div className="space-y-6">
                  {/* Critical Path */}
                  <div>
                    <h3 className="font-semibold mb-3">Critical Path Tasks</h3>
                    <div className="space-y-2">
                      {timelineOptimization.criticalPath?.map((task: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                          <div>
                            <p className="font-medium">{task.taskName}</p>
                            <p className="text-sm text-gray-600">{task.taskType}</p>
                          </div>
                          <Badge variant="destructive">{task.status}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Optimization Opportunities */}
                  <div>
                    <h3 className="font-semibold mb-3">Optimization Opportunities</h3>
                    <div className="space-y-2">
                      {timelineOptimization.optimizations?.map((opt: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div>
                            <p className="font-medium">{opt.description}</p>
                            <p className="text-sm text-gray-600">Impact: {opt.impact}</p>
                          </div>
                          <Badge variant="secondary">
                            {opt.timeSavings} days saved
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="font-semibold mb-3">Recommendations</h3>
                    <ul className="space-y-2">
                      {timelineOptimization.recommendedActions?.map((action: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span className="text-sm">{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">No timeline optimization data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Resource Utilization
              </CardTitle>
            </CardHeader>
            <CardContent>
              {resourceUtilization ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold">{resourceUtilization.totalResources}</p>
                      <p className="text-sm text-gray-600">Total Resources</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {formatCurrency(resourceUtilization.totalUtilizationCost)}
                      </p>
                      <p className="text-sm text-gray-600">Total Utilization Cost</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {resourceUtilization.averageEfficiency?.toFixed(1)}%
                      </p>
                      <p className="text-sm text-gray-600">Average Efficiency</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {resourceUtilization.resources?.map((resource: any, index: number) => (
                      <div key={index} className="p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">Resource {resource.resourceId}</span>
                          <Badge variant={resource.efficiency >= 80 ? "default" : "secondary"}>
                            {resource.efficiency?.toFixed(1)}% efficient
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p>Total Cost: {formatCurrency(resource.totalCost)}</p>
                            <p>Transactions: {resource.transactionCount}</p>
                          </div>
                          <div>
                            <p>Avg Cost: {formatCurrency(resource.averageCost)}</p>
                            <p>Recommendation: {resource.recommendation}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">No resource utilization data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Risk Assessment
              </CardTitle>
            </CardHeader>
            <CardContent>
              {riskAssessment ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-orange-600">
                        {riskAssessment.overallRisk?.toFixed(0)}/100
                      </p>
                      <p className="text-sm text-gray-600">Overall Risk</p>
                      <Badge className={getRiskColor(riskAssessment.riskLevel)}>
                        {riskAssessment.riskLevel}
                      </Badge>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {riskAssessment.budgetRisk?.toFixed(0)}/100
                      </p>
                      <p className="text-sm text-gray-600">Budget Risk</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {riskAssessment.scheduleRisk?.toFixed(0)}/100
                      </p>
                      <p className="text-sm text-gray-600">Schedule Risk</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {riskAssessment.resourceRisk?.toFixed(0)}/100
                      </p>
                      <p className="text-sm text-gray-600">Resource Risk</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-3">Mitigation Strategies</h3>
                    <ul className="space-y-2">
                      {riskAssessment.mitigationStrategies?.map((strategy: string, index: number) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-blue-600 mt-1">•</span>
                          <span className="text-sm">{strategy}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">No risk assessment data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roi" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                ROI Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {roiData ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-green-600">
                          {roiData.roi?.toFixed(1)}%
                        </p>
                        <p className="text-sm text-gray-600">Current ROI</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">
                          {roiData.projectedROI?.toFixed(1)}%
                        </p>
                        <p className="text-sm text-gray-600">Projected ROI</p>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-bold">
                          {roiData.paybackPeriod?.toFixed(1)} years
                        </p>
                        <p className="text-sm text-gray-600">Payback Period</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Benefit Breakdown</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Investment Savings</span>
                          <span className="font-medium">
                            {formatCurrency(roiData.benefitBreakdown?.investmentSavings || 0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Efficiency Gains</span>
                          <span className="font-medium">
                            {formatCurrency(roiData.benefitBreakdown?.efficiencyGains || 0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Risk Reduction</span>
                          <span className="font-medium">
                            {formatCurrency(roiData.benefitBreakdown?.riskReduction || 0)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t">
                          <span className="text-sm font-medium">Total Benefits</span>
                          <span className="font-bold">
                            {formatCurrency(roiData.totalBenefits || 0)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-500">No ROI data available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}