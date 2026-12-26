import { LEARNING_RESOURCES, LEARNING_ROADMAPS } from "@/data/learning-data";
import type {
  LearningRoadmap,
  LearningRoadmapId,
  LearningStorageState,
} from "@/types/learning";

export const LEARNING_STORAGE_KEY = "jobready_learning_v1";

const VALID_ROADMAP_IDS = new Set<LearningRoadmapId>(
  LEARNING_ROADMAPS.map((r) => r.id)
);

const SKILL_IDS_BY_ROADMAP = new Map<LearningRoadmapId, Set<string>>(
  LEARNING_ROADMAPS.map((roadmap) => [
    roadmap.id,
    new Set(
      roadmap.stages.flatMap((stage) => stage.skills.map((skill) => skill.id))
    ),
  ])
);

const VALID_RESOURCE_IDS = new Set<string>(
  LEARNING_RESOURCES.map((res) => res.id)
);

export const TOTAL_ROADMAP_SKILLS_COUNT = LEARNING_ROADMAPS.reduce(
  (sum, roadmap) =>
    sum +
    roadmap.stages.reduce((stageSum, stage) => stageSum + stage.skills.length, 0),
  0
);

export function createDefaultLearningState(
  initialRoadmapId: LearningRoadmapId = "fullstack-developer"
): LearningStorageState {
  return {
    selectedRoadmapId: initialRoadmapId,
    completedSkillIdsByRoadmap: {},
    savedResourceIds: [],
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Maps an existing Workspace target career ID onto a matching Learning Roadmap ID
 * when a direct match exists, without modifying workspace data.
 */
export function mapWorkspaceCareerToRoadmap(
  targetCareerId: string
): LearningRoadmapId | null {
  switch (targetCareerId) {
    case "frontend-developer":
      return "frontend-developer";
    case "backend-developer":
      return "backend-developer";
    case "fullstack-developer":
      return "fullstack-developer";
    case "data-analyst":
      return "data-analyst";
    default:
      return null;
  }
}

export function getRoadmapSkillsFlat(roadmap: LearningRoadmap) {
  return roadmap.stages.flatMap((stage) =>
    stage.skills.map((skill) => ({
      ...skill,
      stageLevel: stage.level,
      stageTitle: stage.title,
    }))
  );
}

function sanitizeCompletedByRoadmap(
  raw: unknown
): Partial<Record<LearningRoadmapId, string[]>> {
  if (!isRecord(raw)) {
    return {};
  }

  const clean: Partial<Record<LearningRoadmapId, string[]>> = {};

  for (const [roadmapKey, value] of Object.entries(raw)) {
    if (!VALID_ROADMAP_IDS.has(roadmapKey as LearningRoadmapId)) {
      continue;
    }
    if (!Array.isArray(value)) {
      continue;
    }
    const roadmapId = roadmapKey as LearningRoadmapId;
    const validSkillSet = SKILL_IDS_BY_ROADMAP.get(roadmapId);
    if (!validSkillSet) {
      continue;
    }

    const deduped = Array.from(
      new Set(
        value.filter(
          (id): id is string =>
            typeof id === "string" && validSkillSet.has(id)
        )
      )
    );

    if (deduped.length > 0) {
      clean[roadmapId] = deduped;
    }
  }

  return clean;
}

function sanitizeSavedResourceIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return Array.from(
    new Set(
      raw.filter(
        (id): id is string =>
          typeof id === "string" && VALID_RESOURCE_IDS.has(id)
      )
    )
  ).slice(0, LEARNING_RESOURCES.length);
}

/**
 * Safely loads and validates persisted learning roadmap progress from localStorage.
 */
export function loadLearningState(): {
  state: LearningStorageState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultLearningState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(LEARNING_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    const selectedRoadmapId: LearningRoadmapId = VALID_ROADMAP_IDS.has(
      parsed.selectedRoadmapId as LearningRoadmapId
    )
      ? (parsed.selectedRoadmapId as LearningRoadmapId)
      : "fullstack-developer";

    return {
      state: {
        selectedRoadmapId,
        completedSkillIdsByRoadmap: sanitizeCompletedByRoadmap(
          parsed.completedSkillIdsByRoadmap
        ),
        savedResourceIds: sanitizeSavedResourceIds(parsed.savedResourceIds),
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
 * Persists learning progress separately under jobready_learning_v1.
 */
export function saveLearningState(state: LearningStorageState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const sanitized: LearningStorageState = {
      selectedRoadmapId: VALID_ROADMAP_IDS.has(state.selectedRoadmapId)
        ? state.selectedRoadmapId
        : "fullstack-developer",
      completedSkillIdsByRoadmap: sanitizeCompletedByRoadmap(
        state.completedSkillIdsByRoadmap
      ),
      savedResourceIds: sanitizeSavedResourceIds(state.savedResourceIds),
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      LEARNING_STORAGE_KEY,
      JSON.stringify(sanitized)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved learning roadmap progress and resource bookmarks from localStorage.
 */
export function clearLearningState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(LEARNING_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
