export type DegreeTrack = "" | "B.Tech" | "BSc Computer Science" | "Fresh Graduate";

export type AcademicStage =
  | ""
  | "1st Year"
  | "2nd Year"
  | "3rd Year"
  | "Final Year"
  | "Graduated";

export type SkillPriority = "High" | "Medium" | "Foundational";

export type InterviewCategory =
  | "Web & Frontend"
  | "Programming & DSA"
  | "Databases & SQL"
  | "Projects & System Basics"
  | "HR & Behavioral";

export type InterviewDifficulty = "Beginner" | "Intermediate";

export type QuestionConfidence = "needs-review" | "confident";

export type ActivityTool =
  | "profile"
  | "resume"
  | "career-paths"
  | "skill-gaps"
  | "interviews";

export interface StudentProfile {
  displayName: string;
  degreeTrack: DegreeTrack;
  academicStage: AcademicStage;
  targetCareerId: string;
  weeklyHours: number;
}

export interface ResumeState {
  resumeText: string;
  targetRoleId: string;
  lastScore: number | null;
  lastAnalyzedAt: string | null;
}

export interface CareerFinderState {
  selectedInterests: string[];
  selectedSkills: string[];
}

export interface SkillGapState {
  targetCareerId: string;
  knownSkills: string[];
  completedSkills: string[];
}

export interface InterviewState {
  practicedIds: string[];
  confidenceById: Record<string, QuestionConfidence>;
  notesById: Record<string, string>;
}

export interface ActivityEntry {
  id: string;
  tool: ActivityTool;
  summary: string;
  timestamp: string;
}

export interface WorkspaceState {
  profile: StudentProfile;
  resume: ResumeState;
  careerFinder: CareerFinderState;
  skillGap: SkillGapState;
  interviews: InterviewState;
  recentActivity: ActivityEntry[];
}

export interface SampleSkillDefinition {
  name: string;
  priority: SkillPriority;
  studyTip: string;
}

export interface SampleCareerPath {
  id: string;
  title: string;
  summary: string;
  recommendedFor: readonly string[];
  interestTags: readonly string[];
  coreSkills: readonly SampleSkillDefinition[];
  resumeKeywords: readonly string[];
  starterProjectIdea: string;
}

export interface InterviewQuestionItem {
  id: string;
  category: InterviewCategory;
  difficulty: InterviewDifficulty;
  question: string;
  whyAsked: string;
  suggestedPoints: readonly string[];
  sampleOutline: string;
}

export interface ResumeScoreCriterion {
  id: string;
  label: string;
  earned: number;
  max: number;
  detail: string;
}

export interface ResumeAnalysisResult {
  score: number;
  wordCount: number;
  detectedSections: string[];
  missingSections: string[];
  detectedSkills: string[];
  missingRoleKeywords: string[];
  detectedActionVerbs: string[];
  hasQuantifiedMetrics: boolean;
  criteria: ResumeScoreCriterion[];
  improvements: string[];
}
