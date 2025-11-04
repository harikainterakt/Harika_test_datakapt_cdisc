import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import {
  BarChart3,
  FileText,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Database,
  Shield,
  Zap,
  ArrowRight,
  Plus,
  Activity,
  Calendar,
  Target,
  Search,
  Download,
  X,
  MessageSquare
} from "lucide-react";
import { useState } from "react";

export default function DashboardHome() {
  const [searchQuery, setSearchQuery] = useState("");
  const [showWelcome, setShowWelcome] = useState(true);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Handle search logic here
      console.log("Searching for:", searchQuery);
      setShowWelcome(false);
    }
  };

  const handleClear = () => {
    setSearchQuery("");
    setShowWelcome(true);
  };

  const stats = [
    {
      title: "Active Projects",
      value: "12",
      change: "+2 this month",
      icon: Database,
      color: "text-blue-600"
    },
    {
      title: "Completed Studies",
      value: "34",
      change: "+5 this month",
      icon: CheckCircle,
      color: "text-green-600"
    },
    {
      title: "Compliance Rate",
      value: "98.5%",
      change: "+1.2% this month",
      icon: Shield,
      color: "text-purple-600"
    },
    {
      title: "Time Saved",
      value: "340h",
      change: "+45h this month",
      icon: Clock,
      color: "text-orange-600"
    }
  ];

  const recentProjects = [
    {
      id: 1,
      name: "Oncology Phase III Study",
      status: "In Progress",
      progress: 75,
      lastUpdate: "2 hours ago",
      type: "Clinical"
    },
    {
      id: 2,
      name: "Cardiovascular Safety Study",
      status: "Validation",
      progress: 90,
      lastUpdate: "5 hours ago",
      type: "Clinical"
    },
    {
      id: 3,
      name: "Preclinical Toxicology",
      status: "SEND Mapping",
      progress: 45,
      lastUpdate: "1 day ago",
      type: "Nonclinical"
    }
  ];

  const quickActions = [
    {
      title: "Create New Project",
      description: "Start a new study project",
      icon: Plus,
      href: "/dashboard/protocol-analysis",
      color: "bg-blue-500"
    },
    {
      title: "Upload Protocol",
      description: "Analyze study protocol",
      icon: FileText,
      href: "/dashboard/protocol-analysis",
      color: "bg-green-500"
    },
    {
      title: "View Analytics",
      description: "Study performance metrics",
      icon: BarChart3,
      href: "/dashboard/analytics-dashboard",
      color: "bg-purple-500"
    },
    {
      title: "Validation Center",
      description: "Check data compliance",
      icon: Shield,
      href: "/dashboard/validation",
      color: "bg-orange-500"
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back to your CDISC platform</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            This Month
          </Button>
          <Link href="/dashboard/protocol-analysis">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Standards Assistant */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Standards Assistant</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={() => {}}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={handleClear}>
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="relative">
              <Input
                type="text"
                placeholder="Ask about modules, workflows, licensing, or CDISC standards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <Button 
                type="submit" 
                size="sm" 
                className="absolute right-1 top-1/2 transform -translate-y-1/2"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {showWelcome && (
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Welcome! I'm the Standards Assistant powered by HakaseAI. I can help you understand the Datakapt CDISC platform's modules, workflows, and best practices. What would you like to know?
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.change}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Projects</CardTitle>
            <CardDescription>Your most active study projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProjects.map((project) => (
                <div key={project.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <h3 className="font-semibold">{project.name}</h3>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {project.type}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {project.lastUpdate}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>{project.status}</span>
                        <span>{project.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className="bg-clinical-blue h-2 rounded-full" 
                          style={{ width: `${project.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => (
                <Link key={index} href={action.href}>
                  <div className="p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer">
                    <div className={`${action.color} w-8 h-8 rounded-lg flex items-center justify-center mb-3`}>
                      <action.icon className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="font-semibold text-sm">{action.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {action.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="h-5 w-5" />
            <span>System Status</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">AI Analysis Engine</span>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Operational
              </Badge>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Validation Service</span>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Operational
              </Badge>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm">Data Processing</span>
              <Badge variant="outline" className="text-green-600 border-green-600">
                Operational
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}