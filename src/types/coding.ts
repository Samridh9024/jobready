export type CodingTopic =
  | "Arrays & Strings"
  | "Hashing & Frequency Maps"
  | "Two Pointers & Sliding Window"
  | "Stack & Queue"
  | "Searching & Sorting"
  | "Recursion & Linked Lists"
  | "Trees Basics";

export type CodingDifficulty = "Easy" | "Medium";

export type CodingProblemStatus = "not-started" | "needs-review" | "solved";

export type PersistedCodingStatus = Exclude<CodingProblemStatus, "not-started">;

export interface CodingProblemItem {
  id: string;
  title: string;
  topic: CodingTopic;
  difficulty: CodingDifficulty;
  pattern: string;
  statement: string;
  exampleInput: string;
  exampleOutput: string;
  exampleExplanation?: string;
  hintSteps: readonly string[];
  timeComplexity: string;
  spaceComplexity: string;
  keyTakeaway: string;
}

export interface CodingPracticeState {
  statusById: Record<string, PersistedCodingStatus>;
  notesById: Record<string, string>;
  updatedAt: string | null;
}
