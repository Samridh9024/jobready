export type FeatureIconKey =
  | "resume"
  | "compass"
  | "skills"
  | "interview";

export type AccentTone = "blue" | "purple";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  highlights: readonly string[];
  icon: FeatureIconKey;
  accent: AccentTone;
}

export interface RoadmapStep {
  stepNumber: string;
  title: string;
  description: string;
  outcome: string;
}

export interface SampleSkillMetric {
  name: string;
  levelLabel: string;
  percentage: number;
  status: "Strong" | "In Progress" | "Priority Gap";
}

export interface SampleResumeCheck {
  label: string;
  done: boolean;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
];

export const FOOTER_LINKS: readonly NavLinkItem[] = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "About", href: "#about" },
];

export const STUDENT_TRACKS: readonly string[] = [
  "B.Tech",
  "BSc Computer Science",
  "Fresh Graduates",
];

export const FEATURES: readonly FeatureItem[] = [
  {
    id: "ai-resume-analyzer",
    title: "AI Resume Analyzer",
    description:
      "Helps students identify resume improvements across formatting, project descriptions, and role-relevant keywords before applying.",
    highlights: [
      "Structure and readability checks",
      "Action-verb and project impact tips",
      "Role-aligned keyword suggestions",
    ],
    icon: "resume",
    accent: "blue",
  },
  {
    id: "career-path-finder",
    title: "Career Path Finder",
    description:
      "Explores career options based on your interests, academic background, and technical strengths so you can pick a clear direction.",
    highlights: [
      "Compare software, data, cloud, and QA roles",
      "Understand day-to-day responsibilities",
      "Match paths to your degree strengths",
    ],
    icon: "compass",
    accent: "purple",
  },
  {
    id: "skill-gap-analyzer",
    title: "Skill Gap Analyzer",
    description:
      "Identifies skills that need improvement by comparing what you currently know against the expectations of entry-level tech roles.",
    highlights: [
      "Spot missing core and tool skills early",
      "Prioritize topics by placement impact",
      "Track steady progress week by week",
    ],
    icon: "skills",
    accent: "blue",
  },
  {
    id: "interview-preparation",
    title: "Interview Preparation",
    description:
      "Helps students practice technical and HR interviews with structured questions, answer frameworks, and confidence-building guidance.",
    highlights: [
      "Technical fundamentals and coding topics",
      "Behavioral and HR question practice",
      "Clear explanation habits for freshers",
    ],
    icon: "interview",
    accent: "purple",
  },
];

export const HOW_IT_WORKS_STEPS: readonly RoadmapStep[] = [
  {
    stepNumber: "01",
    title: "Create your profile.",
    description:
      "Share your degree stream, current coursework, projects, and the kind of entry-level roles you want to target.",
    outcome: "Organized student baseline",
  },
  {
    stepNumber: "02",
    title: "Discover your skill gaps.",
    description:
      "Review how your resume and technical foundation line up with industry expectations and see which areas need attention first.",
    outcome: "Clear, prioritized feedback",
  },
  {
    stepNumber: "03",
    title: "Build your career roadmap.",
    description:
      "Follow a practical step-by-step plan covering skills to learn, resume refinements, and interview preparation milestones.",
    outcome: "Placement-ready confidence",
  },
];

export const SAMPLE_DASHBOARD_SKILLS: readonly SampleSkillMetric[] = [
  {
    name: "HTML, CSS & TypeScript",
    levelLabel: "Strong foundation",
    percentage: 82,
    status: "Strong",
  },
  {
    name: "SQL & Relational Databases",
    levelLabel: "Needs practice",
    percentage: 58,
    status: "In Progress",
  },
  {
    name: "System Design Basics",
    levelLabel: "Focus area",
    percentage: 36,
    status: "Priority Gap",
  },
];

export const SAMPLE_RESUME_CHECKS: readonly SampleResumeCheck[] = [
  { label: "Clear academic & project summary", done: true },
  { label: "Quantify final-year project outcomes", done: false },
  { label: "Add Git & API integration keywords", done: false },
];
