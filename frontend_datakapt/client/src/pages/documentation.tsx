import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  BookOpen, 
  Search, 
  Download, 
  ExternalLink, 
  FileText, 
  Video, 
  Users, 
  Zap,
  Database,
  Shield,
  CheckCircle,
  AlertCircle,
  Info,
  Mouse,
  BarChart3,
  Settings,
  Globe,
  Code,
  Play,
  BookMarked,
  Lightbulb,
  Target,
  Workflow,
  Clock,
  Award,
  HelpCircle,
  ChevronRight,
  Star,
  TrendingUp,
  Package,
  Lock,
  Scale,
  ArrowUpDown,
  MapPin
} from "lucide-react";

const DocumentationPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("overview");

  const documentationSections = [
    {
      id: "overview",
      title: "Platform Overview",
      icon: BookOpen,
      description: "Complete introduction to the Datakapt CDISC Platform",
      content: {
        introduction: "Datakapt is a comprehensive end-to-end study management platform that covers the complete pipeline from pre-clinical research through regulatory submission. The platform integrates both nonclinical SEND and clinical CDISC standards including SDTM, ADaM, CDASH, and Define-XML with AI-powered automation features.",
        keyFeatures: [
          "End-to-end study lifecycle management",
          "AI-powered protocol analysis and optimization",
          "Complete CDISC compliance (SEND, SDTM, ADaM, CDASH)",
          "Regulatory submission package generation",
          "Real-time collaboration and audit trails",
          "Advanced analytics and cost management",
          "Multi-agency regulatory support (FDA, EMA, ICH)"
        ],
        architecture: "The platform is built on a modern tech stack with React/TypeScript frontend, Express.js backend, and PostgreSQL database with Drizzle ORM. The system uses Claude AI for intelligent automation and includes comprehensive validation, audit trails, and enterprise-grade security features."
      }
    },
    {
      id: "getting-started",
      title: "Getting Started",
      icon: Play,
      description: "Quick start guide for new users",
      content: {
        quickStart: [
          "Create your first project from the Dashboard",
          "Upload your study protocol for AI analysis",
          "Choose your study type (nonclinical SEND or clinical)",
          "Follow the guided workflow through each phase",
          "Generate your first CDISC-compliant datasets"
        ],
        firstSteps: "Begin with the Dashboard to create a new project. Upload your protocol in the Protocol Analysis module for AI-powered optimization. The system will guide you through the appropriate workflow based on your study type.",
        workflow: "The typical workflow follows: Protocol Analysis → SEND/CDASH → SDTM Mapping → ADaM Datasets → Validation → Submission Package Generation"
      }
    },
    {
      id: "protocols",
      title: "Protocol Management",
      icon: FileText,
      description: "Protocol analysis and optimization features",
      content: {
        upload: "Upload study protocols in PDF, Word, or text formats. The system supports multiple protocol versions for comparison and tracking.",
        analysis: "AI-powered protocol analysis extracts key study parameters, endpoints, procedures, and generates comprehensive summaries.",
        optimization: "Receive intelligent suggestions for protocol improvements, compliance enhancements, and operational efficiency gains.",
        features: [
          "Multi-format protocol support (PDF, Word, TXT)",
          "AI-powered content extraction",
          "Protocol version comparison",
          "Optimization recommendations",
          "Compliance pre-screening",
          "Export to multiple formats"
        ]
      }
    },
    {
      id: "send-standards",
      title: "SEND (Nonclinical)",
      icon: Mouse,
      description: "Nonclinical data standards and SEND compliance",
      content: {
        domains: "Complete support for all SEND domains including DM (Demographics), EX (Exposure), LB (Laboratory), MA (Macroscopic), MI (Microscopic), and more.",
        animals: "Comprehensive animal demographic management with treatment group assignments, dosing schedules, and study timeline tracking.",
        pathology: "Integrated pathology findings management with INHAND terminology support for consistent reporting.",
        validation: "Built-in validation against SEND Implementation Guide requirements ensures regulatory compliance.",
        features: [
          "All SEND domains supported",
          "Animal demographic management",
          "Laboratory data integration",
          "INHAND terminology support",
          "Pathology findings management",
          "SEND IG validation",
          "Regulatory submission ready"
        ]
      }
    },
    {
      id: "clinical-standards",
      title: "Clinical CDISC Standards",
      icon: Database,
      description: "CDASH, SDTM, and ADaM implementation",
      content: {
        cdash: "Generate CDASH-compliant Case Report Forms (CRFs) automatically from protocol analysis or create custom forms using the intuitive form builder.",
        sdtm: "Map clinical data to SDTM domains with automated validation against SDTM Implementation Guide requirements.",
        adam: "Create analysis-ready datasets including ADSL, BDS, and OCCDS structures with comprehensive validation.",
        defineXml: "Generate Define-XML 2.0/2.1 documents with complete metadata documentation for regulatory submissions.",
        features: [
          "CDASH form generation and customization",
          "Complete SDTM domain mapping",
          "ADaM dataset creation (ADSL, BDS, OCCDS)",
          "Define-XML 2.0/2.1 generation",
          "Controlled terminology integration",
          "Cross-standard validation",
          "Regulatory compliance checking"
        ]
      }
    },
    {
      id: "validation",
      title: "Data Validation",
      icon: Shield,
      description: "Comprehensive data quality and compliance checking",
      content: {
        engine: "Advanced validation engine performs comprehensive checks against CDISC standards, regulatory requirements, and custom business rules.",
        rules: "Extensive library of pre-built validation rules with support for custom rule creation and management.",
        reporting: "Detailed validation reports with issue tracking, resolution workflows, and audit trail maintenance.",
        compliance: "Ensure compliance with FDA, EMA, and ICH requirements through automated validation checks.",
        features: [
          "Comprehensive validation engine",
          "Pre-built and custom validation rules",
          "Detailed validation reporting",
          "Issue tracking and resolution",
          "Regulatory compliance checking",
          "Audit trail maintenance",
          "Batch validation processing"
        ]
      }
    },
    {
      id: "collaboration",
      title: "Team Collaboration",
      icon: Users,
      description: "Multi-user workflows and team management",
      content: {
        multiUser: "Support for multiple users per project with role-based access control and permission management.",
        workflows: "Integrated approval workflows with comment systems, review processes, and change tracking.",
        permissions: "Granular permission system allowing fine-grained control over user access to different modules and functions.",
        tracking: "Complete activity tracking with user attribution, timestamps, and change history maintenance.",
        features: [
          "Multi-user project support",
          "Role-based access control",
          "Approval workflow engine",
          "Comment and annotation system",
          "Change tracking and history",
          "User activity monitoring",
          "Permission management"
        ]
      }
    },
    {
      id: "analytics",
      title: "Analytics & Reporting",
      icon: BarChart3,
      description: "Advanced analytics and business intelligence",
      content: {
        dashboard: "Comprehensive analytics dashboard with real-time study metrics, quality trends, and performance insights.",
        metrics: "Track key performance indicators including study progress, data quality, timeline adherence, and cost metrics.",
        predictive: "AI-powered predictive analytics for project outcomes, risk assessment, and optimization recommendations.",
        benchmarks: "Industry benchmark comparisons for performance evaluation and continuous improvement.",
        features: [
          "Real-time analytics dashboard",
          "Study progress and quality metrics",
          "Predictive analytics and forecasting",
          "Performance benchmarking",
          "Cost and timeline analysis",
          "Risk assessment tools",
          "Executive reporting"
        ]
      }
    },
    {
      id: "compliance",
      title: "Regulatory Compliance",
      icon: Scale,
      description: "FDA, EMA, and ICH compliance features",
      content: {
        agencies: "Support for multiple regulatory agencies including FDA, EMA, and ICH with agency-specific requirements and formats.",
        audit: "Comprehensive audit trail system with 21 CFR Part 11 compliance, electronic signatures, and data integrity monitoring.",
        submissions: "Automated regulatory submission package generation with validation and compliance checking.",
        inspection: "Inspection readiness features with document management, compliance monitoring, and regulatory reporting.",
        features: [
          "Multi-agency compliance support",
          "21 CFR Part 11 compliance",
          "Electronic signature support",
          "Comprehensive audit trails",
          "Submission package generation",
          "Inspection readiness tools",
          "Data integrity monitoring"
        ]
      }
    },
    {
      id: "integrations",
      title: "System Integrations",
      icon: Zap,
      description: "EDC and external system connectivity",
      content: {
        edc: "Native integration with major EDC systems including OpenClinica, Medidata Rave, and other clinical systems.",
        odm: "ODM (Operational Data Model) support for standardized data exchange between clinical systems.",
        apis: "RESTful API layer for custom integrations and third-party system connectivity.",
        formats: "Support for multiple data formats including SAS, R, Excel, CSV, and XML for flexible data exchange.",
        features: [
          "Major EDC system integration",
          "ODM standard compliance",
          "RESTful API layer",
          "Multi-format data support",
          "Real-time data synchronization",
          "Custom integration support",
          "Data validation during exchange"
        ]
      }
    },
    {
      id: "api-reference",
      title: "API Reference",
      icon: Code,
      description: "Complete API documentation and examples",
      content: {
        overview: "Comprehensive RESTful API providing programmatic access to all platform features with authentication, rate limiting, and comprehensive error handling.",
        endpoints: [
          "GET /api/projects - List all projects",
          "POST /api/projects - Create new project",
          "GET /api/protocols/{id} - Get protocol details",
          "POST /api/validation/run - Run validation checks",
          "GET /api/analytics/dashboard - Get dashboard metrics",
          "POST /api/submission/generate - Generate submission package"
        ],
        authentication: "API uses JWT token-based authentication with role-based access control. Include the Authorization header with your API token.",
        examples: "Complete code examples available in multiple languages including Python, R, JavaScript, and cURL."
      }
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      icon: HelpCircle,
      description: "Common issues and solutions",
      content: {
        common: [
          "Data validation failures - Check data format and CDISC compliance",
          "Upload errors - Verify file format and size limits",
          "Integration issues - Validate connection settings and credentials",
          "Performance issues - Check system requirements and data volume",
          "Permission errors - Verify user roles and access rights"
        ],
        solutions: "Step-by-step troubleshooting guides with detailed solutions for common issues. Includes error code reference and resolution steps.",
        support: "24/7 technical support available through help desk, chat, and email. Priority support for enterprise customers with dedicated account managers."
      }
    }
  ];

  const quickLinks = [
    { title: "Protocol Upload Guide", icon: FileText, category: "protocols" },
    { title: "SEND Domain Mapping", icon: Mouse, category: "send-standards" },
    { title: "SDTM Implementation", icon: Database, category: "clinical-standards" },
    { title: "Validation Rules", icon: Shield, category: "validation" },
    { title: "API Authentication", icon: Code, category: "api-reference" },
    { title: "Team Setup", icon: Users, category: "collaboration" }
  ];

  const tutorials = [
    { title: "Getting Started: Your First Project", duration: "15 min", type: "video" },
    { title: "Protocol Analysis Walkthrough", duration: "20 min", type: "tutorial" },
    { title: "SEND Data Mapping Guide", duration: "30 min", type: "tutorial" },
    { title: "Clinical Data Workflow", duration: "25 min", type: "video" },
    { title: "Validation and Compliance", duration: "18 min", type: "tutorial" },
    { title: "Submission Package Generation", duration: "22 min", type: "video" }
  ];

  const filteredSections = documentationSections.filter(section =>
    section.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    section.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const selectedSection = documentationSections.find(section => section.id === selectedCategory);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <BookOpen className="h-8 w-8 text-clinical-blue" />
              <div>
                <h1 className="text-3xl font-bold">Datakapt Documentation</h1>
                <p className="text-muted-foreground">Complete guide to the CDISC platform</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-clinical-blue text-white">
                Version 2.0
              </Badge>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documentation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Quick Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {quickLinks.map((link, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setSelectedCategory(link.category)}
                    >
                      <link.icon className="h-4 w-4 mr-2" />
                      {link.title}
                    </Button>
                  ))}
                </CardContent>
              </Card>

              {/* Navigation */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Documentation</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-1">
                      {filteredSections.map((section) => {
                        const Icon = section.icon;
                        return (
                          <Button
                            key={section.id}
                            variant={selectedCategory === section.id ? "secondary" : "ghost"}
                            size="sm"
                            className="w-full justify-start"
                            onClick={() => setSelectedCategory(section.id)}
                          >
                            <Icon className="h-4 w-4 mr-2" />
                            {section.title}
                          </Button>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {!selectedSection ? (
              <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-semibold mb-2">Select a documentation section</h2>
                <p className="text-muted-foreground">Choose a topic from the sidebar to get started</p>
              </div>
            ) : (
              <div className="space-y-8">
                {/* Section Header */}
                <div className="flex items-center space-x-4">
                  <selectedSection.icon className="h-8 w-8 text-clinical-blue" />
                  <div>
                    <h1 className="text-3xl font-bold">{selectedSection.title}</h1>
                    <p className="text-muted-foreground">{selectedSection.description}</p>
                  </div>
                </div>

                {/* Content */}
                <div className="prose prose-slate max-w-none">
                  {selectedSection.id === "overview" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Introduction</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.introduction}
                        </p>
                      </div>
                      
                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedSection.content.keyFeatures.map((feature, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Platform Architecture</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.architecture}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedSection.id === "getting-started" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Quick Start Guide</h2>
                        <p className="text-muted-foreground mb-4">{selectedSection.content.firstSteps}</p>
                        <div className="space-y-3">
                          {selectedSection.content.quickStart.map((step, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <Badge variant="outline" className="min-w-[24px] h-6 text-xs">
                                {index + 1}
                              </Badge>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Typical Workflow</h2>
                        <p className="text-muted-foreground">{selectedSection.content.workflow}</p>
                      </div>
                    </div>
                  )}

                  {(selectedSection.id === "protocols" || selectedSection.id === "send-standards" || 
                    selectedSection.id === "clinical-standards" || selectedSection.id === "validation" ||
                    selectedSection.id === "collaboration" || selectedSection.id === "analytics" ||
                    selectedSection.id === "compliance" || selectedSection.id === "integrations") && (
                    <div className="space-y-6">
                      {Object.entries(selectedSection.content).map(([key, value]) => {
                        if (key === "features") {
                          return (
                            <div key={key}>
                              <h2 className="text-2xl font-semibold mb-4">Key Features</h2>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {value.map((feature, index) => (
                                  <div key={index} className="flex items-start space-x-3">
                                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                                    <span>{feature}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        } else if (typeof value === "string") {
                          return (
                            <div key={key}>
                              <h2 className="text-2xl font-semibold mb-4 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}
                              </h2>
                              <p className="text-muted-foreground leading-relaxed">{value}</p>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  )}

                  {selectedSection.id === "api-reference" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-semibold mb-4">API Overview</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.overview}
                        </p>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Common Endpoints</h2>
                        <div className="bg-muted p-4 rounded-lg">
                          <code className="text-sm">
                            {selectedSection.content.endpoints.map((endpoint, index) => (
                              <div key={index} className="mb-2">
                                {endpoint}
                              </div>
                            ))}
                          </code>
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Authentication</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.authentication}
                        </p>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Code Examples</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.examples}
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedSection.id === "troubleshooting" && (
                    <div className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Common Issues</h2>
                        <div className="space-y-3">
                          {selectedSection.content.common.map((issue, index) => (
                            <div key={index} className="flex items-start space-x-3">
                              <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                              <span>{issue}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Solutions</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.solutions}
                        </p>
                      </div>

                      <div>
                        <h2 className="text-2xl font-semibold mb-4">Support</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          {selectedSection.content.support}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tutorials Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Tutorials & Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutorials.map((tutorial, index) => (
              <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="bg-clinical-blue/10 p-3 rounded-lg">
                      {tutorial.type === "video" ? (
                        <Video className="h-6 w-6 text-clinical-blue" />
                      ) : (
                        <BookMarked className="h-6 w-6 text-clinical-blue" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{tutorial.title}</h3>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{tutorial.duration}</span>
                        <Badge variant="outline" className="text-xs">
                          {tutorial.type}
                        </Badge>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentationPage;