import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/logo";
import { 
  ChartLine, 
  Bell, 
  ChevronDown, 
  ChevronRight,
  User, 
  Settings, 
  LogOut,
  Home,
  Upload,
  FileText,
  MapPin,
  Shield,
  BookOpen,
  HelpCircle,
  TrendingUp,
  Mouse,
  Microscope,
  Database,
  Lock,
  Scale,
  Zap,
  Users,
  ArrowUpDown,
  Package,
  Eye,
  DollarSign,
  Calendar,
  Brain,
  Target
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const [location] = useLocation();
  const [protocolOptimizationOpen, setProtocolOptimizationOpen] = useState(false);

  const protocolOptimizationItems = [
    { 
      path: "/dashboard/protocol-optimization?view=overview", 
      label: "Overview", 
      icon: Eye,
      description: "Analysis summary and metrics"
    },
    { 
      path: "/dashboard/protocol-optimization?view=cost", 
      label: "Cost Optimization", 
      icon: DollarSign,
      description: "Reduce study costs"
    },
    { 
      path: "/dashboard/protocol-optimization?view=enrollment", 
      label: "Enrollment", 
      icon: Users,
      description: "Accelerate recruitment"
    },
    { 
      path: "/dashboard/protocol-optimization?view=risk", 
      label: "Risk Mitigation", 
      icon: Shield,
      description: "Reduce protocol complexity"
    },
    { 
      path: "/dashboard/protocol-optimization?view=regulatory", 
      label: "Regulatory", 
      icon: Scale,
      description: "Regulatory alignment"
    },
    { 
      path: "/dashboard/protocol-optimization?view=timeline", 
      label: "Timeline", 
      icon: Calendar,
      description: "Timeline optimization"
    },
    { 
      path: "/dashboard/protocol-optimization?view=insights", 
      label: "AI Insights", 
      icon: Brain,
      description: "Advanced analytics"
    }
  ];

  const navItems = [
    { 
      path: "/dashboard", 
      label: "Dashboard", 
      icon: Home, 
      active: location === "/dashboard",
      description: "Project overview and progress"
    },
    { 
      path: "/dashboard/protocol-analysis", 
      label: "Protocol Analysis", 
      icon: FileText, 
      active: location === "/dashboard/protocol-analysis",
      description: "Upload and analyze protocols"
    },
    { 
      path: "/dashboard/protocol-optimization", 
      label: "Protocol Optimization", 
      icon: Target, 
      active: location === "/dashboard/protocol-optimization",
      description: "AI-powered protocol optimization",
      hasSubmenu: true
    },
    { 
      path: "/dashboard/send-module", 
      label: "SEND Module", 
      icon: Mouse, 
      active: location === "/dashboard/send-module",
      description: "Nonclinical data standards"
    },
    { 
      path: "/dashboard/cdash-forms", 
      label: "CDASH Forms", 
      icon: FileText, 
      active: location === "/dashboard/cdash-forms",
      description: "Generate data collection forms"
    },
    { 
      path: "/dashboard/sdtm-mapping", 
      label: "SDTM Mapping", 
      icon: MapPin, 
      active: location === "/dashboard/sdtm-mapping",
      description: "Map data to standard domains"
    },
    { 
      path: "/dashboard/adam-module", 
      label: "ADaM Module", 
      icon: Database, 
      active: location === "/dashboard/adam-module" || location === "/dashboard/adam-datasets" || location === "/dashboard/adam-prerequisites",
      description: "Analysis Data Model datasets"
    },
    { 
      path: "/dashboard/cdisc-mapping", 
      label: "CDISC Mapping", 
      icon: MapPin, 
      active: location === "/dashboard/cdisc-mapping",
      description: "Advanced CDISC data mapping"
    },
    { 
      path: "/dashboard/define-xml", 
      label: "Define-XML", 
      icon: FileText, 
      active: location === "/dashboard/define-xml",
      description: "Generate metadata docs"
    },
    { 
      path: "/dashboard/validation", 
      label: "Validation", 
      icon: Shield, 
      active: location === "/dashboard/validation",
      description: "Validate data compliance"
    },
    { 
      path: "/dashboard/audit-compliance", 
      label: "Audit & Compliance", 
      icon: Shield, 
      active: location === "/dashboard/audit-compliance",
      description: "Audit and regulatory compliance"
    },
    { 
      path: "/dashboard/odm-integration", 
      label: "ODM Integration", 
      icon: Zap, 
      active: location === "/dashboard/odm-integration",
      description: "Connect to EDC systems"
    },
    { 
      path: "/dashboard/collaboration", 
      label: "Team Collaboration", 
      icon: Users, 
      active: location === "/dashboard/collaboration",
      description: "Teams, comments, and approvals"
    },
    { 
      path: "/dashboard/import-export", 
      label: "Import/Export", 
      icon: ArrowUpDown, 
      active: location === "/dashboard/import-export",
      description: "Advanced data import and export"
    },
    { 
      path: "/dashboard/submission-packages", 
      label: "Submission Packages", 
      icon: Package, 
      active: location === "/dashboard/submission-packages",
      description: "Regulatory submission packages"
    },
    { 
      path: "/dashboard/analytics-dashboard", 
      label: "Analytics Dashboard", 
      icon: TrendingUp, 
      active: location === "/dashboard/analytics-dashboard",
      description: "Study metrics and insights"
    },
    { 
      path: "/dashboard/cost-timeline-dashboard", 
      label: "Cost & Timeline", 
      icon: ChartLine, 
      active: location === "/dashboard/cost-timeline-dashboard",
      description: "Budget and timeline management"
    },
    { 
      path: "/dashboard/cdisc-standards", 
      label: "CDISC Standards", 
      icon: Database, 
      active: location === "/dashboard/cdisc-standards",
      description: "SDTM, ADaM, SEND, and CDASH standards"
    },
    { 
      path: "/dashboard/data-integrity", 
      label: "Data Integrity", 
      icon: Lock, 
      active: location === "/dashboard/data-integrity",
      description: "ALCOA+ data integrity checks"
    },
    { 
      path: "/dashboard/regulatory-compliance", 
      label: "Regulatory Compliance", 
      icon: Scale, 
      active: location === "/dashboard/regulatory-compliance",
      description: "FDA, EMA, ICH compliance"
    },
  ];

  const resourceItems = [
    { 
      path: "/documentation", 
      label: "Documentation", 
      icon: BookOpen, 
      active: location === "/documentation",
      description: "CDISC standards and guides"
    },
    { 
      path: "/support", 
      label: "Support", 
      icon: HelpCircle, 
      active: location === "/support",
      description: "Get help and support"
    },
  ];

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col h-screen fixed">
      {/* Header */}
      <div className="p-4 border-b border-border flex-shrink-0">
        <div className="flex flex-col items-center justify-center space-y-1">
          <Logo size="md" />
          <Badge variant="secondary" className="text-xs bg-clinical-blue text-white">
            CDISC
          </Badge>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Workflow
          </h2>
          {navItems.map((item) => {
            const Icon = item.icon;
            
            // Special handling for Protocol Optimization with submenu
            if (item.hasSubmenu && item.path === "/dashboard/protocol-optimization") {
              return (
                <Collapsible 
                  key={item.path} 
                  open={protocolOptimizationOpen} 
                  onOpenChange={setProtocolOptimizationOpen}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant={item.active ? "default" : "ghost"}
                      className={`w-full justify-start mb-1 h-auto p-3 ${
                        item.active 
                          ? "bg-clinical-blue text-white" 
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                      <div className="text-left min-w-0 flex-1">
                        <div className="text-sm font-medium truncate">{item.label}</div>
                        <div className="text-xs opacity-70 leading-tight">{item.description}</div>
                      </div>
                      <ChevronRight className={`h-4 w-4 transition-transform ${
                        protocolOptimizationOpen ? 'rotate-90' : ''
                      }`} />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="ml-4 mt-1">
                    <div className="border-l border-border pl-3 space-y-1">
                      {protocolOptimizationItems.map((subItem) => {
                        const SubIcon = subItem.icon;
                        const isSubActive = location.includes(subItem.path.split('?')[0]) && 
                                          location.includes(subItem.path.split('=')[1]);
                        return (
                          <Link key={subItem.path} href={subItem.path}>
                            <Button
                              variant={isSubActive ? "default" : "ghost"}
                              className={`w-full justify-start mb-1 h-auto p-2 text-sm ${
                                isSubActive 
                                  ? "bg-clinical-blue text-white" 
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
                              }`}
                            >
                              <SubIcon className="mr-2 h-3 w-3 flex-shrink-0" />
                              <div className="text-left min-w-0 flex-1">
                                <div className="text-sm font-medium truncate">{subItem.label}</div>
                                <div className="text-xs opacity-70 leading-tight">{subItem.description}</div>
                              </div>
                            </Button>
                          </Link>
                        );
                      })}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            }
            
            // Regular navigation items
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={item.active ? "default" : "ghost"}
                  className={`w-full justify-start mb-1 h-auto p-3 ${
                    item.active 
                      ? "bg-clinical-blue text-white" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                  <div className="text-left min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{item.label}</div>
                    <div className="text-xs opacity-70 leading-tight">{item.description}</div>
                  </div>
                </Button>
              </Link>
            );
          })}
        </div>

        <div className="mb-6">
          <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Resources
          </h2>
          {resourceItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={item.active ? "default" : "ghost"}
                  className={`w-full justify-start mb-1 h-auto p-3 ${
                    item.active 
                      ? "bg-clinical-blue text-white" 
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="mr-3 h-4 w-4 flex-shrink-0" />
                  <div className="text-left min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{item.label}</div>
                    <div className="text-xs opacity-70 leading-tight">{item.description}</div>
                  </div>
                </Button>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-border flex-shrink-0">
        <div className="flex items-center space-x-2 mb-3">
          <div className="relative">
            <Bell className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-foreground" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-3 w-3 flex items-center justify-center">
              2
            </span>
          </div>
          <span className="text-xs text-muted-foreground">Notifications</span>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start p-2 h-auto">
              <Avatar className="h-8 w-8 mr-3">
                <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=32&h=32" alt="User avatar" />
                <AvatarFallback>DC</AvatarFallback>
              </Avatar>
              <div className="text-left flex-1">
                <div className="text-sm font-medium">Dr. Sarah Chen</div>
                <div className="text-xs text-muted-foreground">Clinical Data Manager</div>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem>
              <User className="mr-2 h-4 w-4" />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}