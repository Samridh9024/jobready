export const COPILOT_STORAGE_KEY = "jobready_copilot_history_v1";

const MAX_STORED_MESSAGES = 40;
const MAX_STORED_CONTENT_CHARS = 12_000;

export type CopilotRole = "user" | "assistant";

export interface CopilotMessage {
  id: string;
  role: CopilotRole;
  content: string;
  createdAt: string;
  modelUsed?: string;
  fallbackUsed?: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely loads and validates Copilot conversation history from localStorage.
 */
export function loadCopilotHistory(): {
  messages: CopilotMessage[];
  storageAvailable: boolean;
} {
  if (typeof window === "undefined") {
    return { messages: [], storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(COPILOT_STORAGE_KEY);
    if (!raw) {
      return { messages: [], storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { messages: [], storageAvailable: true };
    }

    const messages: CopilotMessage[] = [];
    for (const item of parsed) {
      if (!isRecord(item)) {
        continue;
      }
      const id = typeof item.id === "string" ? item.id.slice(0, 80) : "";
      const role =
        item.role === "user" || item.role === "assistant" ? item.role : null;
      const content =
        typeof item.content === "string"
          ? item.content.slice(0, MAX_STORED_CONTENT_CHARS)
          : "";
      const createdAt =
        typeof item.createdAt === "string" ? item.createdAt.slice(0, 40) : "";

      if (!id || !role || content.trim().length === 0 || !createdAt) {
        continue;
      }

      const message: CopilotMessage = {
        id,
        role,
        content,
        createdAt,
        ...(typeof item.modelUsed === "string"
          ? { modelUsed: item.modelUsed.slice(0, 60) }
          : {}),
        ...(typeof item.fallbackUsed === "boolean"
          ? { fallbackUsed: item.fallbackUsed }
          : {}),
      };

      messages.push(message);
    }

    return {
      messages: messages.slice(-MAX_STORED_MESSAGES),
      storageAvailable: true,
    };
  } catch {
    return { messages: [], storageAvailable: false };
  }
}

/**
 * Persists Copilot conversation history separately from workspace progress data.
 */
export function saveCopilotHistory(messages: CopilotMessage[]): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    const trimmed = messages.slice(-MAX_STORED_MESSAGES);
    window.localStorage.setItem(COPILOT_STORAGE_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears saved Copilot conversation history from localStorage.
 */
export function clearCopilotHistory(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.removeItem(COPILOT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
