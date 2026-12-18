import { SAMPLE_CAREER_PATHS } from "@/data/career-data";
import type {
  ResumeAnalysisResult,
  ResumeScoreCriterion,
} from "@/types/workspace";

const SECTION_CHECKS: readonly { label: string; patterns: readonly string[] }[] = [
  { label: "Summary / Objective", patterns: ["summary", "objective", "profile"] },
  { label: "Education", patterns: ["education", "b.tech", "bsc", "university", "college", "degree"] },
  { label: "Skills", patterns: ["skills", "technologies", "tech stack", "tools"] },
  { label: "Projects", patterns: ["projects", "project"] },
  {
    label: "Experience / Internships",
    patterns: ["experience", "internship", "intern", "work history"],
  },
  {
    label: "Links / Contact (GitHub, Portfolio, LinkedIn)",
    patterns: ["github", "linkedin", "portfolio", "http", "email", "@"],
  },
];

const GENERAL_SKILLS: readonly string[] = [
  "html",
  "css",
  "tailwind",
  "javascript",
  "typescript",
  "react",
  "next.js",
  "node.js",
  "python",
  "java",
  "c++",
  "sql",
  "git",
  "github",
  "rest",
  "api",
  "docker",
  "linux",
  "testing",
  "excel",
];

const ACTION_VERBS: readonly string[] = [
  "built",
  "developed",
  "designed",
  "implemented",
  "created",
  "improved",
  "optimized",
  "collaborated",
  "automated",
  "tested",
  "deployed",
  "analyzed",
  "reduced",
  "led",
  "integrated",
];

function containsKeyword(normalizedText: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(normalizedText);
}

/**
 * Performs deterministic, rule-based resume feedback with an explicit point breakdown.
 */
export function analyzeResumeText(
  rawText: string,
  targetRoleId: string
): ResumeAnalysisResult {
  const trimmed = rawText.trim();
  const normalized = trimmed.toLowerCase();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const detectedSections: string[] = [];
  const missingSections: string[] = [];

  for (const section of SECTION_CHECKS) {
    const matched = section.patterns.some((p) => normalized.includes(p));
    if (matched) {
      detectedSections.push(section.label);
    } else {
      missingSections.push(section.label);
    }
  }

  const sectionEarned = Math.round(
    (detectedSections.length / SECTION_CHECKS.length) * 30
  );

  const detectedSkills = GENERAL_SKILLS.filter((skill) =>
    containsKeyword(normalized, skill)
  );

  const targetCareer =
    SAMPLE_CAREER_PATHS.find((c) => c.id === targetRoleId) ??
    SAMPLE_CAREER_PATHS[0];

  const matchedRoleKeywords = targetCareer.resumeKeywords.filter((kw) =>
    containsKeyword(normalized, kw)
  );
  const missingRoleKeywords = targetCareer.resumeKeywords.filter(
    (kw) => !containsKeyword(normalized, kw)
  );

  const generalSkillPoints = Math.min(12, detectedSkills.length * 2);
  const roleKeywordPoints = Math.min(
    13,
    Math.round(
      (matchedRoleKeywords.length / targetCareer.resumeKeywords.length) * 13
    )
  );
  const skillsEarned = generalSkillPoints + roleKeywordPoints;

  const detectedActionVerbs = ACTION_VERBS.filter((verb) =>
    containsKeyword(normalized, verb)
  );
  const actionVerbEarned = Math.min(20, detectedActionVerbs.length * 4);

  const hasQuantifiedMetrics =
    /\b\d+(\.\d+)?\s*(%|ms|s|x|users|students|records|projects|days|weeks|hours|members)\b/i.test(
      trimmed
    ) || /\b\d+\s*\+/i.test(trimmed);
  const impactEarned = hasQuantifiedMetrics ? 15 : 4;

  let lengthEarned = 0;
  let lengthDetail = "Add more detail so reviewers can evaluate your projects.";
  if (wordCount >= 180 && wordCount <= 650) {
    lengthEarned = 10;
    lengthDetail = `Good length (${wordCount} words — fits a clear 1-page student resume).`;
  } else if (wordCount >= 100 && wordCount < 180) {
    lengthEarned = 6;
    lengthDetail = `Slightly brief (${wordCount} words). Aim for ~180–500 words with project bullet details.`;
  } else if (wordCount > 650) {
    lengthEarned = 6;
    lengthDetail = `Quite long (${wordCount} words). Consider tightening bullets to keep it scannable.`;
  } else {
    lengthEarned = 2;
    lengthDetail = `Very short (${wordCount} words). Add education, technical skills, and 2–3 project bullets.`;
  }

  const criteria: ResumeScoreCriterion[] = [
    {
      id: "sections",
      label: "Core Resume Sections",
      earned: sectionEarned,
      max: 30,
      detail: `Detected ${detectedSections.length} of ${SECTION_CHECKS.length} standard sections.`,
    },
    {
      id: "skills",
      label: `Skills & ${targetCareer.title} Keywords`,
      earned: skillsEarned,
      max: 25,
      detail: `Found ${detectedSkills.length} general tech skills and ${matchedRoleKeywords.length}/${targetCareer.resumeKeywords.length} target-role keywords.`,
    },
    {
      id: "verbs",
      label: "Action Verbs & Project Phrasing",
      earned: actionVerbEarned,
      max: 20,
      detail: `Detected ${detectedActionVerbs.length} action verbs (5+ earns full points).`,
    },
    {
      id: "impact",
      label: "Quantified Outcomes",
      earned: impactEarned,
      max: 15,
      detail: hasQuantifiedMetrics
        ? "Found measurable metrics (numbers/percentages/timings) in your bullets."
        : "No measurable outcomes detected yet (e.g., 'reduced load time by 30%' or 'used by 20 students').",
    },
    {
      id: "length",
      label: "Length & Scannability",
      earned: lengthEarned,
      max: 10,
      detail: lengthDetail,
    },
  ];

  const score = criteria.reduce((sum, item) => sum + item.earned, 0);

  const improvements: string[] = [];
  if (missingSections.length > 0) {
    improvements.push(
      `Consider adding missing section cues: ${missingSections.join(", ")}.`
    );
  }
  if (missingRoleKeywords.length > 0) {
    improvements.push(
      `If you genuinely know them, include ${targetCareer.title} terms such as: ${missingRoleKeywords
        .slice(0, 5)
        .join(", ")}.`
    );
  }
  if (detectedActionVerbs.length < 4) {
    improvements.push(
      "Start project bullets with strong action verbs like Built, Designed, Implemented, Tested, or Optimized."
    );
  }
  if (!hasQuantifiedMetrics) {
    improvements.push(
      "Add concrete numbers to at least 1–2 project bullets (team size, records processed, or percentage improvement)."
    );
  }
  if (wordCount < 180) {
    improvements.push(
      "Expand each academic or personal project with 2–3 clear bullets explaining what you built and how."
    );
  }

  return {
    score,
    wordCount,
    detectedSections,
    missingSections,
    detectedSkills,
    missingRoleKeywords,
    detectedActionVerbs,
    hasQuantifiedMetrics,
    criteria,
    improvements,
  };
}
