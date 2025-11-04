import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  HelpCircle, 
  MessageCircle, 
  Phone, 
  Mail, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  Search,
  Book,
  Video,
  Users,
  Settings,
  Bug,
  Lightbulb,
  FileText,
  ExternalLink,
  Star,
  ThumbsUp,
  ThumbsDown,
  Send,
  Calendar,
  Globe,
  Shield,
  Zap,
  Database,
  TrendingUp,
  Package,
  ChevronRight,
  ChevronDown,
  Plus,
  User,
  Building,
  Headphones,
  Monitor,
  Smartphone,
  Laptop
} from "lucide-react";

const SupportPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    category: "",
    priority: "",
    description: "",
    attachments: []
  });
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const { toast } = useToast();

  const supportCategories = [
    { id: "all", label: "All Categories", icon: HelpCircle },
    { id: "technical", label: "Technical Issues", icon: Settings },
    { id: "validation", label: "Validation & Compliance", icon: Shield },
    { id: "integration", label: "System Integration", icon: Zap },
    { id: "data", label: "Data Management", icon: Database },
    { id: "analytics", label: "Analytics & Reporting", icon: TrendingUp },
    { id: "submission", label: "Regulatory Submissions", icon: Package },
    { id: "account", label: "Account & Billing", icon: User },
    { id: "training", label: "Training & Onboarding", icon: Book }
  ];

  const faqItems = [
    {
      id: "protocol-upload",
      category: "technical",
      question: "How do I upload a protocol for analysis?",
      answer: "Navigate to the Protocol Analysis module from the main dashboard. Click 'Upload Protocol' and select your file (PDF, Word, or text). The AI will automatically analyze the protocol and extract key information including study objectives, endpoints, and procedures. The analysis typically takes 2-5 minutes depending on protocol complexity.",
      helpful: 94,
      tags: ["protocol", "upload", "analysis", "AI"]
    },
    {
      id: "send-compliance",
      category: "validation",
      question: "How does the platform ensure SEND compliance?",
      answer: "The platform includes comprehensive SEND validation against the current Implementation Guide. All domains are validated for structure, content, and controlled terminology. The system checks for required variables, data types, and relationships between domains. Validation reports highlight any compliance issues with specific recommendations for resolution.",
      helpful: 87,
      tags: ["SEND", "validation", "compliance", "nonclinical"]
    },
    {
      id: "edc-integration",
      category: "integration",
      question: "Which EDC systems are supported?",
      answer: "The platform supports major EDC systems including OpenClinica, Medidata Rave, Oracle InForm, and Veeva Vault. Integration uses standard ODM format for data exchange. Custom integrations can be developed for other systems using our API. Contact support for specific integration requirements.",
      helpful: 91,
      tags: ["EDC", "integration", "ODM", "systems"]
    },
    {
      id: "data-mapping",
      category: "data",
      question: "How do I map my source data to SDTM domains?",
      answer: "Use the SDTM Mapping module to create mappings between your source data and standard domains. The platform provides mapping templates and suggestions based on variable names and data types. You can preview mappings before applying them and validate the results against SDTM standards.",
      helpful: 89,
      tags: ["SDTM", "mapping", "domains", "clinical"]
    },
    {
      id: "validation-rules",
      category: "validation",
      question: "Can I create custom validation rules?",
      answer: "Yes, the platform supports custom validation rules in addition to standard CDISC checks. Rules can be created using a visual rule builder or code editor. Custom rules can check business logic, cross-domain relationships, and study-specific requirements. All rules are version controlled and can be shared across projects.",
      helpful: 85,
      tags: ["validation", "custom", "rules", "business logic"]
    },
    {
      id: "define-xml",
      category: "technical",
      question: "How do I generate Define-XML documents?",
      answer: "Define-XML documents are generated automatically from your SDTM and ADaM metadata. Navigate to the Define-XML module, select your study, and choose the version (2.0 or 2.1). The system generates both the XML file and human-readable documentation. You can customize the output format and include additional study-specific information.",
      helpful: 92,
      tags: ["Define-XML", "metadata", "documentation", "generation"]
    },
    {
      id: "audit-trail",
      category: "validation",
      question: "How does the audit trail work?",
      answer: "The platform maintains a comprehensive audit trail of all user activities including data changes, system access, and administrative actions. Each entry includes user ID, timestamp, action type, and before/after values. The audit trail is tamper-proof and meets 21 CFR Part 11 requirements for electronic records.",
      helpful: 88,
      tags: ["audit", "trail", "21 CFR Part 11", "compliance"]
    },
    {
      id: "analytics-dashboard",
      category: "analytics",
      question: "What metrics are available in the analytics dashboard?",
      answer: "The analytics dashboard provides real-time study metrics including progress tracking, data quality trends, validation results, and timeline analysis. Key metrics include completion rates, error rates, data volume, and performance benchmarks. Custom dashboards can be created for specific stakeholders and reporting needs.",
      helpful: 86,
      tags: ["analytics", "dashboard", "metrics", "reporting"]
    },
    {
      id: "submission-package",
      category: "submission",
      question: "How do I generate a regulatory submission package?",
      answer: "Use the Submission Packages module to create FDA, EMA, or other regulatory submissions. The system validates all datasets and documentation before packaging. Submission packages include all required CDISC datasets, Define-XML, analysis results, and regulatory forms. The package is validated against agency requirements before delivery.",
      helpful: 90,
      tags: ["submission", "regulatory", "FDA", "EMA", "packaging"]
    },
    {
      id: "user-permissions",
      category: "account",
      question: "How do I manage user permissions and roles?",
      answer: "User permissions are managed through the Team Collaboration module. System administrators can create custom roles with specific permissions for different modules and functions. Users can be assigned to projects with appropriate access levels. All permission changes are logged in the audit trail.",
      helpful: 83,
      tags: ["permissions", "roles", "users", "collaboration"]
    }
  ];

  const contactOptions = [
    {
      type: "chat",
      title: "Live Chat",
      description: "Instant support for urgent issues",
      availability: "24/7",
      responseTime: "< 2 minutes",
      icon: MessageCircle,
      color: "bg-green-500"
    },
    {
      type: "email",
      title: "Email Support",
      description: "Detailed technical assistance",
      availability: "Business hours",
      responseTime: "< 4 hours",
      icon: Mail,
      color: "bg-blue-500"
    },
    {
      type: "phone",
      title: "Phone Support",
      description: "Direct conversation with experts",
      availability: "9 AM - 6 PM EST",
      responseTime: "Immediate",
      icon: Phone,
      color: "bg-purple-500"
    },
    {
      type: "enterprise",
      title: "Enterprise Support",
      description: "Dedicated account manager",
      availability: "24/7",
      responseTime: "< 1 hour",
      icon: Building,
      color: "bg-orange-500"
    }
  ];

  const trainingResources = [
    {
      title: "Getting Started Course",
      type: "video",
      duration: "45 minutes",
      level: "Beginner",
      description: "Complete introduction to the platform"
    },
    {
      title: "SEND Implementation Guide",
      type: "document",
      duration: "30 minutes",
      level: "Intermediate",
      description: "Best practices for nonclinical studies"
    },
    {
      title: "Advanced Validation Workshop",
      type: "webinar",
      duration: "90 minutes",
      level: "Advanced",
      description: "Custom validation and compliance"
    },
    {
      title: "API Integration Tutorial",
      type: "tutorial",
      duration: "60 minutes",
      level: "Advanced",
      description: "Integrate with external systems"
    }
  ];

  const systemStatus = {
    overall: "operational",
    services: [
      { name: "Platform Core", status: "operational" },
      { name: "AI Analysis", status: "operational" },
      { name: "Data Processing", status: "operational" },
      { name: "Validation Engine", status: "operational" },
      { name: "EDC Integration", status: "operational" },
      { name: "Analytics Dashboard", status: "operational" }
    ],
    lastUpdated: "2 minutes ago"
  };

  const filteredFaq = faqItems.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSubmitTicket = () => {
    toast({
      title: "Support Ticket Created",
      description: "Your ticket has been submitted. You'll receive a confirmation email shortly.",
    });
    setTicketForm({ subject: "", category: "", priority: "", description: "", attachments: [] });
  };

  const toggleFaq = (id: string) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <HelpCircle className="h-8 w-8 text-clinical-blue" />
              <div>
                <h1 className="text-3xl font-bold">Support Center</h1>
                <p className="text-muted-foreground">Get help and find answers</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline" className="text-green-600 border-green-600">
                <div className="w-2 h-2 bg-green-600 rounded-full mr-2"></div>
                All Systems Operational
              </Badge>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Ticket
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Support Ticket</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                          id="subject"
                          placeholder="Brief description of your issue"
                          value={ticketForm.subject}
                          onChange={(e) => setTicketForm({...ticketForm, subject: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select value={ticketForm.category} onValueChange={(value) => setTicketForm({...ticketForm, category: value})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {supportCategories.slice(1).map(cat => (
                              <SelectItem key={cat.id} value={cat.id}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="priority">Priority</Label>
                      <Select value={ticketForm.priority} onValueChange={(value) => setTicketForm({...ticketForm, priority: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Detailed description of your issue..."
                        rows={4}
                        value={ticketForm.description}
                        onChange={(e) => setTicketForm({...ticketForm, description: e.target.value})}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline">Cancel</Button>
                      <Button onClick={handleSubmitTicket}>
                        <Send className="h-4 w-4 mr-2" />
                        Submit Ticket
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <Tabs defaultValue="faq" className="space-y-8">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="faq">FAQ</TabsTrigger>
            <TabsTrigger value="contact">Contact Support</TabsTrigger>
            <TabsTrigger value="training">Training</TabsTrigger>
            <TabsTrigger value="status">System Status</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
          </TabsList>

          <TabsContent value="faq" className="space-y-6">
            {/* Search and Filter */}
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search frequently asked questions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportCategories.map(category => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* FAQ Items */}
            <div className="space-y-4">
              {filteredFaq.map((item) => (
                <Card key={item.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader 
                    className="pb-3"
                    onClick={() => toggleFaq(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <HelpCircle className="h-5 w-5 text-clinical-blue" />
                        <CardTitle className="text-lg">{item.question}</CardTitle>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-xs">
                          {supportCategories.find(cat => cat.id === item.category)?.label}
                        </Badge>
                        {expandedFaq === item.id ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  {expandedFaq === item.id && (
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed mb-4">
                        {item.answer}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {item.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            {item.helpful}% found this helpful
                          </span>
                          <Button variant="ghost" size="sm">
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ThumbsDown className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="contact" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {contactOptions.map((option) => (
                <Card key={option.type} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className={`${option.color} p-3 rounded-lg`}>
                        <option.icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{option.title}</h3>
                        <p className="text-muted-foreground mb-3">{option.description}</p>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">Available: {option.availability}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="text-sm">Response: {option.responseTime}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="training" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {trainingResources.map((resource, index) => (
                <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-4">
                      <div className="bg-clinical-blue/10 p-3 rounded-lg">
                        {resource.type === "video" && <Video className="h-6 w-6 text-clinical-blue" />}
                        {resource.type === "document" && <FileText className="h-6 w-6 text-clinical-blue" />}
                        {resource.type === "webinar" && <Users className="h-6 w-6 text-clinical-blue" />}
                        {resource.type === "tutorial" && <Book className="h-6 w-6 text-clinical-blue" />}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{resource.title}</h3>
                        <p className="text-muted-foreground mb-3">{resource.description}</p>
                        <div className="flex items-center space-x-4">
                          <Badge variant="outline">{resource.level}</Badge>
                          <span className="text-sm text-muted-foreground">{resource.duration}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="status" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>System Status - All Systems Operational</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {systemStatus.services.map((service, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="font-medium">{service.name}</span>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Operational
                      </Badge>
                    </div>
                  ))}
                </div>
                <div className="mt-6 text-sm text-muted-foreground">
                  Last updated: {systemStatus.lastUpdated}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="community" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="h-12 w-12 text-clinical-blue mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Community Forum</h3>
                  <p className="text-muted-foreground mb-4">
                    Connect with other users and share experiences
                  </p>
                  <Button variant="outline" className="w-full">
                    Join Forum
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Video className="h-12 w-12 text-clinical-blue mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Video Tutorials</h3>
                  <p className="text-muted-foreground mb-4">
                    Step-by-step guides for all platform features
                  </p>
                  <Button variant="outline" className="w-full">
                    Watch Videos
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Book className="h-12 w-12 text-clinical-blue mx-auto mb-4" />
                  <h3 className="font-semibold mb-2">Knowledge Base</h3>
                  <p className="text-muted-foreground mb-4">
                    Comprehensive documentation and guides
                  </p>
                  <Button variant="outline" className="w-full">
                    Browse Articles
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SupportPage;