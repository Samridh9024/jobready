import type {
  EvaluationDimension,
  MockInterviewEvaluation,
  MockInterviewRoleId,
  MockInterviewSession,
  MockInterviewStorageState,
  MockInterviewTurn,
} from "@/types/mock-interview";

export const MOCK_INTERVIEW_STORAGE_KEY = "jobready_mock_interviews_v1";

const MAX_HISTORY_SESSIONS = 15;
const MAX_ANSWER_CHARS = 2_500;

const VALID_ROLES = new Set<MockInterviewRoleId>([
  "fullstack-developer",
  "frontend-developer",
  "backend-developer",
  "data-analyst",
  "qa-engineer",
  "cloud-devops-trainee",
]);

export function createDefaultMockInterviewState(): MockInterviewStorageState {
  return {
    activeSession: null,
    history: [],
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function clampScore(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 1;
  }
  return Math.max(1, Math.min(5, Math.round(value)));
}

function sanitizeShortString(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.slice(0, maxLen) : "";
}

function sanitizeStringArray(
  value: unknown,
  maxItems: number,
  maxItemLen: number
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: string[] = [];
  for (const entry of value) {
    if (typeof entry === "string" && entry.trim().length > 0) {
      items.push(entry.trim().slice(0, maxItemLen));
      if (items.length >= maxItems) {
        break;
      }
    }
  }
  return items;
}

function sanitizeDimension(raw: unknown): EvaluationDimension | null {
  if (!isRecord(raw)) {
    return null;
  }
  const label = sanitizeShortString(raw.label, 40);
  const comment = sanitizeShortString(raw.comment, 500);
  if (!label || !comment) {
    return null;
  }
  return {
    score: clampScore(raw.score),
    label,
    comment,
  };
}

function sanitizeEvaluation(raw: unknown): MockInterviewEvaluation | null {
  if (!isRecord(raw)) {
    return null;
  }

  const source =
    raw.source === "gemini" || raw.source === "local-rubric"
      ? raw.source
      : null;
  const correctness = sanitizeDimension(raw.correctness);
  const clarity = sanitizeDimension(raw.clarity);
  const completeness = sanitizeDimension(raw.completeness);

  if (!source || !correctness || !clarity || !completeness) {
    return null;
  }

  const sourceLabel =
    source === "local-rubric"
      ? "Local Rubric Check — Not AI"
      : sanitizeShortString(raw.sourceLabel, 80) ||
        "AI Evaluation (Gemini Free Tier)";

  return {
    source,
    sourceLabel,
    ...(typeof raw.modelUsed === "string"
      ? { modelUsed: raw.modelUsed.slice(0, 60) }
      : {}),
    ...(typeof raw.fallbackUsed === "boolean"
      ? { fallbackUsed: raw.fallbackUsed }
      : {}),
    ...(typeof raw.fallbackReason === "string"
      ? { fallbackReason: raw.fallbackReason.slice(0, 200) }
      : {}),
    correctness,
    clarity,
    completeness,
    overallScore:
      typeof raw.overallScore === "number" && Number.isFinite(raw.overallScore)
        ? Math.max(1, Math.min(5, Number(raw.overallScore.toFixed(1))))
        : Number(
            (
              (correctness.score + clarity.score + completeness.score) /
              3
            ).toFixed(1)
          ),
    strengths: sanitizeStringArray(raw.strengths, 5, 250),
    missingConcepts: sanitizeStringArray(raw.missingConcepts, 6, 250),
    improvementTip: sanitizeShortString(raw.improvementTip, 600),
    followUpQuestion:
      typeof raw.followUpQuestion === "string" &&
      raw.followUpQuestion.trim().length > 0
        ? raw.followUpQuestion.trim().slice(0, 400)
        : null,
  };
}

function sanitizeTurn(raw: unknown): MockInterviewTurn | null {
  if (!isRecord(raw)) {
    return null;
  }

  const questionId = sanitizeShortString(raw.questionId, 40);
  const questionText = sanitizeShortString(raw.questionText, 600);
  const category =
    raw.category === "Role Technical" || raw.category === "HR & Behavioral"
      ? raw.category
      : null;
  const difficulty =
    raw.difficulty === "Beginner" || raw.difficulty === "Intermediate"
      ? raw.difficulty
      : null;
  const answerText = sanitizeShortString(raw.answerText, MAX_ANSWER_CHARS);
  const submittedAt = sanitizeShortString(raw.submittedAt, 40);
  const evaluation = sanitizeEvaluation(raw.evaluation);

  if (
    !questionId ||
    !questionText ||
    !category ||
    !difficulty ||
    !answerText ||
    !submittedAt ||
    !evaluation
  ) {
    return null;
  }

  return {
    questionId,
    questionText,
    category,
    difficulty,
    answerText,
    submittedAt,
    evaluation,
  };
}

function sanitizeSession(raw: unknown): MockInterviewSession | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = sanitizeShortString(raw.id, 80);
  const roleId =
    typeof raw.roleId === "string" &&
    VALID_ROLES.has(raw.roleId as MockInterviewRoleId)
      ? (raw.roleId as MockInterviewRoleId)
      : null;
  const roleTitle = sanitizeShortString(raw.roleTitle, 80);
  const status =
    raw.status === "in-progress" || raw.status === "completed"
      ? raw.status
      : null;
  const startedAt = sanitizeShortString(raw.startedAt, 40);

  if (!id || !roleId || !roleTitle || !status || !startedAt) {
    return null;
  }

  const questionIds = sanitizeStringArray(raw.questionIds, 10, 40);
  if (questionIds.length === 0) {
    return null;
  }

  const turns: MockInterviewTurn[] = [];
  if (Array.isArray(raw.turns)) {
    for (const item of raw.turns) {
      const turn = sanitizeTurn(item);
      if (turn) {
        turns.push(turn);
      }
      if (turns.length >= 10) {
        break;
      }
    }
  }

  const currentIndex =
    typeof raw.currentIndex === "number" && Number.isFinite(raw.currentIndex)
      ? Math.max(0, Math.min(questionIds.length, Math.round(raw.currentIndex)))
      : turns.length;

  return {
    id,
    roleId,
    roleTitle,
    questionCount: questionIds.length,
    status,
    questionIds,
    currentIndex,
    turns,
    startedAt,
    completedAt:
      typeof raw.completedAt === "string"
        ? raw.completedAt.slice(0, 40)
        : null,
  };
}

/**
 * Safely loads and validates persisted mock interview state from localStorage.
 */
export function loadMockInterviewState(): {
  state: MockInterviewStorageState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultMockInterviewState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(MOCK_INTERVIEW_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    const activeSession = sanitizeSession(parsed.activeSession);
    const history: MockInterviewSession[] = [];
    if (Array.isArray(parsed.history)) {
      for (const item of parsed.history) {
        const session = sanitizeSession(item);
        if (session) {
          history.push(session);
        }
        if (history.length >= MAX_HISTORY_SESSIONS) {
          break;
        }
      }
    }

    return {
      state: {
        activeSession,
        history,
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
 * Persists mock interview sessions strictly under jobready_mock_interviews_v1.
 */
export function saveMockInterviewState(
  state: MockInterviewStorageState
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const bounded: MockInterviewStorageState = {
      activeSession: state.activeSession,
      history: state.history.slice(0, MAX_HISTORY_SESSIONS),
      updatedAt: state.updatedAt,
    };
    window.localStorage.setItem(
      MOCK_INTERVIEW_STORAGE_KEY,
      JSON.stringify(bounded)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved mock interview sessions from localStorage.
 */
export function clearMockInterviewState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(MOCK_INTERVIEW_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
