import { Badge } from "@/components/ui/badge";
import { Check, Play, Clock } from "lucide-react";

interface ProgressStep {
  id: string;
  name: string;
  description: string;
  status: "complete" | "in-progress" | "pending";
}

interface ProgressTrackerProps {
  steps: ProgressStep[];
  currentStep?: number;
}

export default function ProgressTracker({ steps, currentStep = 0 }: ProgressTrackerProps) {
  const completedSteps = steps.filter(step => step.status === "complete").length;
  const totalSteps = steps.length;
  const progressPercentage = (completedSteps / totalSteps) * 100;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "complete":
        return <Check className="h-4 w-4 text-white" />;
      case "in-progress":
        return <Play className="h-4 w-4 text-white" />;
      case "pending":
        return <Clock className="h-4 w-4 text-muted-foreground" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "complete":
        return "bg-clinical-success";
      case "in-progress":
        return "bg-clinical-blue";
      case "pending":
        return "bg-muted-foreground";
      default:
        return "bg-muted-foreground";
    }
  };

  return (
    <div className="clinical-card">
      <div className="clinical-header">
        <h3 className="text-lg font-semibold text-clinical-text">Study Progress</h3>
        <p className="text-sm text-clinical-slate">
          {completedSteps} of {totalSteps} steps completed
        </p>
      </div>
      <div className="clinical-content">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-clinical-text">Overall Progress</span>
          <span className="text-sm text-clinical-slate">{completedSteps} of {totalSteps} steps</span>
        </div>
        
        <div className="clinical-progress-bar mb-4">
          <div 
            className="clinical-progress-fill" 
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(step.status)}`}>
                {getStatusIcon(step.status)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-clinical-text truncate">{step.name}</p>
                <p className="text-xs text-clinical-slate capitalize">{step.status === "in-progress" ? "In Progress" : step.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
