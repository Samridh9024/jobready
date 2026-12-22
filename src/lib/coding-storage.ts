import type {
  CodingPracticeState,
  PersistedCodingStatus,
} from "@/types/coding";

export const CODING_STORAGE_KEY = "jobready_coding_practice_v1";

const MAX_NOTE_CHARS = 1_000;
const MAX_ENTRIES = 100;

export function createDefaultCodingPracticeState(): CodingPracticeState {
  return {
    statusById: {},
    notesById: {},
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeStatusMap(
  value: unknown
): Record<string, PersistedCodingStatus> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, PersistedCodingStatus> = {};
  let count = 0;

  for (const [key, val] of Object.entries(value)) {
    if (!key || key.length > 40) {
      continue;
    }
    if (val === "solved" || val === "needs-review") {
      result[key] = val;
      count += 1;
      if (count >= MAX_ENTRIES) {
        break;
      }
    }
  }

  return result;
}

function sanitizeNotesMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, string> = {};
  let count = 0;

  for (const [key, val] of Object.entries(value)) {
    if (!key || key.length > 40 || typeof val !== "string") {
      continue;
    }
    const bounded = val.slice(0, MAX_NOTE_CHARS);
    if (bounded.length > 0) {
      result[key] = bounded;
      count += 1;
      if (count >= MAX_ENTRIES) {
        break;
      }
    }
  }

  return result;
}

/**
 * Safely loads and validates persisted DSA tracker progress from localStorage.
 */
export function loadCodingPracticeState(): {
  state: CodingPracticeState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultCodingPracticeState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(CODING_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    return {
      state: {
        statusById: sanitizeStatusMap(parsed.statusById),
        notesById: sanitizeNotesMap(parsed.notesById),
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
 * Persists DSA tracker statuses and notes separately from workspace and Copilot data.
 */
export function saveCodingPracticeState(state: CodingPracticeState): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(CODING_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved DSA practice statuses and notes from localStorage.
 */
export function clearCodingPracticeState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(CODING_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
