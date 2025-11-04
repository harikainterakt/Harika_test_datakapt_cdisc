import { Route, Switch, useLocation } from "wouter";
import Sidebar from "@/components/sidebar";
import DashboardHome from "@/pages/dashboard-home";
import ProtocolAnalysis from "@/pages/protocol-analysis";
import ProtocolOptimization from "@/pages/protocol-optimization";
import CdashForms from "@/pages/cdash-forms";
import SdtmMapping from "@/pages/sdtm-mapping";
import CdiscMapping from "@/pages/cdisc-mapping";
import DefineXml from "@/pages/define-xml";
import Validation from "@/pages/validation";
import SendModule from "@/pages/send-module";
import AdamDatasets from "@/pages/adam-datasets";
import AdamPrerequisites from "@/pages/adam-prerequisites";
import AdamModule from "@/pages/adam-module";
import AuditCompliancePage from "@/pages/audit-compliance";
import OdmIntegrationPage from "@/pages/odm-integration";
import CdiscStandardsPage from "@/pages/cdisc-standards";
import DataIntegrityPage from "@/pages/data-integrity";
import RegulatoryCompliancePage from "@/pages/regulatory-compliance";
import CollaborationPage from "@/pages/collaboration";
import ImportExportPage from "@/pages/import-export";
import SubmissionPackagesPage from "@/pages/submission-packages";
import AnalyticsDashboard from "@/pages/analytics-dashboard";
import CostTimelineDashboard from "@/pages/cost-timeline-dashboard";
import DocumentationPage from "@/pages/documentation";
import SupportPage from "@/pages/support";
import NotFound from "@/pages/not-found";

const DashboardPage = () => {
  const [location] = useLocation();
  
  const renderContent = () => {
    // Handle exact dashboard path
    if (location === "/dashboard") {
      return <DashboardHome />;
    }
    
    // Handle sub-paths
    if (location.startsWith("/dashboard/")) {
      const subPath = location.replace("/dashboard", "");
      
      switch (subPath) {
        case "/protocol-analysis":
          return <ProtocolAnalysis />;
        default:
          if (subPath.startsWith("/protocol-optimization")) {
            return <ProtocolOptimization />;
          }
          break;
      }
      
      switch (subPath) {
        case "/cdash-forms":
          return <CdashForms />;
        case "/sdtm-mapping":
          return <SdtmMapping />;
        case "/cdisc-mapping":
          return <CdiscMapping />;
        case "/define-xml":
          return <DefineXml />;
        case "/validation":
          return <Validation />;
        case "/send-module":
          return <SendModule />;
        case "/adam-module":
          return <AdamModule />;
        case "/adam-datasets":
          return <AdamDatasets />;
        case "/adam-prerequisites":
          return <AdamPrerequisites />;
        case "/audit-compliance":
          return <AuditCompliancePage />;
        case "/odm-integration":
          return <OdmIntegrationPage />;
        case "/cdisc-standards":
          return <CdiscStandardsPage />;
        case "/data-integrity":
          return <DataIntegrityPage />;
        case "/regulatory-compliance":
          return <RegulatoryCompliancePage />;
        case "/collaboration":
          return <CollaborationPage />;
        case "/import-export":
          return <ImportExportPage />;
        case "/submission-packages":
          return <SubmissionPackagesPage />;
        case "/analytics-dashboard":
          return <AnalyticsDashboard />;
        case "/cost-timeline-dashboard":
          return <CostTimelineDashboard />;
        case "/documentation":
          return <DocumentationPage />;
        case "/support":
          return <SupportPage />;
        default:
          return <NotFound />;
      }
    }
    
    // Fallback
    return <NotFound />;
  };
  
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto ml-80">
        {renderContent()}
      </main>
    </div>
  );
};

export default DashboardPage;