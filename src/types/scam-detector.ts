export type ScamOpportunitySource =
  | ""
  | "linkedin"
  | "company-website"
  | "job-portal"
  | "whatsapp"
  | "telegram"
  | "email"
  | "other";

export type ScamRiskLevel = "high" | "medium" | "low";

export type ScamWarningCategoryId =
  | "payment-fees"
  | "unrealistic-promises"
  | "sensitive-info"
  | "suspicious-communication"
  | "job-description"
  | "suspicious-links";

export type ScamWarningSeverity = "critical" | "warning" | "caution";

export interface ScamDetectorInput {
  jobTitle: string;
  companyName: string;
  recruiterName: string;
  recruiterEmail: string;
  recruiterPhone: string;
  description: string;
  jobPostingUrl: string;
  salaryDetails: string;
  paymentRequestDetails: string;
  source: ScamOpportunitySource;
}

export interface ScamWarningItem {
  id: string;
  category: ScamWarningCategoryId;
  categoryLabel: string;
  severity: ScamWarningSeverity;
  title: string;
  explanation: string;
  matchedSnippet: string;
}

export interface ScamCategorySummary {
  category: ScamWarningCategoryId;
  label: string;
  warnings: ScamWarningItem[];
}

export interface ScamAnalysisResult {
  id: string;
  analyzedAt: string;
  riskLevel: ScamRiskLevel;
  riskLabel: "High Risk" | "Medium Risk" | "Low Risk";
  summaryText: string;
  totalWarnings: number;
  criticalWarningsCount: number;
  warnings: ScamWarningItem[];
  categorySummaries: ScamCategorySummary[];
  verificationSteps: string[];
  limitationsNote: string;
  inputSnapshot: ScamDetectorInput;
}

export interface ScamDetectorHistoryState {
  items: ScamAnalysisResult[];
  updatedAt: string | null;
}
