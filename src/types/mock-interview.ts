export type MockInterviewRoleId =
  | "fullstack-developer"
  | "frontend-developer"
  | "backend-developer"
  | "data-analyst"
  | "qa-engineer"
  | "cloud-devops-trainee";

export type MockQuestionCategory = "Role Technical" | "HR & Behavioral";

export type MockQuestionDifficulty = "Beginner" | "Intermediate";

export interface MockInterviewQuestion {
  id: string;
  roleId: MockInterviewRoleId | "hr-behavioral";
  roleLabel: string;
  category: MockQuestionCategory;
  difficulty: MockQuestionDifficulty;
  question: string;
  whyAsked: string;
  expectedConcepts: readonly string[];
  rubricKeywords: readonly string[];
  idealOutline: string;
  defaultFollowUp: string;
}

export type EvaluationSource = "gemini" | "local-rubric";

export interface EvaluationDimension {
  score: number;
  label: string;
  comment: string;
}

export interface MockInterviewEvaluation {
  source: EvaluationSource;
  sourceLabel: string;
  modelUsed?: string;
  fallbackUsed?: boolean;
  fallbackReason?: string;
  correctness: EvaluationDimension;
  clarity: EvaluationDimension;
  completeness: EvaluationDimension;
  overallScore: number;
  strengths: string[];
  missingConcepts: string[];
  improvementTip: string;
  followUpQuestion: string | null;
}

export interface MockInterviewTurn {
  questionId: string;
  questionText: string;
  category: MockQuestionCategory;
  difficulty: MockQuestionDifficulty;
  answerText: string;
  submittedAt: string;
  evaluation: MockInterviewEvaluation;
}

export interface MockInterviewSession {
  id: string;
  roleId: MockInterviewRoleId;
  roleTitle: string;
  questionCount: number;
  status: "in-progress" | "completed";
  questionIds: string[];
  currentIndex: number;
  turns: MockInterviewTurn[];
  startedAt: string;
  completedAt: string | null;
}

export interface MockInterviewStorageState {
  activeSession: MockInterviewSession | null;
  history: MockInterviewSession[];
  updatedAt: string | null;
}
