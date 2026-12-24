import {
  isValidOptionalHttpUrl,
  sanitizeHttpUrl,
} from "@/lib/portfolio-storage";
import type {
  EligibilityOpportunityType,
  EligibilityStorageState,
  EligibilityStudentProfile,
  JobRequirementProfile,
} from "@/types/eligibility";
import type { WorkspaceState } from "@/types/workspace";

export const ELIGIBILITY_STORAGE_KEY = "jobready_eligibility_v1";
export const MAX_JOB_PROFILES = 100;
export const MAX_ELIGIBILITY_SKILLS = 50;
export const MAX_GRADUATION_YEARS = 15;

export const ELIGIBILITY_TEXT_LIMITS = {
  companyName: 120,
  jobRole: 120,
  degreeEducation: 120,
  requiredDegree: 200,
  additionalRequirements: 2_000,
  skillName: 60,
} as const;

export const ELIGIBILITY_OPPORTUNITY_OPTIONS: readonly {
  value: EligibilityOpportunityType;
  label: string;
}[] = [
  { value: "internship", label: "Internship" },
  { value: "full-time", label: "Full-time" },
  { value: "other", label: "Other" },
];

const VALID_OPPORTUNITY_TYPES = new Set<EligibilityOpportunityType>([
  "internship",
  "full-time",
  "other",
]);

export { isValidOptionalHttpUrl, sanitizeHttpUrl };

export function createDefaultEligibilityStudentProfile(): EligibilityStudentProfile {
  return {
    degreeEducation: "",
    cgpa: null,
    percentage: null,
    graduationYear: null,
    skills: [],
    experienceMonths: null,
  };
}

export function createDefaultEligibilityState(): EligibilityStorageState {
  return {
    studentProfile: createDefaultEligibilityStudentProfile(),
    jobProfiles: [],
    selectedJobId: null,
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function sanitizeBoundedNumber(
  value: unknown,
  min: number,
  max: number,
  decimals = 2
): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  if (value < min || value > max) {
    return null;
  }
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function sanitizeIntegerInRange(
  value: unknown,
  min: number,
  max: number
): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return null;
  }
  const rounded = Math.round(value);
  if (rounded < min || rounded > max) {
    return null;
  }
  return rounded;
}

/**
 * Deduplicates skills case-insensitively while preserving display casing.
 */
export function sanitizeSkillList(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seenLower = new Set<string>();
  const skills: string[] = [];

  for (const item of raw) {
    if (typeof item !== "string") {
      continue;
    }
    const clean = item.trim().slice(0, ELIGIBILITY_TEXT_LIMITS.skillName);
    if (!clean) {
      continue;
    }
    const lower = clean.toLowerCase();
    if (seenLower.has(lower)) {
      continue;
    }
    seenLower.add(lower);
    skills.push(clean);
    if (skills.length >= MAX_ELIGIBILITY_SKILLS) {
      break;
    }
  }

  return skills;
}

export function parseSkillTokens(input: string): string[] {
  const parts = input
    .split(/[\n,;]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  return sanitizeSkillList(parts);
}

export function sanitizeGraduationYears(raw: unknown): number[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const years = new Set<number>();
  for (const item of raw) {
    const valid = sanitizeIntegerInRange(item, 1990, 2040);
    if (valid !== null) {
      years.add(valid);
    }
    if (years.size >= MAX_GRADUATION_YEARS) {
      break;
    }
  }
  return Array.from(years).sort((a, b) => a - b);
}

export function parseGraduationYearTokens(input: string): {
  years: number[];
  invalidTokens: string[];
} {
  const parts = input
    .split(/[\s,;]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const validNums: number[] = [];
  const invalidTokens: string[] = [];

  for (const part of parts) {
    if (!/^\d{4}$/.test(part)) {
      invalidTokens.push(part);
      continue;
    }
    const parsed = Number(part);
    if (parsed < 1990 || parsed > 2040) {
      invalidTokens.push(part);
      continue;
    }
    validNums.push(parsed);
  }

  return {
    years: sanitizeGraduationYears(validNums),
    invalidTokens,
  };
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

function sanitizeStudentProfile(raw: unknown): EligibilityStudentProfile {
  if (!isRecord(raw)) {
    return createDefaultEligibilityStudentProfile();
  }
  return {
    degreeEducation: sanitizeText(
      raw.degreeEducation,
      ELIGIBILITY_TEXT_LIMITS.degreeEducation
    ),
    cgpa: sanitizeBoundedNumber(raw.cgpa, 0, 10, 2),
    percentage: sanitizeBoundedNumber(raw.percentage, 0, 100, 2),
    graduationYear: sanitizeIntegerInRange(raw.graduationYear, 1990, 2040),
    skills: sanitizeSkillList(raw.skills),
    experienceMonths: sanitizeIntegerInRange(raw.experienceMonths, 0, 600),
  };
}

function sanitizeJobProfile(
  raw: unknown,
  seenIds: Set<string>,
  fallbackIso: string
): JobRequirementProfile | null {
  if (!isRecord(raw)) {
    return null;
  }
  const id = sanitizeText(raw.id, 80);
  const jobRole = sanitizeText(raw.jobRole, ELIGIBILITY_TEXT_LIMITS.jobRole);
  if (!id || seenIds.has(id) || !jobRole) {
    return null;
  }

  seenIds.add(id);

  const opportunityType: EligibilityOpportunityType =
    VALID_OPPORTUNITY_TYPES.has(
      raw.opportunityType as EligibilityOpportunityType
    )
      ? (raw.opportunityType as EligibilityOpportunityType)
      : "full-time";

  const createdAt = sanitizeTimestamp(raw.createdAt, fallbackIso);
  const updatedAt = sanitizeTimestamp(raw.updatedAt, createdAt);

  return {
    id,
    companyName: sanitizeText(
      raw.companyName,
      ELIGIBILITY_TEXT_LIMITS.companyName
    ),
    jobRole,
    opportunityType,
    minCgpa: sanitizeBoundedNumber(raw.minCgpa, 0, 10, 2),
    minPercentage: sanitizeBoundedNumber(raw.minPercentage, 0, 100, 2),
    requiredDegree: sanitizeText(
      raw.requiredDegree,
      ELIGIBILITY_TEXT_LIMITS.requiredDegree
    ),
    eligibleGraduationYears: sanitizeGraduationYears(
      raw.eligibleGraduationYears
    ),
    requiredSkills: sanitizeSkillList(raw.requiredSkills),
    minExperienceMonths: sanitizeIntegerInRange(
      raw.minExperienceMonths,
      0,
      600
    ),
    additionalRequirements: sanitizeText(
      raw.additionalRequirements,
      ELIGIBILITY_TEXT_LIMITS.additionalRequirements
    ),
    jobPostingUrl: sanitizeHttpUrl(raw.jobPostingUrl),
    createdAt,
    updatedAt,
  };
}

/**
 * Builds a non-destructive read-only starting point from existing workspace data
 * without overwriting or mutating WorkspaceProvider state.
 */
export function buildStudentProfileSeedFromWorkspace(
  workspaceState: WorkspaceState,
  currentProfile: EligibilityStudentProfile
): EligibilityStudentProfile {
  const degreeFromWorkspace =
    workspaceState.profile.degreeTrack === "B.Tech" ||
    workspaceState.profile.degreeTrack === "BSc Computer Science"
      ? workspaceState.profile.degreeTrack
      : "";

  const mergedSkills = sanitizeSkillList([
    ...currentProfile.skills,
    ...workspaceState.skillGap.knownSkills,
    ...workspaceState.skillGap.completedSkills,
    ...workspaceState.careerFinder.selectedSkills,
  ]);

  return {
    ...currentProfile,
    degreeEducation: currentProfile.degreeEducation || degreeFromWorkspace,
    skills: mergedSkills,
  };
}

/**
 * Safely loads and validates persisted Job Eligibility Checker data from localStorage.
 */
export function loadEligibilityState(): {
  state: EligibilityStorageState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultEligibilityState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(ELIGIBILITY_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    const studentProfile = sanitizeStudentProfile(parsed.studentProfile);
    const seenIds = new Set<string>();
    const fallbackIso = new Date().toISOString();
    const jobProfiles: JobRequirementProfile[] = [];

    if (Array.isArray(parsed.jobProfiles)) {
      for (const item of parsed.jobProfiles) {
        const clean = sanitizeJobProfile(item, seenIds, fallbackIso);
        if (clean) {
          jobProfiles.push(clean);
        }
        if (jobProfiles.length >= MAX_JOB_PROFILES) {
          break;
        }
      }
    }

    const rawSelectedId = sanitizeText(parsed.selectedJobId, 80);
    const selectedJobId =
      rawSelectedId && jobProfiles.some((j) => j.id === rawSelectedId)
        ? rawSelectedId
        : jobProfiles[0]?.id ?? null;

    return {
      state: {
        studentProfile,
        jobProfiles,
        selectedJobId,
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
 * Persists Job Eligibility Checker state separately under jobready_eligibility_v1.
 */
export function saveEligibilityState(state: EligibilityStorageState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const bounded: EligibilityStorageState = {
      studentProfile: state.studentProfile,
      jobProfiles: state.jobProfiles.slice(0, MAX_JOB_PROFILES),
      selectedJobId: state.selectedJobId,
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      ELIGIBILITY_STORAGE_KEY,
      JSON.stringify(bounded)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved Job Eligibility Checker data from localStorage.
 */
export function clearEligibilityState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(ELIGIBILITY_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
