import { XRayReport } from "@/types/report";
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  FileText, 
  AlertTriangle,
  Stethoscope,
  ClipboardList,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ReportDisplayProps {
  report: XRayReport;
}

const UrgencyBadge = ({ urgency }: { urgency: string }) => {
  const config = {
    routine: { icon: Clock, className: "bg-success/10 text-success border-success/20" },
    soon: { icon: AlertTriangle, className: "bg-warning/10 text-warning border-warning/20" },
    urgent: { icon: AlertCircle, className: "bg-destructive/10 text-destructive border-destructive/20" },
  };
  
  const { icon: Icon, className } = config[urgency as keyof typeof config] || config.routine;
  
  return (
    <span className={cn("inline-flex items-center gap-1.5 px-3 py-1 text-sm font-medium rounded-full border", className)}>
      <Icon className="w-4 h-4" />
      {urgency.charAt(0).toUpperCase() + urgency.slice(1)}
    </span>
  );
};

const SignificanceBadge = ({ significance }: { significance: string }) => {
  const config = {
    normal: { className: "bg-success/10 text-success" },
    abnormal: { className: "bg-warning/10 text-warning" },
    "requires attention": { className: "bg-destructive/10 text-destructive" },
  };
  
  const { className } = config[significance as keyof typeof config] || config.normal;
  
  return (
    <span className={cn("px-2 py-0.5 text-xs font-medium rounded-full", className)}>
      {significance}
    </span>
  );
};

const LikelihoodBar = ({ likelihood }: { likelihood: string }) => {
  const widths = { high: "w-full", medium: "w-2/3", low: "w-1/3" };
  const colors = { high: "bg-destructive", medium: "bg-warning", low: "bg-success" };
  
  return (
    <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
      <div className={cn("h-full rounded-full transition-all", widths[likelihood as keyof typeof widths], colors[likelihood as keyof typeof colors])} />
    </div>
  );
};

const ReportDisplay = ({ report }: ReportDisplayProps) => {
  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-2xl font-display font-semibold text-foreground">
              Diagnostic Report
            </h2>
            <p className="text-muted-foreground mt-1">
              AI-Powered X-ray Analysis
            </p>
          </div>
          <UrgencyBadge urgency={report.urgency} />
        </div>
      </div>

      {/* Study Information */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Study Information</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Study Type", value: report.patientInfo.studyType },
            { label: "Body Part", value: report.patientInfo.bodyPart },
            { label: "View", value: report.patientInfo.view },
            { label: "Image Quality", value: report.patientInfo.quality },
          ].map((item) => (
            <div key={item.label} className="p-3 bg-muted/50 rounded-lg">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">{item.label}</p>
              <p className="mt-1 font-medium text-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Findings */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Stethoscope className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Findings</h3>
        </div>
        <div className="space-y-3">
          {report.findings.map((finding, index) => (
            <div key={index} className="p-4 bg-muted/30 rounded-lg border border-border/50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-foreground">{finding.area}</span>
                <SignificanceBadge significance={finding.significance} />
              </div>
              <p className="text-sm text-muted-foreground">{finding.observation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Impression */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Impression</h3>
        </div>
        <p className="text-foreground leading-relaxed">{report.impression}</p>
      </div>

      {/* Differential Diagnosis */}
      {report.differentialDiagnosis.length > 0 && (
        <div className="glass-card rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground">Differential Diagnosis</h3>
          </div>
          <div className="space-y-3">
            {report.differentialDiagnosis.map((diagnosis, index) => (
              <div key={index} className="p-4 bg-muted/30 rounded-lg border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-foreground">{diagnosis.condition}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground capitalize">{diagnosis.likelihood}</span>
                    <LikelihoodBar likelihood={diagnosis.likelihood} />
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{diagnosis.reasoning}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="glass-card rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold text-foreground">Recommendations</h3>
        </div>
        <ul className="space-y-2">
          {report.recommendations.map((rec, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-medium text-primary">{index + 1}</span>
              </div>
              <span className="text-foreground">{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Technical Notes */}
      {report.technicalNotes && (
        <div className="glass-card rounded-xl p-6">
          <h3 className="text-lg font-semibold text-foreground mb-3">Technical Notes</h3>
          <p className="text-sm text-muted-foreground">{report.technicalNotes}</p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="p-4 bg-warning/10 border border-warning/20 rounded-xl">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <p className="text-sm text-warning">{report.disclaimer}</p>
        </div>
      </div>
    </div>
  );
};

export default ReportDisplay;
