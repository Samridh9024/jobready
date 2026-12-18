import type {
  AcademicStage,
  ActivityEntry,
  ActivityTool,
  DegreeTrack,
  QuestionConfidence,
  WorkspaceState,
} from "@/types/workspace";

export const WORKSPACE_STORAGE_KEY = "jobready_student_workspace_v1";

const VALID_DEGREES = new Set<DegreeTrack>([
  "",
  "B.Tech",
  "BSc Computer Science",
  "Fresh Graduate",
]);

const VALID_STAGES = new Set<AcademicStage>([
  "",
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Graduated",
]);

const VALID_TOOLS = new Set<ActivityTool>([
  "profile",
  "resume",
  "career-paths",
  "skill-gaps",
  "interviews",
]);

export function createDefaultWorkspaceState(): WorkspaceState {
  return {
    profile: {
      displayName: "",
      degreeTrack: "",
      academicStage: "",
      targetCareerId: "",
      weeklyHours: 0,
    },
    resume: {
      resumeText: "",
      targetRoleId: "fullstack-developer",
      lastScore: null,
      lastAnalyzedAt: null,
    },
    careerFinder: {
      selectedInterests: [],
      selectedSkills: [],
    },
    skillGap: {
      targetCareerId: "fullstack-developer",
      knownSkills: [],
      completedSkills: [],
    },
    interviews: {
      practicedIds: [],
      confidenceById: {},
      notesById: {},
    },
    recentActivity: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(
    new Set(value.filter((item): item is string => typeof item === "string" && item.trim().length > 0))
  );
}

function sanitizeConfidenceMap(
  value: unknown
): Record<string, QuestionConfidence> {
  if (!isRecord(value)) {
    return {};
  }
  const result: Record<string, QuestionConfidence> = {};
  for (const [key, val] of Object.entries(value)) {
    if (val === "needs-review" || val === "confident") {
      result[key] = val;
    }
  }
  return result;
}

function sanitizeNotesMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === "string") {
      result[key] = val.slice(0, 1000);
    }
  }
  return result;
}

function sanitizeActivityList(value: unknown): ActivityEntry[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const entries: ActivityEntry[] = [];
  for (const item of value) {
    if (!isRecord(item)) {
      continue;
    }
    const id = typeof item.id === "string" ? item.id : "";
    const tool =
      typeof item.tool === "string" && VALID_TOOLS.has(item.tool as ActivityTool)
        ? (item.tool as ActivityTool)
        : null;
    const summary = typeof item.summary === "string" ? item.summary : "";
    const timestamp = typeof item.timestamp === "string" ? item.timestamp : "";

    if (id && tool && summary && timestamp) {
      entries.push({ id, tool, summary, timestamp });
    }
    if (entries.length >= 10) {
      break;
    }
  }
  return entries;
}

/**
 * Safely parses and validates persisted workspace data from localStorage.
 */
export function loadWorkspaceState(): {
  state: WorkspaceState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultWorkspaceState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    const profileRaw = isRecord(parsed.profile) ? parsed.profile : {};
    const resumeRaw = isRecord(parsed.resume) ? parsed.resume : {};
    const careerRaw = isRecord(parsed.careerFinder) ? parsed.careerFinder : {};
    const skillRaw = isRecord(parsed.skillGap) ? parsed.skillGap : {};
    const interviewRaw = isRecord(parsed.interviews) ? parsed.interviews : {};

    const degreeTrack =
      typeof profileRaw.degreeTrack === "string" &&
      VALID_DEGREES.has(profileRaw.degreeTrack as DegreeTrack)
        ? (profileRaw.degreeTrack as DegreeTrack)
        : "";

    const academicStage =
      typeof profileRaw.academicStage === "string" &&
      VALID_STAGES.has(profileRaw.academicStage as AcademicStage)
        ? (profileRaw.academicStage as AcademicStage)
        : "";

    const weeklyHours =
      typeof profileRaw.weeklyHours === "number" &&
      Number.isFinite(profileRaw.weeklyHours)
        ? Math.max(0, Math.min(40, Math.round(profileRaw.weeklyHours)))
        : 0;

    const lastScore =
      typeof resumeRaw.lastScore === "number" &&
      Number.isFinite(resumeRaw.lastScore)
        ? Math.max(0, Math.min(100, Math.round(resumeRaw.lastScore)))
        : null;

    const state: WorkspaceState = {
      profile: {
        displayName:
          typeof profileRaw.displayName === "string"
            ? profileRaw.displayName.slice(0, 60)
            : "",
        degreeTrack,
        academicStage,
        targetCareerId:
          typeof profileRaw.targetCareerId === "string"
            ? profileRaw.targetCareerId
            : "",
        weeklyHours,
      },
      resume: {
        resumeText:
          typeof resumeRaw.resumeText === "string"
            ? resumeRaw.resumeText.slice(0, 20000)
            : "",
        targetRoleId:
          typeof resumeRaw.targetRoleId === "string" && resumeRaw.targetRoleId
            ? resumeRaw.targetRoleId
            : "fullstack-developer",
        lastScore,
        lastAnalyzedAt:
          typeof resumeRaw.lastAnalyzedAt === "string"
            ? resumeRaw.lastAnalyzedAt
            : null,
      },
      careerFinder: {
        selectedInterests: sanitizeStringArray(careerRaw.selectedInterests),
        selectedSkills: sanitizeStringArray(careerRaw.selectedSkills),
      },
      skillGap: {
        targetCareerId:
          typeof skillRaw.targetCareerId === "string" && skillRaw.targetCareerId
            ? skillRaw.targetCareerId
            : "fullstack-developer",
        knownSkills: sanitizeStringArray(skillRaw.knownSkills),
        completedSkills: sanitizeStringArray(skillRaw.completedSkills),
      },
      interviews: {
        practicedIds: sanitizeStringArray(interviewRaw.practicedIds),
        confidenceById: sanitizeConfidenceMap(interviewRaw.confidenceById),
        notesById: sanitizeNotesMap(interviewRaw.notesById),
      },
      recentActivity: sanitizeActivityList(parsed.recentActivity),
    };

    return { state, storageAvailable: true };
  } catch {
    return { state: fallback, storageAvailable: false };
  }
}

export function saveWorkspaceState(state: WorkspaceState): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearWorkspaceState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
