export interface Finding {
  area: string;
  observation: string;
  significance: "normal" | "abnormal" | "requires attention";
}

export interface DifferentialDiagnosis {
  condition: string;
  likelihood: "high" | "medium" | "low";
  reasoning: string;
}

export interface PatientInfo {
  studyType: string;
  bodyPart: string;
  view: string;
  quality: string;
}

export interface XRayReport {
  patientInfo: PatientInfo;
  findings: Finding[];
  impression: string;
  recommendations: string[];
  differentialDiagnosis: DifferentialDiagnosis[];
  technicalNotes: string;
  urgency: "routine" | "soon" | "urgent";
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
