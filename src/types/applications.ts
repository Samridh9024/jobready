export type ApplicationStatus =
  | "saved"
  | "applied"
  | "assessment"
  | "interview"
  | "offer"
  | "rejected";

export type ApplicationOpportunityType = "internship" | "full-time" | "other";

export type ApplicationStatusFilter = "all" | ApplicationStatus;

export type ApplicationOpportunityFilter = "all" | ApplicationOpportunityType;

export type ApplicationSortBy =
  | "updated-desc"
  | "deadline-asc"
  | "applied-desc"
  | "company-asc";

export interface JobApplicationItem {
  id: string;
  companyName: string;
  roleTitle: string;
  opportunityType: ApplicationOpportunityType;
  status: ApplicationStatus;
  jobDescription: string;
  jobPostingUrl: string;
  applicationDate: string;
  deadlineDate: string;
  recruiterContact: string;
  interviewDate: string;
  interviewNotes: string;
  personalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationTrackerState {
  applications: JobApplicationItem[];
  updatedAt: string | null;
}

export type DeadlineUrgency = "overdue" | "today" | "upcoming";

export interface DeadlineReminder {
  application: JobApplicationItem;
  urgency: DeadlineUrgency;
  daysRemaining: number;
}
