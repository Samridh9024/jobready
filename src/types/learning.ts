export type LearningRoadmapId =
  | "frontend-developer"
  | "backend-developer"
  | "fullstack-developer"
  | "python-developer"
  | "data-analyst"
  | "java-developer";

export type LearningStageLevel = "beginner" | "intermediate" | "advanced";

export type ResourceDifficulty = "beginner" | "intermediate" | "advanced";

export type ResourceType = "documentation" | "course" | "practice";

export interface LearningSkillItem {
  id: string;
  title: string;
  summary: string;
  prerequisitesNote?: string;
}

export interface LearningStage {
  level: LearningStageLevel;
  title: string;
  goal: string;
  skills: readonly LearningSkillItem[];
  projectSuggestion: {
    title: string;
    description: string;
  };
}

export interface LearningRoadmap {
  id: LearningRoadmapId;
  title: string;
  shortLabel: string;
  introduction: string;
  targetAudience: string;
  stages: readonly LearningStage[];
}

export interface LearningResourceItem {
  id: string;
  title: string;
  description: string;
  provider: string;
  url: string;
  resourceType: ResourceType;
  difficulty: ResourceDifficulty;
  skillTags: readonly string[];
  roadmapIds: readonly LearningRoadmapId[];
}

export interface LearningStorageState {
  selectedRoadmapId: LearningRoadmapId;
  completedSkillIdsByRoadmap: Partial<Record<LearningRoadmapId, string[]>>;
  savedResourceIds: string[];
  updatedAt: string | null;
}
