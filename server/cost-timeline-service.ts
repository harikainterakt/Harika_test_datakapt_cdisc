import { db } from "./db";
import { costTracking, timelineTracking, projects } from "@shared/schema";
import { eq, and, desc, count, sum, avg, sql } from "drizzle-orm";
import { auditService } from "./audit-service";

export class CostTimelineService {
  
  async estimateBudgetFromProtocol(projectId: string, protocolData: any) {
    try {
      // Budget estimation based on protocol analysis
      const baseEstimates = {
        personnel: this.estimatePersonnelCosts(protocolData),
        technology: this.estimateTechnologyCosts(protocolData),
        regulatory: this.estimateRegulatoryCosts(protocolData),
        dataManagement: this.estimateDataManagementCosts(protocolData)
      };

      const totalEstimate = Object.values(baseEstimates).reduce((sum, cost) => sum + cost, 0);
      const contingencyBuffer = totalEstimate * 0.15; // 15% contingency
      const finalEstimate = totalEstimate + contingencyBuffer;

      // Create budget entries
      const budgetEntries = [];
      for (const [category, amount] of Object.entries(baseEstimates)) {
        budgetEntries.push({
          projectId,
          costCategory: category,
          costType: 'planned',
          amount,
          currency: 'USD',
          description: `Estimated ${category} costs based on protocol analysis`,
          dateIncurred: new Date(),
          budgetAllocation: amount
        });
      }

      // Add contingency
      budgetEntries.push({
        projectId,
        costCategory: 'contingency',
        costType: 'planned',
        amount: contingencyBuffer,
        currency: 'USD',
        description: 'Contingency buffer (15% of total estimate)',
        dateIncurred: new Date(),
        budgetAllocation: contingencyBuffer
      });

      // Insert budget entries
      for (const entry of budgetEntries) {
        await db.insert(costTracking).values(entry);
      }

      return {
        totalEstimate: finalEstimate,
        breakdown: baseEstimates,
        contingency: contingencyBuffer,
        confidence: this.calculateConfidence(protocolData),
        assumptions: this.getEstimationAssumptions(protocolData)
      };
    } catch (error) {
      console.error("Error estimating budget from protocol:", error);
      throw error;
    }
  }

  async trackActualVsPlanned(projectId: string) {
    try {
      const results = await db
        .select({
          costCategory: costTracking.costCategory,
          plannedAmount: sum(sql`CASE WHEN ${costTracking.costType} = 'planned' THEN ${costTracking.amount} ELSE 0 END`),
          actualAmount: sum(sql`CASE WHEN ${costTracking.costType} = 'actual' THEN ${costTracking.amount} ELSE 0 END`),
          forecastAmount: sum(sql`CASE WHEN ${costTracking.costType} = 'forecast' THEN ${costTracking.amount} ELSE 0 END`)
        })
        .from(costTracking)
        .where(eq(costTracking.projectId, projectId))
        .groupBy(costTracking.costCategory);

      const analysis = results.map(result => ({
        category: result.costCategory,
        planned: Number(result.plannedAmount) || 0,
        actual: Number(result.actualAmount) || 0,
        forecast: Number(result.forecastAmount) || 0,
        variance: (Number(result.actualAmount) || 0) - (Number(result.plannedAmount) || 0),
        utilizationRate: Number(result.plannedAmount) > 0 ? 
          ((Number(result.actualAmount) || 0) / Number(result.plannedAmount)) * 100 : 0,
        projectedOverrun: Math.max(0, (Number(result.forecastAmount) || 0) - (Number(result.plannedAmount) || 0))
      }));

      return {
        categoryAnalysis: analysis,
        totalPlanned: analysis.reduce((sum, item) => sum + item.planned, 0),
        totalActual: analysis.reduce((sum, item) => sum + item.actual, 0),
        totalForecast: analysis.reduce((sum, item) => sum + item.forecast, 0),
        overallVariance: analysis.reduce((sum, item) => sum + item.variance, 0),
        averageUtilization: analysis.length > 0 ? 
          analysis.reduce((sum, item) => sum + item.utilizationRate, 0) / analysis.length : 0
      };
    } catch (error) {
      console.error("Error tracking actual vs planned costs:", error);
      throw error;
    }
  }

  async calculateResourceUtilization(projectId: string) {
    try {
      const resourceMetrics = await db
        .select({
          resourceId: costTracking.resourceId,
          totalCost: sum(costTracking.amount),
          transactionCount: count(),
          averageCost: avg(costTracking.amount),
          lastActivity: sql`MAX(${costTracking.dateIncurred})`
        })
        .from(costTracking)
        .where(and(
          eq(costTracking.projectId, projectId),
          sql`${costTracking.resourceId} IS NOT NULL`
        ))
        .groupBy(costTracking.resourceId);

      const utilizationData = resourceMetrics.map(resource => ({
        resourceId: resource.resourceId,
        totalCost: Number(resource.totalCost) || 0,
        transactionCount: Number(resource.transactionCount) || 0,
        averageCost: Number(resource.averageCost) || 0,
        lastActivity: resource.lastActivity,
        efficiency: this.calculateResourceEfficiency(resource),
        recommendation: this.getResourceRecommendation(resource)
      }));

      return {
        resources: utilizationData,
        totalResources: utilizationData.length,
        totalUtilizationCost: utilizationData.reduce((sum, r) => sum + r.totalCost, 0),
        averageEfficiency: utilizationData.length > 0 ? 
          utilizationData.reduce((sum, r) => sum + r.efficiency, 0) / utilizationData.length : 0
      };
    } catch (error) {
      console.error("Error calculating resource utilization:", error);
      throw error;
    }
  }

  async optimizeTimeline(projectId: string) {
    try {
      // Get all timeline tasks
      const tasks = await db
        .select()
        .from(timelineTracking)
        .where(eq(timelineTracking.projectId, projectId))
        .orderBy(timelineTracking.plannedStartDate);

      // Analyze critical path
      const criticalPath = this.findCriticalPath(tasks);
      
      // Identify optimization opportunities
      const optimizations = this.identifyOptimizations(tasks, criticalPath);
      
      // Calculate potential time savings
      const timeSavings = this.calculateTimeSavings(optimizations);
      
      return {
        criticalPath,
        optimizations,
        timeSavings,
        recommendedActions: this.getTimelineRecommendations(tasks, optimizations),
        riskFactors: this.identifyTimelineRisks(tasks)
      };
    } catch (error) {
      console.error("Error optimizing timeline:", error);
      throw error;
    }
  }

  async assessProjectRisk(projectId: string) {
    try {
      // Get cost and timeline data
      const [costData, timelineData] = await Promise.all([
        this.trackActualVsPlanned(projectId),
        db.select().from(timelineTracking).where(eq(timelineTracking.projectId, projectId))
      ]);

      // Calculate risk scores
      const budgetRisk = this.calculateBudgetRisk(costData);
      const scheduleRisk = this.calculateScheduleRisk(timelineData);
      const resourceRisk = this.calculateResourceRisk(costData);
      const qualityRisk = this.calculateQualityRisk(timelineData);

      const overallRisk = (budgetRisk + scheduleRisk + resourceRisk + qualityRisk) / 4;

      return {
        overallRisk,
        budgetRisk,
        scheduleRisk,
        resourceRisk,
        qualityRisk,
        riskLevel: this.getRiskLevel(overallRisk),
        mitigationStrategies: this.getMitigationStrategies(overallRisk, {
          budgetRisk,
          scheduleRisk,
          resourceRisk,
          qualityRisk
        })
      };
    } catch (error) {
      console.error("Error assessing project risk:", error);
      throw error;
    }
  }

  async calculateROI(projectId: string) {
    try {
      const costData = await this.trackActualVsPlanned(projectId);
      
      // Get project information for ROI calculation
      const [project] = await db
        .select()
        .from(projects)
        .where(eq(projects.id, projectId));

      if (!project) {
        throw new Error("Project not found");
      }

      // Calculate ROI based on cost savings and efficiency gains
      const investmentSavings = this.calculateInvestmentSavings(costData);
      const efficiencyGains = this.calculateEfficiencyGains(projectId);
      const riskReduction = this.calculateRiskReduction(projectId);
      
      const totalBenefits = investmentSavings + efficiencyGains + riskReduction;
      const totalInvestment = costData.totalActual || costData.totalPlanned;
      
      const roi = totalInvestment > 0 ? ((totalBenefits - totalInvestment) / totalInvestment) * 100 : 0;
      
      return {
        roi,
        totalBenefits,
        totalInvestment,
        paybackPeriod: this.calculatePaybackPeriod(totalBenefits, totalInvestment),
        benefitBreakdown: {
          investmentSavings,
          efficiencyGains,
          riskReduction
        },
        projectedROI: this.projectFutureROI(roi, project)
      };
    } catch (error) {
      console.error("Error calculating ROI:", error);
      throw error;
    }
  }

  private estimatePersonnelCosts(protocolData: any): number {
    const basePersonnelCost = 150000; // Base annual cost per FTE
    const studyDuration = this.extractStudyDuration(protocolData);
    const complexityFactor = this.getComplexityFactor(protocolData);
    const teamSize = this.estimateTeamSize(protocolData);
    
    return basePersonnelCost * studyDuration * complexityFactor * teamSize;
  }

  private estimateTechnologyCosts(protocolData: any): number {
    const baseTechCost = 50000; // Base technology infrastructure cost
    const dataVolume = this.estimateDataVolume(protocolData);
    const systemComplexity = this.getSystemComplexity(protocolData);
    
    return baseTechCost * dataVolume * systemComplexity;
  }

  private estimateRegulatoryCosts(protocolData: any): number {
    const baseRegulatoryCost = 75000; // Base regulatory costs
    const regulatoryComplexity = this.getRegulatoryComplexity(protocolData);
    const submissionRequirements = this.getSubmissionRequirements(protocolData);
    
    return baseRegulatoryCost * regulatoryComplexity * submissionRequirements;
  }

  private estimateDataManagementCosts(protocolData: any): number {
    const baseDataMgmtCost = 40000; // Base data management cost
    const dataComplexity = this.getDataComplexity(protocolData);
    const validationRequirements = this.getValidationRequirements(protocolData);
    
    return baseDataMgmtCost * dataComplexity * validationRequirements;
  }

  private extractStudyDuration(protocolData: any): number {
    return protocolData?.studyDuration || 1.5; // Default 1.5 years
  }

  private getComplexityFactor(protocolData: any): number {
    const phase = protocolData?.phase || 'Phase 2';
    const complexityMap = {
      'Phase 1': 0.8,
      'Phase 2': 1.0,
      'Phase 3': 1.5,
      'Phase 4': 1.2
    };
    return complexityMap[phase] || 1.0;
  }

  private estimateTeamSize(protocolData: any): number {
    const participantCount = protocolData?.participantCount || 100;
    if (participantCount < 50) return 3;
    if (participantCount < 200) return 5;
    if (participantCount < 500) return 8;
    return 12;
  }

  private estimateDataVolume(protocolData: any): number {
    const participantCount = protocolData?.participantCount || 100;
    const visitCount = protocolData?.visitCount || 5;
    return Math.sqrt(participantCount * visitCount) / 10;
  }

  private getSystemComplexity(protocolData: any): number {
    const edcRequired = protocolData?.edcRequired || false;
    const iwebRequired = protocolData?.iwebRequired || false;
    const complexity = 1 + (edcRequired ? 0.3 : 0) + (iwebRequired ? 0.2 : 0);
    return complexity;
  }

  private getRegulatoryComplexity(protocolData: any): number {
    const agencies = protocolData?.regulatoryAgencies || ['FDA'];
    const multinational = protocolData?.multinational || false;
    return 1 + (agencies.length - 1) * 0.3 + (multinational ? 0.5 : 0);
  }

  private getSubmissionRequirements(protocolData: any): number {
    const submissionType = protocolData?.submissionType || 'IND';
    const requirementMap = {
      'IND': 1.0,
      'NDA': 2.0,
      'BLA': 2.2,
      'ANDA': 1.5
    };
    return requirementMap[submissionType] || 1.0;
  }

  private getDataComplexity(protocolData: any): number {
    const endpointCount = protocolData?.endpointCount || 3;
    const biomarkerCount = protocolData?.biomarkerCount || 0;
    return Math.sqrt(endpointCount + biomarkerCount) / 2;
  }

  private getValidationRequirements(protocolData: any): number {
    const requiresValidation = protocolData?.requiresValidation || true;
    const criticalData = protocolData?.criticalData || false;
    return requiresValidation ? (criticalData ? 1.5 : 1.0) : 0.7;
  }

  private calculateConfidence(protocolData: any): number {
    const dataPoints = [
      protocolData?.participantCount,
      protocolData?.studyDuration,
      protocolData?.phase,
      protocolData?.endpointCount
    ].filter(Boolean).length;
    
    return Math.min(0.9, 0.4 + (dataPoints * 0.1));
  }

  private getEstimationAssumptions(protocolData: any): string[] {
    return [
      "Personnel costs based on industry standard rates",
      "Technology costs include EDC, IWEB, and data management systems",
      "Regulatory costs include submission preparation and agency fees",
      "15% contingency buffer included for unforeseen expenses",
      "Estimates based on provided protocol information and industry benchmarks"
    ];
  }

  private calculateResourceEfficiency(resource: any): number {
    const avgCostPerTransaction = Number(resource.averageCost) || 0;
    const transactionCount = Number(resource.transactionCount) || 0;
    
    // Simple efficiency calculation based on cost per transaction
    const benchmarkCost = 1000; // Benchmark cost per transaction
    const efficiency = benchmarkCost / Math.max(avgCostPerTransaction, 1);
    
    return Math.min(100, efficiency * 100);
  }

  private getResourceRecommendation(resource: any): string {
    const efficiency = this.calculateResourceEfficiency(resource);
    
    if (efficiency >= 80) return "Optimal utilization";
    if (efficiency >= 60) return "Good utilization, minor optimization possible";
    if (efficiency >= 40) return "Moderate utilization, consider optimization";
    return "Low utilization, immediate optimization recommended";
  }

  private findCriticalPath(tasks: any[]): any[] {
    // Simplified critical path calculation
    const taskMap = new Map(tasks.map(task => [task.id, task]));
    const criticalTasks = [];
    
    for (const task of tasks) {
      if (task.dependencies && task.dependencies.length > 0) {
        const hasDelayedDependencies = task.dependencies.some((depId: string) => {
          const depTask = taskMap.get(depId);
          return depTask && depTask.status === 'DELAYED';
        });
        
        if (hasDelayedDependencies || task.status === 'DELAYED') {
          criticalTasks.push(task);
        }
      }
    }
    
    return criticalTasks;
  }

  private identifyOptimizations(tasks: any[], criticalPath: any[]): any[] {
    const optimizations = [];
    
    // Identify parallel processing opportunities
    const parallelOpportunities = tasks.filter(task => 
      !task.dependencies || task.dependencies.length === 0
    );
    
    if (parallelOpportunities.length > 1) {
      optimizations.push({
        type: 'parallel_processing',
        description: 'Execute independent tasks in parallel',
        impact: 'High',
        timeSavings: 15 // days
      });
    }
    
    // Identify resource reallocation opportunities
    const overallocatedTasks = tasks.filter(task => 
      task.completionPercentage < 50 && task.status === 'IN_PROGRESS'
    );
    
    if (overallocatedTasks.length > 0) {
      optimizations.push({
        type: 'resource_reallocation',
        description: 'Reallocate resources to accelerate critical tasks',
        impact: 'Medium',
        timeSavings: 10 // days
      });
    }
    
    return optimizations;
  }

  private calculateTimeSavings(optimizations: any[]): number {
    return optimizations.reduce((total, opt) => total + (opt.timeSavings || 0), 0);
  }

  private getTimelineRecommendations(tasks: any[], optimizations: any[]): string[] {
    const recommendations = [];
    
    if (optimizations.some(opt => opt.type === 'parallel_processing')) {
      recommendations.push("Implement parallel processing for independent tasks");
    }
    
    if (optimizations.some(opt => opt.type === 'resource_reallocation')) {
      recommendations.push("Reallocate resources to critical path tasks");
    }
    
    const delayedTasks = tasks.filter(task => task.status === 'DELAYED');
    if (delayedTasks.length > 0) {
      recommendations.push("Address delayed tasks immediately to prevent cascade effects");
    }
    
    return recommendations;
  }

  private identifyTimelineRisks(tasks: any[]): string[] {
    const risks = [];
    
    const delayedTasks = tasks.filter(task => task.status === 'DELAYED');
    if (delayedTasks.length > 0) {
      risks.push(`${delayedTasks.length} tasks are currently delayed`);
    }
    
    const overdueTasks = tasks.filter(task => 
      task.plannedEndDate && new Date(task.plannedEndDate) < new Date()
    );
    if (overdueTasks.length > 0) {
      risks.push(`${overdueTasks.length} tasks are overdue`);
    }
    
    return risks;
  }

  private calculateBudgetRisk(costData: any): number {
    const utilizationRate = costData.averageUtilization || 0;
    const variance = Math.abs(costData.overallVariance || 0);
    const planned = costData.totalPlanned || 1;
    
    const varianceRatio = variance / planned;
    const riskScore = (varianceRatio * 50) + (utilizationRate > 100 ? 25 : 0);
    
    return Math.min(100, riskScore);
  }

  private calculateScheduleRisk(timelineData: any[]): number {
    const totalTasks = timelineData.length;
    const delayedTasks = timelineData.filter(task => task.status === 'DELAYED').length;
    const overdueTasks = timelineData.filter(task => 
      task.plannedEndDate && new Date(task.plannedEndDate) < new Date()
    ).length;
    
    const delayRatio = totalTasks > 0 ? delayedTasks / totalTasks : 0;
    const overdueRatio = totalTasks > 0 ? overdueTasks / totalTasks : 0;
    
    return Math.min(100, (delayRatio + overdueRatio) * 100);
  }

  private calculateResourceRisk(costData: any): number {
    const utilizationRate = costData.averageUtilization || 0;
    
    if (utilizationRate > 120) return 80;
    if (utilizationRate > 100) return 60;
    if (utilizationRate < 70) return 40;
    return 20;
  }

  private calculateQualityRisk(timelineData: any[]): number {
    const totalTasks = timelineData.length;
    const completedTasks = timelineData.filter(task => task.status === 'COMPLETED').length;
    const avgCompletion = timelineData.reduce((sum, task) => sum + (task.completionPercentage || 0), 0) / totalTasks;
    
    const completionRatio = totalTasks > 0 ? completedTasks / totalTasks : 0;
    const qualityScore = (completionRatio * 50) + (avgCompletion * 0.5);
    
    return Math.max(0, 100 - qualityScore);
  }

  private getRiskLevel(riskScore: number): string {
    if (riskScore >= 70) return 'High';
    if (riskScore >= 40) return 'Medium';
    return 'Low';
  }

  private getMitigationStrategies(overallRisk: number, riskBreakdown: any): string[] {
    const strategies = [];
    
    if (riskBreakdown.budgetRisk >= 50) {
      strategies.push("Implement strict budget controls and regular cost monitoring");
    }
    
    if (riskBreakdown.scheduleRisk >= 50) {
      strategies.push("Accelerate critical path tasks and implement milestone tracking");
    }
    
    if (riskBreakdown.resourceRisk >= 50) {
      strategies.push("Optimize resource allocation and consider additional resources");
    }
    
    if (riskBreakdown.qualityRisk >= 50) {
      strategies.push("Enhance quality control processes and validation procedures");
    }
    
    return strategies;
  }

  private calculateInvestmentSavings(costData: any): number {
    const plannedCost = costData.totalPlanned || 0;
    const actualCost = costData.totalActual || 0;
    return Math.max(0, plannedCost - actualCost);
  }

  private calculateEfficiencyGains(projectId: string): number {
    // Simplified efficiency calculation
    return 50000; // Placeholder efficiency gains
  }

  private calculateRiskReduction(projectId: string): number {
    // Simplified risk reduction calculation
    return 25000; // Placeholder risk reduction value
  }

  private calculatePaybackPeriod(benefits: number, investment: number): number {
    if (benefits <= 0) return Infinity;
    return investment / benefits;
  }

  private projectFutureROI(currentROI: number, project: any): number {
    // Simple projection based on current ROI and project maturity
    const maturityFactor = 1.2; // Assume 20% improvement over time
    return currentROI * maturityFactor;
  }
}

export const costTimelineService = new CostTimelineService();