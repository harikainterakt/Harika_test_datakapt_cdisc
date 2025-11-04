import { db } from "./db";
import { studyMetrics, costTracking, timelineTracking, performanceBenchmarks, projects } from "@shared/schema";
import { eq, and, desc, count, sum, avg, sql } from "drizzle-orm";

export class AnalyticsService {
  
  async getStudyProgressMetrics(projectId?: string) {
    try {
      let baseQuery = db
        .select({
          projectId: studyMetrics.projectId,
          projectName: projects.name,
          completionRate: avg(sql`CASE WHEN ${studyMetrics.metricType} = 'progress' THEN ${studyMetrics.metricValue} END`),
          qualityScore: avg(sql`CASE WHEN ${studyMetrics.metricType} = 'quality' THEN ${studyMetrics.metricValue} END`),
          complianceScore: avg(sql`CASE WHEN ${studyMetrics.metricType} = 'compliance' THEN ${studyMetrics.metricValue} END`),
          totalMilestones: count(sql`CASE WHEN ${studyMetrics.metricType} = 'milestone' THEN 1 END`),
          completedMilestones: count(sql`CASE WHEN ${studyMetrics.metricType} = 'milestone' AND ${studyMetrics.metricValue} = 100 THEN 1 END`),
          lastUpdated: sql`MAX(${studyMetrics.measurementDate})`
        })
        .from(studyMetrics)
        .leftJoin(projects, eq(studyMetrics.projectId, projects.id))
        .groupBy(studyMetrics.projectId, projects.name);

      if (projectId) {
        baseQuery = baseQuery.where(eq(studyMetrics.projectId, projectId));
      }

      const results = await baseQuery;
      
      return results.map(result => ({
        projectId: result.projectId,
        projectName: result.projectName,
        completionRate: Number(result.completionRate) || 0,
        qualityScore: Number(result.qualityScore) || 0,
        complianceScore: Number(result.complianceScore) || 0,
        totalMilestones: Number(result.totalMilestones) || 0,
        completedMilestones: Number(result.completedMilestones) || 0,
        lastUpdated: result.lastUpdated
      }));
    } catch (error) {
      console.error("Error fetching study progress metrics:", error);
      throw error;
    }
  }

  async getCostAnalytics(projectId?: string) {
    try {
      let baseQuery = db
        .select({
          projectId: costTracking.projectId,
          projectName: projects.name,
          totalPlanned: sum(sql`CASE WHEN ${costTracking.costType} = 'planned' THEN ${costTracking.amount} END`),
          totalActual: sum(sql`CASE WHEN ${costTracking.costType} = 'actual' THEN ${costTracking.amount} END`),
          totalForecast: sum(sql`CASE WHEN ${costTracking.costType} = 'forecast' THEN ${costTracking.amount} END`),
          personnelCost: sum(sql`CASE WHEN ${costTracking.costCategory} = 'personnel' THEN ${costTracking.amount} END`),
          technologyCost: sum(sql`CASE WHEN ${costTracking.costCategory} = 'technology' THEN ${costTracking.amount} END`),
          regulatoryCost: sum(sql`CASE WHEN ${costTracking.costCategory} = 'regulatory' THEN ${costTracking.amount} END`),
          dataManagementCost: sum(sql`CASE WHEN ${costTracking.costCategory} = 'data_management' THEN ${costTracking.amount} END`),
          budgetUtilization: sql`
            CASE 
              WHEN SUM(CASE WHEN ${costTracking.costType} = 'planned' THEN ${costTracking.amount} END) > 0 
              THEN (SUM(CASE WHEN ${costTracking.costType} = 'actual' THEN ${costTracking.amount} END) / 
                    SUM(CASE WHEN ${costTracking.costType} = 'planned' THEN ${costTracking.amount} END)) * 100 
              ELSE 0 
            END
          `
        })
        .from(costTracking)
        .leftJoin(projects, eq(costTracking.projectId, projects.id))
        .groupBy(costTracking.projectId, projects.name);

      if (projectId) {
        baseQuery = baseQuery.where(eq(costTracking.projectId, projectId));
      }

      const results = await baseQuery;
      
      return results.map(result => ({
        projectId: result.projectId,
        projectName: result.projectName,
        totalPlanned: Number(result.totalPlanned) || 0,
        totalActual: Number(result.totalActual) || 0,
        totalForecast: Number(result.totalForecast) || 0,
        personnelCost: Number(result.personnelCost) || 0,
        technologyCost: Number(result.technologyCost) || 0,
        regulatoryCost: Number(result.regulatoryCost) || 0,
        dataManagementCost: Number(result.dataManagementCost) || 0,
        budgetUtilization: Number(result.budgetUtilization) || 0,
        costVariance: (Number(result.totalActual) || 0) - (Number(result.totalPlanned) || 0),
        roi: this.calculateROI(Number(result.totalActual) || 0, Number(result.totalPlanned) || 0)
      }));
    } catch (error) {
      console.error("Error fetching cost analytics:", error);
      throw error;
    }
  }

  async getTimelineAnalytics(projectId?: string) {
    try {
      let baseQuery = db
        .select({
          projectId: timelineTracking.projectId,
          projectName: projects.name,
          totalTasks: count(),
          completedTasks: count(sql`CASE WHEN ${timelineTracking.status} = 'COMPLETED' THEN 1 END`),
          inProgressTasks: count(sql`CASE WHEN ${timelineTracking.status} = 'IN_PROGRESS' THEN 1 END`),
          delayedTasks: count(sql`CASE WHEN ${timelineTracking.status} = 'DELAYED' THEN 1 END`),
          averageCompletion: avg(timelineTracking.completionPercentage),
          onTimePerformance: sql`
            CASE 
              WHEN COUNT(*) > 0 
              THEN (COUNT(CASE WHEN ${timelineTracking.actualEndDate} <= ${timelineTracking.plannedEndDate} THEN 1 END) * 100.0 / COUNT(*))
              ELSE 0 
            END
          `
        })
        .from(timelineTracking)
        .leftJoin(projects, eq(timelineTracking.projectId, projects.id))
        .groupBy(timelineTracking.projectId, projects.name);

      if (projectId) {
        baseQuery = baseQuery.where(eq(timelineTracking.projectId, projectId));
      }

      const results = await baseQuery;
      
      return results.map(result => ({
        projectId: result.projectId,
        projectName: result.projectName,
        totalTasks: Number(result.totalTasks) || 0,
        completedTasks: Number(result.completedTasks) || 0,
        inProgressTasks: Number(result.inProgressTasks) || 0,
        delayedTasks: Number(result.delayedTasks) || 0,
        averageCompletion: Number(result.averageCompletion) || 0,
        onTimePerformance: Number(result.onTimePerformance) || 0,
        completionRate: ((Number(result.completedTasks) || 0) / (Number(result.totalTasks) || 1)) * 100
      }));
    } catch (error) {
      console.error("Error fetching timeline analytics:", error);
      throw error;
    }
  }

  async getQualityTrends(projectId?: string, days = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      let baseQuery = db
        .select({
          date: sql`DATE(${studyMetrics.measurementDate})`,
          qualityScore: avg(studyMetrics.metricValue),
          complianceScore: avg(sql`CASE WHEN ${studyMetrics.metricType} = 'compliance' THEN ${studyMetrics.metricValue} END`),
          dataIntegrityScore: avg(sql`CASE WHEN ${studyMetrics.metricName} = 'data_integrity' THEN ${studyMetrics.metricValue} END`),
          validationScore: avg(sql`CASE WHEN ${studyMetrics.metricName} = 'validation_pass_rate' THEN ${studyMetrics.metricValue} END`)
        })
        .from(studyMetrics)
        .where(
          and(
            eq(studyMetrics.metricType, 'quality'),
            sql`${studyMetrics.measurementDate} >= ${cutoffDate}`
          )
        )
        .groupBy(sql`DATE(${studyMetrics.measurementDate})`)
        .orderBy(sql`DATE(${studyMetrics.measurementDate})`);

      if (projectId) {
        baseQuery = baseQuery.where(eq(studyMetrics.projectId, projectId));
      }

      const results = await baseQuery;
      
      return results.map(result => ({
        date: result.date,
        qualityScore: Number(result.qualityScore) || 0,
        complianceScore: Number(result.complianceScore) || 0,
        dataIntegrityScore: Number(result.dataIntegrityScore) || 0,
        validationScore: Number(result.validationScore) || 0
      }));
    } catch (error) {
      console.error("Error fetching quality trends:", error);
      throw error;
    }
  }

  async getPerformanceBenchmarks(category?: string, therapeuticArea?: string) {
    try {
      let query = db
        .select()
        .from(performanceBenchmarks)
        .where(eq(performanceBenchmarks.isActive, true));

      if (category) {
        query = query.where(eq(performanceBenchmarks.category, category));
      }

      if (therapeuticArea) {
        query = query.where(eq(performanceBenchmarks.therapeuticArea, therapeuticArea));
      }

      const results = await query.orderBy(performanceBenchmarks.benchmarkName);
      
      return results;
    } catch (error) {
      console.error("Error fetching performance benchmarks:", error);
      throw error;
    }
  }

  async getPredictiveAnalytics(projectId: string) {
    try {
      // Get historical data for prediction
      const historicalData = await db
        .select()
        .from(studyMetrics)
        .where(eq(studyMetrics.projectId, projectId))
        .orderBy(desc(studyMetrics.measurementDate))
        .limit(30);

      // Get cost trends
      const costTrends = await db
        .select()
        .from(costTracking)
        .where(eq(costTracking.projectId, projectId))
        .orderBy(desc(costTracking.dateIncurred))
        .limit(30);

      // Get timeline data
      const timelineData = await db
        .select()
        .from(timelineTracking)
        .where(eq(timelineTracking.projectId, projectId))
        .orderBy(desc(timelineTracking.updatedAt))
        .limit(30);

      // Simple predictive calculations
      const predictions = {
        projectedCompletion: this.predictCompletion(historicalData),
        estimatedCost: this.predictCost(costTrends),
        riskScore: this.calculateRiskScore(historicalData, costTrends, timelineData),
        recommendedActions: this.generateRecommendations(historicalData, costTrends, timelineData)
      };

      return predictions;
    } catch (error) {
      console.error("Error generating predictive analytics:", error);
      throw error;
    }
  }

  private calculateROI(actualCost: number, plannedCost: number): number {
    if (plannedCost === 0) return 0;
    const savings = plannedCost - actualCost;
    return (savings / plannedCost) * 100;
  }

  private predictCompletion(historicalData: any[]): Date {
    if (historicalData.length === 0) return new Date();
    
    // Simple linear regression for completion prediction
    const progressData = historicalData.filter(d => d.metricType === 'progress');
    if (progressData.length < 2) return new Date();
    
    const averageProgress = progressData.reduce((sum, d) => sum + d.metricValue, 0) / progressData.length;
    const daysToCompletion = Math.ceil((100 - averageProgress) / Math.max(1, averageProgress / 30));
    
    const projectedDate = new Date();
    projectedDate.setDate(projectedDate.getDate() + daysToCompletion);
    
    return projectedDate;
  }

  private predictCost(costTrends: any[]): number {
    if (costTrends.length === 0) return 0;
    
    const actualCosts = costTrends.filter(c => c.costType === 'actual');
    const plannedCosts = costTrends.filter(c => c.costType === 'planned');
    
    const totalActual = actualCosts.reduce((sum, c) => sum + c.amount, 0);
    const totalPlanned = plannedCosts.reduce((sum, c) => sum + c.amount, 0);
    
    const burnRate = actualCosts.length > 0 ? totalActual / actualCosts.length : 0;
    const estimatedTotal = totalPlanned + (burnRate * 0.2); // 20% buffer
    
    return estimatedTotal;
  }

  private calculateRiskScore(historicalData: any[], costTrends: any[], timelineData: any[]): number {
    let riskScore = 0;
    
    // Quality risk
    const qualityMetrics = historicalData.filter(d => d.metricType === 'quality');
    const avgQuality = qualityMetrics.reduce((sum, d) => sum + d.metricValue, 0) / Math.max(1, qualityMetrics.length);
    if (avgQuality < 80) riskScore += 30;
    
    // Budget risk
    const actualCosts = costTrends.filter(c => c.costType === 'actual');
    const plannedCosts = costTrends.filter(c => c.costType === 'planned');
    const totalActual = actualCosts.reduce((sum, c) => sum + c.amount, 0);
    const totalPlanned = plannedCosts.reduce((sum, c) => sum + c.amount, 0);
    
    if (totalActual > totalPlanned * 1.1) riskScore += 25;
    
    // Timeline risk
    const delayedTasks = timelineData.filter(t => t.status === 'DELAYED');
    const delayRatio = delayedTasks.length / Math.max(1, timelineData.length);
    if (delayRatio > 0.2) riskScore += 25;
    
    // Compliance risk
    const complianceMetrics = historicalData.filter(d => d.metricType === 'compliance');
    const avgCompliance = complianceMetrics.reduce((sum, d) => sum + d.metricValue, 0) / Math.max(1, complianceMetrics.length);
    if (avgCompliance < 95) riskScore += 20;
    
    return Math.min(riskScore, 100);
  }

  private generateRecommendations(historicalData: any[], costTrends: any[], timelineData: any[]): string[] {
    const recommendations = [];
    
    // Quality recommendations
    const qualityMetrics = historicalData.filter(d => d.metricType === 'quality');
    const avgQuality = qualityMetrics.reduce((sum, d) => sum + d.metricValue, 0) / Math.max(1, qualityMetrics.length);
    if (avgQuality < 80) {
      recommendations.push("Implement additional quality control measures");
      recommendations.push("Schedule data quality review sessions");
    }
    
    // Budget recommendations
    const actualCosts = costTrends.filter(c => c.costType === 'actual');
    const plannedCosts = costTrends.filter(c => c.costType === 'planned');
    const totalActual = actualCosts.reduce((sum, c) => sum + c.amount, 0);
    const totalPlanned = plannedCosts.reduce((sum, c) => sum + c.amount, 0);
    
    if (totalActual > totalPlanned * 1.1) {
      recommendations.push("Review budget allocation and implement cost controls");
      recommendations.push("Optimize resource utilization");
    }
    
    // Timeline recommendations
    const delayedTasks = timelineData.filter(t => t.status === 'DELAYED');
    if (delayedTasks.length > 0) {
      recommendations.push("Address delayed tasks and update project timeline");
      recommendations.push("Implement milestone tracking and early warning systems");
    }
    
    // Compliance recommendations
    const complianceMetrics = historicalData.filter(d => d.metricType === 'compliance');
    const avgCompliance = complianceMetrics.reduce((sum, d) => sum + d.metricValue, 0) / Math.max(1, complianceMetrics.length);
    if (avgCompliance < 95) {
      recommendations.push("Enhance compliance monitoring and validation procedures");
      recommendations.push("Conduct compliance training for team members");
    }
    
    return recommendations;
  }

  async getDashboardSummary(projectId?: string) {
    try {
      const [progressMetrics, costAnalytics, timelineAnalytics] = await Promise.all([
        this.getStudyProgressMetrics(projectId),
        this.getCostAnalytics(projectId),
        this.getTimelineAnalytics(projectId)
      ]);

      return {
        progressMetrics,
        costAnalytics,
        timelineAnalytics,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error("Error generating dashboard summary:", error);
      throw error;
    }
  }
}

export const analyticsService = new AnalyticsService();