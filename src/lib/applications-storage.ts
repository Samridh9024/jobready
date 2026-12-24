import {
  isValidOptionalHttpUrl,
  sanitizeHttpUrl,
} from "@/lib/portfolio-storage";
import type {
  ApplicationOpportunityType,
  ApplicationStatus,
  ApplicationTrackerState,
  DeadlineReminder,
  JobApplicationItem,
} from "@/types/applications";

export const APPLICATIONS_STORAGE_KEY = "jobready_applications_v1";
export const MAX_APPLICATIONS = 200;

export const APPLICATION_TEXT_LIMITS = {
  companyName: 120,
  roleTitle: 120,
  jobDescription: 2_000,
  recruiterContact: 200,
  interviewNotes: 2_000,
  personalNotes: 2_000,
} as const;

export const APPLICATION_STATUS_OPTIONS: readonly {
  value: ApplicationStatus;
  label: string;
}[] = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "assessment", label: "Assessment" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export const OPPORTUNITY_TYPE_OPTIONS: readonly {
  value: ApplicationOpportunityType;
  label: string;
}[] = [
  { value: "internship", label: "Internship" },
  { value: "full-time", label: "Full-time" },
  { value: "other", label: "Other" },
];

const VALID_STATUSES = new Set<ApplicationStatus>([
  "saved",
  "applied",
  "assessment",
  "interview",
  "offer",
  "rejected",
]);

const VALID_OPPORTUNITY_TYPES = new Set<ApplicationOpportunityType>([
  "internship",
  "full-time",
  "other",
]);

const MS_PER_DAY = 86_400_000;

export { isValidOptionalHttpUrl, sanitizeHttpUrl };

export function createDefaultApplicationsState(): ApplicationTrackerState {
  return {
    applications: [],
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function sanitizeTimestamp(value: unknown, fallbackIso: string): string {
  if (typeof value !== "string") {
    return fallbackIso;
  }
  const trimmed = value.trim().slice(0, 40);
  if (!trimmed || Number.isNaN(Date.parse(trimmed))) {
    return fallbackIso;
  }
  return trimmed;
}

/**
 * Validates strict YYYY-MM-DD calendar dates using local calendar boundaries
 * so impossible dates (e.g., 2026-02-30) are rejected cleanly.
 */
export function sanitizeCalendarDate(raw: unknown): string {
  if (typeof raw !== "string") {
    return "";
  }
  const trimmed = raw.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return "";
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1970 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return "";
  }

  const localDate = new Date(year, month - 1, day);
  if (
    localDate.getFullYear() !== year ||
    localDate.getMonth() !== month - 1 ||
    localDate.getDate() !== day
  ) {
    return "";
  }

  return trimmed;
}

/**
 * Parses a validated YYYY-MM-DD string into local midnight to avoid UTC shifts.
 */
export function parseLocalCalendarDate(dateStr: string): Date | null {
  const valid = sanitizeCalendarDate(dateStr);
  if (!valid) {
    return null;
  }
  const [y, m, d] = valid.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Computes signed whole calendar days from today's local date to target YYYY-MM-DD.
 * Returns negative for overdue, 0 for today, positive for future days.
 */
export function getLocalDaysUntilDate(
  dateStr: string,
  referenceDate: Date = new Date()
): number | null {
  const targetMidnight = parseLocalCalendarDate(dateStr);
  if (!targetMidnight) {
    return null;
  }
  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  return Math.round(
    (targetMidnight.getTime() - todayMidnight.getTime()) / MS_PER_DAY
  );
}

export function formatCalendarDateDisplay(dateStr: string): string {
  const localDate = parseLocalCalendarDate(dateStr);
  if (!localDate) {
    return "";
  }
  try {
    return localDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/**
 * Returns overdue and upcoming deadlines (within 7 days) using local calendar dates,
 * excluding closed Offer and Rejected applications.
 */
export function getUpcomingDeadlineReminders(
  applications: readonly JobApplicationItem[],
  referenceDate: Date = new Date()
): DeadlineReminder[] {
  const reminders: DeadlineReminder[] = [];

  for (const app of applications) {
    if (app.status === "offer" || app.status === "rejected") {
      continue;
    }
    const daysRemaining = getLocalDaysUntilDate(
      app.deadlineDate,
      referenceDate
    );
    if (daysRemaining === null || daysRemaining > 7) {
      continue;
    }

    const urgency =
      daysRemaining < 0
        ? "overdue"
        : daysRemaining === 0
          ? "today"
          : "upcoming";

    reminders.push({
      application: app,
      urgency,
      daysRemaining,
    });
  }

  reminders.sort(
    (a, b) =>
      a.daysRemaining - b.daysRemaining ||
      a.application.companyName.localeCompare(b.application.companyName)
  );

  return reminders;
}

function sanitizeApplicationItem(
  raw: unknown,
  seenIds: Set<string>,
  fallbackIso: string
): JobApplicationItem | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = sanitizeText(raw.id, 80);
  const companyName = sanitizeText(
    raw.companyName,
    APPLICATION_TEXT_LIMITS.companyName
  );
  const roleTitle = sanitizeText(
    raw.roleTitle,
    APPLICATION_TEXT_LIMITS.roleTitle
  );

  if (!id || seenIds.has(id) || !companyName || !roleTitle) {
    return null;
  }

  const status: ApplicationStatus = VALID_STATUSES.has(
    raw.status as ApplicationStatus
  )
    ? (raw.status as ApplicationStatus)
    : "saved";

  const opportunityType: ApplicationOpportunityType =
    VALID_OPPORTUNITY_TYPES.has(
      raw.opportunityType as ApplicationOpportunityType
    )
      ? (raw.opportunityType as ApplicationOpportunityType)
      : "full-time";

  seenIds.add(id);

  const createdAt = sanitizeTimestamp(raw.createdAt, fallbackIso);
  const updatedAt = sanitizeTimestamp(raw.updatedAt, createdAt);

  return {
    id,
    companyName,
    roleTitle,
    opportunityType,
    status,
    jobDescription: sanitizeText(
      raw.jobDescription,
      APPLICATION_TEXT_LIMITS.jobDescription
    ),
    jobPostingUrl: sanitizeHttpUrl(raw.jobPostingUrl),
    applicationDate: sanitizeCalendarDate(raw.applicationDate),
    deadlineDate: sanitizeCalendarDate(raw.deadlineDate),
    recruiterContact: sanitizeText(
      raw.recruiterContact,
      APPLICATION_TEXT_LIMITS.recruiterContact
    ),
    interviewDate: sanitizeCalendarDate(raw.interviewDate),
    interviewNotes: sanitizeText(
      raw.interviewNotes,
      APPLICATION_TEXT_LIMITS.interviewNotes
    ),
    personalNotes: sanitizeText(
      raw.personalNotes,
      APPLICATION_TEXT_LIMITS.personalNotes
    ),
    createdAt,
    updatedAt,
  };
}

/**
 * Safely loads and validates persisted job/internship applications from localStorage.
 */
export function loadApplicationsState(): {
  state: ApplicationTrackerState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultApplicationsState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(APPLICATIONS_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.applications)) {
      return { state: fallback, storageAvailable: true };
    }

    const seenIds = new Set<string>();
    const fallbackIso = new Date().toISOString();
    const applications: JobApplicationItem[] = [];

    for (const item of parsed.applications) {
      const clean = sanitizeApplicationItem(item, seenIds, fallbackIso);
      if (clean) {
        applications.push(clean);
      }
      if (applications.length >= MAX_APPLICATIONS) {
        break;
      }
    }

    return {
      state: {
        applications,
        updatedAt:
          typeof parsed.updatedAt === "string"
            ? parsed.updatedAt.slice(0, 40)
            : null,
      },
      storageAvailable: true,
    };
  } catch {
    return { state: fallback, storageAvailable: false };
  }
}

/**
 * Persists job/internship applications separately under jobready_applications_v1.
 */
export function saveApplicationsState(state: ApplicationTrackerState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const boundedState: ApplicationTrackerState = {
      applications: state.applications.slice(0, MAX_APPLICATIONS),
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      APPLICATIONS_STORAGE_KEY,
      JSON.stringify(boundedState)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved application records from localStorage.
 */
export function clearApplicationsState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(APPLICATIONS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
