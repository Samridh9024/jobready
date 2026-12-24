export type EligibilityOpportunityType = "internship" | "full-time" | "other";

export type EligibilityRequirementStatus =
  | "meets"
  | "does-not-meet"
  | "missing-info"
  | "not-specified";

export type OverallEligibilityResult =
  | "meets-all"
  | "not-met"
  | "cannot-determine"
  | "no-requirements";

export interface EligibilityStudentProfile {
  degreeEducation: string;
  cgpa: number | null;
  percentage: number | null;
  graduationYear: number | null;
  skills: string[];
  experienceMonths: number | null;
}

export interface JobRequirementProfile {
  id: string;
  companyName: string;
  jobRole: string;
  opportunityType: EligibilityOpportunityType;
  minCgpa: number | null;
  minPercentage: number | null;
  requiredDegree: string;
  eligibleGraduationYears: number[];
  requiredSkills: string[];
  minExperienceMonths: number | null;
  additionalRequirements: string;
  jobPostingUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface EligibilityStorageState {
  studentProfile: EligibilityStudentProfile;
  jobProfiles: JobRequirementProfile[];
  selectedJobId: string | null;
  updatedAt: string | null;
}

export type EligibilityCriterionId =
  | "degree"
  | "cgpa"
  | "percentage"
  | "graduation-year"
  | "skills"
  | "experience";

export interface EligibilityCriterionCheck {
  id: EligibilityCriterionId;
  label: string;
  status: EligibilityRequirementStatus;
  studentValueText: string;
  requirementValueText: string;
  explanation: string;
}

export interface EligibilityAssessmentReport {
  overallResult: OverallEligibilityResult;
  overallLabel: string;
  overallSummary: string;
  reasonSummary: string[];
  checks: EligibilityCriterionCheck[];
  metChecks: EligibilityCriterionCheck[];
  unmetChecks: EligibilityCriterionCheck[];
  missingInfoChecks: EligibilityCriterionCheck[];
  notSpecifiedChecks: EligibilityCriterionCheck[];
  matchedSkills: string[];
  missingSkills: string[];
  nextSteps: string[];
  additionalRequirementsNote: string;
}
