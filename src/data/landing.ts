export type FeatureIconKey =
  | "copilot"
  | "resume"
  | "compass"
  | "skills"
  | "coding"
  | "mockInterview"
  | "portfolio"
  | "github"
  | "readiness"
  | "applications"
  | "eligibility"
  | "scamDetector"
  | "learning"
  | "interview";

export type AccentTone = "blue" | "purple";

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface FeatureItem {
  id: string;
  title: string;
  modeLabel: string;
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
    id: "ai-copilot",
    title: "AI Copilot",
    modeLabel: "AI-Powered · Gemini Free Tier",
    description:
      "Conversational career assistant using the Gemini Free Tier for multi-turn guidance on career direction, projects, skill plans, and interview prep.",
    highlights: [
      "Optional workspace context toggle (OFF by default)",
      "Suggested prompts and copyable replies",
      "Transparent free-tier quota & privacy notice",
    ],
    icon: "copilot",
    accent: "purple",
  },
  {
    id: "rule-based-resume-analyzer",
    title: "Rule-Based Resume Analyzer",
    modeLabel: "Rule-Based · No AI",
    description:
      "Checks resume sections, role-relevant keywords, action verbs, and completeness using transparent, deterministic rule-based logic.",
    highlights: [
      "Core section and completeness checks",
      "Action-verb and quantified metric cues",
      "Target-role keyword feedback (0–100 breakdown)",
    ],
    icon: "resume",
    accent: "blue",
  },
  {
    id: "career-and-skill-gap-tools",
    title: "Career Paths & Skill Gap Analyzer",
    modeLabel: "Sample Data · Local Tool",
    description:
      "Matches your interests and current skills against sample early-career tech roles and tracks missing skills locally week by week.",
    highlights: [
      "Compare 6 sample entry-level tech tracks",
      "Prioritize High, Medium, and Foundational gaps",
      "Interactive role readiness progress bar",
    ],
    icon: "skills",
    accent: "purple",
  },
  {
    id: "coding-practice",
    title: "Coding Practice (DSA Tracker)",
    modeLabel: "Local Tracker · Study Guide",
    description:
      "Tracks 35 beginner-friendly placement DSA problems across 7 core topics with problem statements, step-by-step hints, and personal notes.",
    highlights: [
      "Solved, Needs Review, and Not Started states",
      "Target time and space complexity guides",
      "Topic, difficulty, and search filters",
    ],
    icon: "coding",
    accent: "blue",
  },
  {
    id: "mock-interviews-and-prep",
    title: "Mock Interviews & Question Prep",
    modeLabel: "AI + Offline Rubric",
    description:
      "Pairs a practice question bank with 3- or 5-question role sessions evaluated by Gemini Free Tier or an explicit offline Local Rubric Check.",
    highlights: [
      "Correctness, clarity, and completeness feedback",
      "Distinguishes Gemini AI from offline rubric checks",
      "Review past session answers and follow-up prompts",
    ],
    icon: "mockInterview",
    accent: "purple",
  },
  {
    id: "portfolio-builder",
    title: "Portfolio Builder",
    modeLabel: "Local Builder · File Export",
    description:
      "Builds an editable developer portfolio in your browser with live responsive preview and downloadable local exports.",
    highlights: [
      "Optional one-click import from workspace profile",
      "Export standalone HTML, Markdown, JSON, or PDF",
      "Escaped HTML & HTTP/HTTPS-only link checks",
    ],
    icon: "portfolio",
    accent: "blue",
  },
  {
    id: "github-analyzer",
    title: "GitHub Analyzer",
    modeLabel: "Public GitHub API",
    description:
      "Inspects public owned GitHub repositories, primary languages returned by GitHub, and actionable profile metadata tips without tokens.",
    highlights: [
      "Analyzes up to 30 recent public owned repos",
      "Respects rate-limit headers with local caching",
      "Non-destructive import into Portfolio Builder",
    ],
    icon: "github",
    accent: "purple",
  },
  {
    id: "placement-readiness-tracker",
    title: "Placement Readiness Tracker",
    modeLabel: "Deterministic · 6 Pillars",
    description:
      "Summarizes your saved workspace preparation across profile, resume, DSA, interviews, portfolio, and public GitHub presence out of 100 points.",
    highlights: [
      "Transparent pillar formulas & status badges",
      "Prioritized Next Best Actions from gaps",
      "Clearly framed as prep progress, not job odds",
    ],
    icon: "readiness",
    accent: "blue",
  },
  {
    id: "application-tracker",
    title: "Application Tracker",
    modeLabel: "Local Workspace Tool",
    description:
      "Organizes internship and job applications across 6 hiring stages with interview notes and local-calendar deadline reminders.",
    highlights: [
      "Status counts across Saved through Offer/Rejected",
      "Highlights overdue and 7-day upcoming deadlines",
      "Search, filter, sort, and inline status updates",
    ],
    icon: "applications",
    accent: "purple",
  },
  {
    id: "job-eligibility-checker",
    title: "Job Eligibility Checker",
    modeLabel: "Rule-Based · No AI",
    description:
      "Compares your degree, CGPA, percentage, graduation year, skills, and experience against stated posting requirements using transparent rules.",
    highlights: [
      "Separates unmet criteria from missing info",
      "Exact case-insensitive skill match breakdown",
      "Practical next steps without fake equivalencies",
    ],
    icon: "eligibility",
    accent: "blue",
  },
  {
    id: "job-scam-detector",
    title: "Job Scam Detector",
    modeLabel: "Rule-Based · Local Scrubbing",
    description:
      "Scans suspicious job or internship messages locally for upfront fee asks, OTP/password requests, unrealistic guarantees, and deceptive links.",
    highlights: [
      "6 warning categories & verification checklist",
      "Scrubs sensitive OTP/PIN/password patterns locally",
      "Honest limitations (Low Risk is not verified safe)",
    ],
    icon: "scamDetector",
    accent: "purple",
  },
  {
    id: "learning-roadmap-hub",
    title: "Learning Roadmap & Resource Hub",
    modeLabel: "100% Free Resources",
    description:
      "Guides learning across 6 developer roadmaps with Beginner, Intermediate, and Advanced checklists plus 39 curated free official study links.",
    highlights: [
      "Ordered skill checklists & stage project ideas",
      "Searchable docs, free courses, and practice sites",
      "Bookmark favorite resources locally",
    ],
    icon: "learning",
    accent: "blue",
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
