import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Info, BookOpen, ExternalLink } from "lucide-react";
import { CDISC_EXPLANATIONS } from "@/lib/constants";

interface EducationalTooltipProps {
  concept: keyof typeof CDISC_EXPLANATIONS;
  children?: React.ReactNode;
  detailed?: boolean;
}

export default function EducationalTooltip({ 
  concept, 
  children, 
  detailed = false 
}: EducationalTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getDetailedContent = (concept: keyof typeof CDISC_EXPLANATIONS) => {
    const content = {
      CDASH: {
        title: "CDASH - Clinical Data Acquisition Standards Harmonization",
        sections: [
          {
            subtitle: "What is CDASH?",
            content: "CDASH provides a standard way to collect clinical trial data in electronic Case Report Forms (eCRFs). It ensures consistency in data collection across studies and sponsors."
          },
          {
            subtitle: "Key Benefits",
            content: [
              "Standardized data collection fields",
              "Reduced time for database design", 
              "Improved data quality",
              "Easier regulatory submissions"
            ]
          },
          {
            subtitle: "Implementation",
            content: "CDASH forms are automatically generated from your protocol, with AI-powered field annotation and validation rules built-in."
          }
        ]
      },
      SDTM: {
        title: "SDTM - Study Data Tabulation Model",
        sections: [
          {
            subtitle: "What is SDTM?",
            content: "SDTM is a standard structure for organizing and formatting data to streamline the regulatory review process. It's required by FDA for all clinical trial submissions."
          },
          {
            subtitle: "Key Components",
            content: [
              "Standardized domain structures",
              "Consistent variable naming",
              "Controlled terminology",
              "Traceability to source data"
            ]
          },
          {
            subtitle: "Our Approach",
            content: "Our AI automatically maps your collected data to SDTM domains with 85% accuracy, reducing manual work significantly."
          }
        ]
      },
      ADAM: {
        title: "ADaM - Analysis Data Model",
        sections: [
          {
            subtitle: "What is ADaM?",
            content: "ADaM provides a standard structure for analysis datasets that support statistical analysis and reporting. It builds upon SDTM data."
          },
          {
            subtitle: "Dataset Types",
            content: [
              "ADSL - Subject-level analysis dataset",
              "BDS - Basic data structure",
              "OCCDS - Occurrence data structure",
              "Custom analysis datasets"
            ]
          },
          {
            subtitle: "Automation",
            content: "Our platform automatically creates ADaM datasets from your SDTM data, with full traceability and analysis-ready variables."
          }
        ]
      },
      DEFINE: {
        title: "Define-XML - Dataset Metadata",
        sections: [
          {
            subtitle: "What is Define-XML?",
            content: "Define-XML provides comprehensive metadata for clinical datasets, including variable definitions, controlled terminology, and computational algorithms."
          },
          {
            subtitle: "Contents",
            content: [
              "Variable definitions and attributes",
              "Controlled terminology references",
              "Computational algorithms",
              "Value-level metadata"
            ]
          },
          {
            subtitle: "Generation",
            content: "Define-XML files are automatically generated and kept in sync with your datasets throughout the study lifecycle."
          }
        ]
      },
      SEND: {
        title: "SEND - Standard for Exchange of Nonclinical Data",
        sections: [
          {
            subtitle: "What is SEND?",
            content: "SEND is the required format for animal study data submissions to regulatory authorities. It follows the same principles as SDTM but for nonclinical studies."
          },
          {
            subtitle: "Applications",
            content: [
              "Preclinical safety studies",
              "Toxicology studies",
              "Pharmacology studies",
              "Other animal studies"
            ]
          },
          {
            subtitle: "Support",
            content: "Our platform includes specialized SEND domain templates and validation rules for nonclinical data."
          }
        ]
      }
    };

    return content[concept];
  };

  const detailedContent = getDetailedContent(concept);

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          {children || (
            <Button variant="ghost" size="sm" className="h-auto p-1">
              <Info className="h-4 w-4 text-clinical-slate" />
            </Button>
          )}
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">
          <p className="text-sm">{CDISC_EXPLANATIONS[concept]}</p>
          {detailed && (
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button variant="link" size="sm" className="p-0 h-auto text-clinical-blue">
                  Learn more <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center space-x-2">
                    <BookOpen className="h-5 w-5 text-clinical-blue" />
                    <span>{detailedContent.title}</span>
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-6">
                  {detailedContent.sections.map((section, index) => (
                    <div key={index}>
                      <h4 className="font-semibold text-clinical-text mb-2">{section.subtitle}</h4>
                      {Array.isArray(section.content) ? (
                        <ul className="space-y-1">
                          {section.content.map((item, itemIndex) => (
                            <li key={itemIndex} className="text-sm text-clinical-slate flex items-start">
                              <span className="text-clinical-blue mr-2">•</span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-clinical-slate">{section.content}</p>
                      )}
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          )}
        </TooltipContent>
      </Tooltip>
    </>
  );
}
