import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Logo } from "@/components/logo";
import { Link } from "wouter";
import { 
  ArrowRight, 
  CheckCircle, 
  Users, 
  Shield, 
  Zap, 
  BarChart3, 
  Database, 
  Globe, 
  Star, 
  Play, 
  FileText, 
  Mouse, 
  TrendingUp, 
  Award, 
  Clock, 
  Target,
  Workflow,
  Package,
  Scale,
  Lightbulb,
  Building,
  Code,
  Lock,
  ChevronRight,
  ExternalLink,
  Quote,
  ArrowUpRight,
  Calendar
} from "lucide-react";

const LandingPage = () => {
  // SVG Icons for the platform showcase
  const DataIcon = () => (
    <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );

  const TrendIcon = () => (
    <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );

  const ChartIcon = () => (
    <svg className="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );

  const HeartbeatIcon = () => (
    <svg className="w-12 h-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  );

  // Heartbeat SVG for background
  const HeartbeatPattern = () => (
    <svg className="absolute bottom-0 left-0 w-full h-20 opacity-30" viewBox="0 0 1200 100" preserveAspectRatio="none">
      <path
        d="M0,50 L100,50 L120,30 L140,70 L160,20 L180,80 L200,50 L300,50 L320,30 L340,70 L360,20 L380,80 L400,50 L500,50 L520,30 L540,70 L560,20 L580,80 L600,50 L700,50 L720,30 L740,70 L760,20 L780,80 L800,50 L900,50 L920,30 L940,70 L960,20 L980,80 L1000,50 L1200,50"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        className="text-blue-300"
      />
    </svg>
  );

  const features = [
    {
      icon: Database,
      title: "Complete CDISC Standards",
      description: "Full support for SEND, SDTM, ADaM, and CDASH with automated validation and compliance checking."
    },
    {
      icon: Mouse,
      title: "Nonclinical SEND Support",
      description: "Comprehensive SEND domain management with INHAND terminology and pathology findings integration."
    },
    {
      icon: Shield,
      title: "Regulatory Compliance",
      description: "21 CFR Part 11 compliant with audit trails, electronic signatures, and FDA/EMA submission packages."
    },
    {
      icon: Zap,
      title: "AI-Powered Automation",
      description: "Intelligent protocol analysis, data mapping suggestions, and automated validation with Claude AI."
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Real-time dashboards, predictive analytics, and performance benchmarking for informed decisions."
    },
    {
      icon: Users,
      title: "Team Collaboration",
      description: "Multi-user workflows, role-based permissions, and integrated approval processes."
    }
  ];

  const benefits = [
    {
      icon: Clock,
      title: "90% Time Reduction",
      description: "Automated data transformation and validation reduces manual work from weeks to hours."
    },
    {
      icon: Target,
      title: "100% Compliance",
      description: "Built-in validation ensures perfect adherence to CDISC standards and regulatory requirements."
    },
    {
      icon: TrendingUp,
      title: "50% Cost Savings",
      description: "Streamlined workflows and reduced rework significantly lower study costs."
    },
    {
      icon: Award,
      title: "Faster Submissions",
      description: "Automated submission packages accelerate regulatory approval timelines."
    }
  ];

  const testimonials = [
    {
      name: "Dr. Sarah Chen",
      role: "VP of Clinical Data Science",
      company: "BioPharma Solutions",
      quote: "Datakapt transformed our entire clinical data workflow. What used to take our team weeks now takes hours.",
      rating: 5
    },
    {
      name: "Michael Rodriguez",
      role: "Regulatory Affairs Director",
      company: "MedTech Innovations",
      quote: "The AI-powered validation caught issues we would have missed. Our submission quality has never been better.",
      rating: 5
    },
    {
      name: "Dr. Lisa Thompson",
      role: "Chief Data Officer",
      company: "Global Clinical Research",
      quote: "Finally, a platform that understands both preclinical and clinical data. The SEND integration is outstanding.",
      rating: 5
    }
  ];

  const pricingPlans = [
    {
      name: "Professional",
      price: "$2,500",
      period: "per month",
      description: "Perfect for small to medium studies",
      features: [
        "Up to 5 concurrent studies",
        "Complete CDISC standards support",
        "AI-powered protocol analysis",
        "Standard validation rules",
        "Email support",
        "Basic analytics dashboard"
      ],
      popular: false
    },
    {
      name: "Enterprise",
      price: "$7,500",
      period: "per month",
      description: "Advanced features for large organizations",
      features: [
        "Unlimited studies",
        "Advanced analytics & reporting",
        "Custom validation rules",
        "Multi-user collaboration",
        "Priority support",
        "API access",
        "Custom integrations",
        "Dedicated account manager"
      ],
      popular: true
    },
    {
      name: "Custom",
      price: "Contact us",
      period: "tailored pricing",
      description: "Fully customized solutions",
      features: [
        "Everything in Enterprise",
        "On-premise deployment",
        "Custom development",
        "Training & onboarding",
        "SLA guarantees",
        "24/7 phone support"
      ],
      popular: false
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Logo />
              <Badge variant="secondary" className="bg-clinical-blue text-white">
                CDISC
              </Badge>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-clinical-blue transition-colors">Features</a>
              <a href="#benefits" className="text-gray-600 hover:text-clinical-blue transition-colors">Benefits</a>
              <a href="#pricing" className="text-gray-600 hover:text-clinical-blue transition-colors">Pricing</a>
              <Link href="/documentation">
                <Button variant="ghost">Documentation</Button>
              </Link>
              <Link href="/dashboard">
                <Button className="bg-clinical-blue hover:bg-clinical-blue/90">
                  Get in Touch
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1)_0%,transparent_70%)]"></div>
        </div>
        
        <div className="container mx-auto px-6 py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Content */}
            <div>
              <Badge className="bg-blue-500 text-white mb-6 px-3 py-1 text-sm">
                Transforming Clinical Data Standards
              </Badge>
              
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                AI-Powered,
                <br />
                Standards-Compliant
                <br />
                <span className="text-blue-400">CDISC Data Platform</span>
              </h1>
              
              <p className="text-xl text-gray-300 mb-4 leading-relaxed">
                Your market-leading partner in clinical data intelligence
              </p>
              
              <p className="text-lg text-gray-400 mb-8 leading-relaxed">
                Specializing in CDISC, SEND, SDTM, and ADaM research 
                powered by our innovative AI-driven technology platform.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link href="/dashboard">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 px-8 py-3 text-lg">
                    Start Your Free Study
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-700 px-8 py-3 text-lg">
                  Explore Features
                </Button>
              </div>
              
              {/* Trust Indicators */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-400">
                <div className="flex items-center space-x-2">
                  <Shield className="h-4 w-4 text-green-400" />
                  <span>21 CFR Part 11 Compliant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="h-4 w-4 text-blue-400" />
                  <span>CDISC Certified</span>
                </div>
              </div>
            </div>
            
            {/* Right Column - Platform Showcase */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-800/20 to-slate-800/20 rounded-2xl border border-blue-500/20 p-8 backdrop-blur-sm">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-blue-300 mb-2">The Datakapt Platform</h3>
                  <p className="text-gray-400">Transforming clinical data into actionable insights</p>
                </div>
                
                {/* 2x2 Grid of Icons */}
                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-blue-500/10 rounded-lg p-6 text-center border border-blue-500/20">
                    <DataIcon />
                    <p className="text-sm text-gray-300 mt-2">CDISC Standards</p>
                  </div>
                  <div className="bg-green-500/10 rounded-lg p-6 text-center border border-green-500/20">
                    <TrendIcon />
                    <p className="text-sm text-gray-300 mt-2">Analytics</p>
                  </div>
                  <div className="bg-purple-500/10 rounded-lg p-6 text-center border border-purple-500/20">
                    <ChartIcon />
                    <p className="text-sm text-gray-300 mt-2">Reporting</p>
                  </div>
                  <div className="bg-red-500/10 rounded-lg p-6 text-center border border-red-500/20">
                    <HeartbeatIcon />
                    <p className="text-sm text-gray-300 mt-2">Compliance</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Proposition Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Free CDISC Compliance for Academic Research
            </h2>
            <p className="text-xl text-gray-600 mb-8">
              Transform your clinical data from protocol to publication in days, not months. 
              The same enterprise platform used by pharma companies - now free for universities and startups.
            </p>
            
            {/* Value Props Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">$0</div>
                <div className="text-sm text-gray-600">for your first study<br/>(normally $200,000+)</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">2 weeks</div>
                <div className="text-sm text-gray-600">from protocol to submission<br/>(not 6 months)</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-2">Zero</div>
                <div className="text-sm text-gray-600">CDISC expertise<br/>required</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-red-600 mb-2">100%</div>
                <div className="text-sm text-gray-600">FDA/EMA<br/>compliant</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              From Protocol to Publication in 4 Simple Steps
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Upload your protocol. Our AI handles everything else. Get FDA-ready data in weeks, not months.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">1. Upload Protocol</h3>
              <p className="text-gray-600 text-sm">Drop your PDF. AI extracts study design, endpoints, and assessments instantly.</p>
              <div className="text-xs text-gray-500 mt-2">30 seconds</div>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">2. Review AI Forms</h3>
              <p className="text-gray-600 text-sm">CDASH-compliant CRFs appear automatically. Customize or use as-is.</p>
              <div className="text-xs text-gray-500 mt-2">30 minutes</div>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Database className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">3. Transform Data</h3>
              <p className="text-gray-600 text-sm">Import data. AI maps to SDTM, creates ADaM datasets, validates compliance.</p>
              <div className="text-xs text-gray-500 mt-2">2 hours</div>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">4. Export Package</h3>
              <p className="text-gray-600 text-sm">Generate Define-XML, datasets, documentation. Ready for submission.</p>
              <div className="text-xs text-gray-500 mt-2">10 minutes</div>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <Button size="lg" className="bg-clinical-blue hover:bg-clinical-blue/90">
              <Play className="mr-2 h-5 w-5" />
              See It In Action - 2 Minute Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything Big Pharma Uses. Now Free for Academia.
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From nonclinical SEND to clinical submissions, everything you need for compliant study management.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="bg-clinical-blue/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-clinical-blue" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Join Leading Institutions Already Using Datakapt
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by researchers, startups, and academic institutions worldwide
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <Quote className="h-8 w-8 text-clinical-blue mb-4" />
                <p className="text-gray-700 mb-6 italic">
                  "We saved $150,000 and 4 months on our oncology trial. The AI understood our protocol better than some consultants we've used."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-clinical-blue rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-semibold">SC</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Dr. Sarah Chen</div>
                    <div className="text-sm text-gray-600">Principal Investigator, Stanford Medicine</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <Quote className="h-8 w-8 text-clinical-blue mb-4" />
                <p className="text-gray-700 mb-6 italic">
                  "Our students now graduate with hands-on CDISC experience. This tool transformed our clinical research curriculum."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-clinical-blue rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-semibold">MR</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Prof. Michael Roberts</div>
                    <div className="text-sm text-gray-600">Director, Clinical Research Program, Johns Hopkins</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <Quote className="h-8 w-8 text-clinical-blue mb-4" />
                <p className="text-gray-700 mb-6 italic">
                  "From pre-IND to IND submission in 6 weeks. Our investors couldn't believe the professionalism of our data package."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-clinical-blue rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-semibold">LK</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Lisa Kumar</div>
                    <div className="text-sm text-gray-600">CEO, NeuroBio Therapeutics</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Proven Results
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Organizations using Datakapt see dramatic improvements in efficiency, compliance, and cost savings.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-8">
                  <div className="bg-clinical-blue/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <benefit.icon className="h-8 w-8 text-clinical-blue" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Start Free. Upgrade When You Grow.
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From free academic access to enterprise solutions, we have the right plan for your research needs.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Academic Free Plan */}
            <Card className="border-2 border-green-200 shadow-lg">
              <CardHeader className="text-center bg-green-50">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl text-green-800">Academic Free</CardTitle>
                <div className="text-4xl font-bold text-green-600">
                  $0
                  <span className="text-base font-normal text-gray-600"> forever</span>
                </div>
                <p className="text-gray-600">For your first study</p>
              </CardHeader>
              <CardContent className="p-8">
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Complete CDISC pipeline</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Up to 100 subjects</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">All standard features</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">6-month duration</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Community support</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Educational resources</span>
                  </li>
                </ul>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                  Start Free Study
                </Button>
              </CardContent>
            </Card>

            {/* Growth Plan */}
            <Card className="border-2 border-clinical-blue shadow-lg scale-105 relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-clinical-blue text-white">Most Popular</Badge>
              </div>
              <CardHeader className="text-center bg-blue-50">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-clinical-blue" />
                </div>
                <CardTitle className="text-2xl text-clinical-blue">Growth Plan</CardTitle>
                <div className="text-4xl font-bold text-clinical-blue">
                  $2,500
                  <span className="text-base font-normal text-gray-600">/year</span>
                </div>
                <p className="text-gray-600">Special academic pricing</p>
              </CardHeader>
              <CardContent className="p-8">
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Everything in Free, plus:</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">3 concurrent studies</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Unlimited subjects</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Priority support</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Team collaboration</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-clinical-blue mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Advanced analytics</span>
                  </li>
                </ul>
                <Button className="w-full bg-clinical-blue hover:bg-clinical-blue/90 text-white">
                  Learn More
                </Button>
              </CardContent>
            </Card>

            {/* Department License */}
            <Card className="border-2 border-purple-200 shadow-lg">
              <CardHeader className="text-center bg-purple-50">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <CardTitle className="text-2xl text-purple-800">Department License</CardTitle>
                <div className="text-4xl font-bold text-purple-600">
                  $10,000
                  <span className="text-base font-normal text-gray-600">/year</span>
                </div>
                <p className="text-gray-600">80% academic discount</p>
              </CardHeader>
              <CardContent className="p-8">
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Everything in Growth, plus:</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Unlimited studies</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Unlimited users</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">Custom training</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">EDC integrations</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-purple-600 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">White-glove support</span>
                  </li>
                </ul>
                <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                  Contact Sales
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-clinical-blue">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl font-bold text-white mb-6">
              Ready to Transform Your Clinical Data Workflow?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of researchers who trust Datakapt for their CDISC compliance needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" variant="secondary" className="px-8 py-6 text-lg">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="px-8 py-6 text-lg border-white text-white hover:bg-white hover:text-clinical-blue">
                Schedule Demo
                <Calendar className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="mb-4">
                <Logo className="text-white" />
              </div>
              <p className="text-gray-400">
                The complete CDISC platform for clinical research excellence.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><Link href="/documentation" className="hover:text-white transition-colors">Documentation</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Case Studies</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Webinars</a></li>
                <li><Link href="/support" className="hover:text-white transition-colors">Support</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400">© 2025 Datakapt. All rights reserved.</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;