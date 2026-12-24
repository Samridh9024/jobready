import {
  PRACTICE_INTERVIEW_QUESTIONS,
  SAMPLE_CAREER_PATHS,
} from "@/data/career-data";
import { CODING_PROBLEMS, CODING_TOPICS } from "@/data/coding-data";
import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type { CodingPracticeState } from "@/types/coding";
import type { GitHubAnalyzerStorageState } from "@/types/github";
import type { MockInterviewStorageState } from "@/types/mock-interview";
import type { PortfolioData } from "@/types/portfolio";
import type {
  PillarStatus,
  PlacementReadinessReport,
  ReadinessActionItem,
  ReadinessBand,
  ReadinessPillar,
} from "@/types/readiness";
import type { WorkspaceState } from "@/types/workspace";

export const READINESS_DISCLAIMER =
  "This score measures JobReady workspace preparation completeness and self-tracked practice. It is not a hiring probability, ATS pass guarantee, or prediction of job placement.";

export interface PlacementReadinessInputs {
  workspaceState: WorkspaceState | null | undefined;
  codingState: CodingPracticeState | null | undefined;
  mockInterviewState: MockInterviewStorageState | null | undefined;
  portfolioState: PortfolioData | null | undefined;
  githubState: GitHubAnalyzerStorageState | null | undefined;
}

function clampNumber(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return min;
  }
  return Math.max(min, Math.min(max, value));
}

function roundPillarScore(raw: number, max: number): number {
  if (!Number.isFinite(raw)) {
    return 0;
  }
  return Math.max(0, Math.min(max, Math.round(raw)));
}

function roundOneDecimal(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.round(value * 10) / 10;
}

function safeString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function safeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getReadinessBand(score: number): ReadinessBand {
  if (score <= 24) {
    return "Early Stage";
  }
  if (score <= 49) {
    return "Building Foundation";
  }
  if (score <= 74) {
    return "Developing Readiness";
  }
  return "Strong Preparation";
}

function evaluateProfileAndSkillsPillar(
  workspaceState: WorkspaceState | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const profile = isRecord(workspaceState?.profile)
    ? workspaceState.profile
    : null;
  const skillGap = isRecord(workspaceState?.skillGap)
    ? workspaceState.skillGap
    : null;

  const displayName = safeString(profile?.displayName).trim();
  const degreeTrack = safeString(profile?.degreeTrack).trim();
  const academicStage = safeString(profile?.academicStage).trim();
  const profileCareerId = safeString(profile?.targetCareerId).trim();
  const weeklyHours =
    typeof profile?.weeklyHours === "number" &&
    Number.isFinite(profile.weeklyHours)
      ? profile.weeklyHours
      : 0;

  const profileChecks = [
    displayName.length > 0,
    degreeTrack.length > 0,
    academicStage.length > 0,
    profileCareerId.length > 0,
    weeklyHours > 0,
  ];
  const completedProfileCount = profileChecks.filter(Boolean).length;
  const profileRaw = 5 * (completedProfileCount / 5);

  const selectedCareerId =
    profileCareerId || safeString(skillGap?.targetCareerId).trim();
  const activeCareer = selectedCareerId
    ? SAMPLE_CAREER_PATHS.find((c) => c.id === selectedCareerId)
    : undefined;

  const readySkillSet = new Set([
    ...safeStringArray(skillGap?.knownSkills),
    ...safeStringArray(skillGap?.completedSkills),
  ]);

  let matchedRoleSkills = 0;
  let totalRoleSkills = 0;
  let skillRaw = 0;
  let skillDetail = "Select a target career";

  if (
    activeCareer &&
    Array.isArray(activeCareer.coreSkills) &&
    activeCareer.coreSkills.length > 0
  ) {
    totalRoleSkills = activeCareer.coreSkills.length;
    matchedRoleSkills = activeCareer.coreSkills.filter((skill) =>
      readySkillSet.has(skill.name)
    ).length;
    skillRaw = 15 * (matchedRoleSkills / totalRoleSkills);
    skillDetail = `${matchedRoleSkills} / ${totalRoleSkills} core skills covered for ${activeCareer.title}`;
  }

  const earned = roundPillarScore(profileRaw + skillRaw, 20);
  const status: PillarStatus =
    completedProfileCount === 0 && matchedRoleSkills === 0
      ? "not-started"
      : earned >= 16
        ? "ready"
        : "in-progress";

  if (!activeCareer || totalRoleSkills === 0) {
    actions.push({
      id: "action-select-career",
      priority: "high",
      title: "Select a target career",
      description:
        "Choose a target role on your Dashboard or Career Path Finder so your skill gaps can be tracked accurately.",
      href: "/workspace/career-paths",
      actionLabel: "Open Career Path Finder",
      pillarTitle: "Profile & Target Role Skills",
    });
  } else if (matchedRoleSkills < totalRoleSkills) {
    actions.push({
      id: "action-skill-gaps",
      priority: matchedRoleSkills === 0 ? "high" : "medium",
      title: "Close target role skill gaps",
      description: `You have covered ${matchedRoleSkills} of ${totalRoleSkills} core skills for ${activeCareer.title}. Mark known skills or complete missing items.`,
      href: "/workspace/skill-gaps",
      actionLabel: "Open Skill Gap Analyzer",
      pillarTitle: "Profile & Target Role Skills",
    });
  }

  if (completedProfileCount < 5) {
    actions.push({
      id: "action-profile",
      priority: completedProfileCount === 0 ? "high" : "low",
      title: "Complete your student profile",
      description: `${completedProfileCount} of 5 profile fields filled (track, academic stage, target role, weekly study hours).`,
      href: "/workspace",
      actionLabel: "Update Profile",
      pillarTitle: "Profile & Target Role Skills",
    });
  }

  return {
    id: "profile-skills",
    title: "Profile & Target Role Skills",
    earned,
    max: 20,
    status,
    summary:
      status === "not-started"
        ? "Not started — add your student profile details and target role skills."
        : !activeCareer || totalRoleSkills === 0
          ? "Select a target career to track role-specific skills."
          : `${completedProfileCount}/5 profile fields · ${matchedRoleSkills}/${totalRoleSkills} role skills`,
    formulaNote:
      "5 × (profile fields / 5) + 15 × (matched role skills / target role skills)",
    href: "/workspace/skill-gaps",
    actionLabel: "Review Skill Gaps",
    ...(totalRoleSkills === 0 ? { extraNotice: "Select a target career" } : {}),
    subMetrics: [
      {
        id: "profile-baseline",
        label: "Profile baseline",
        earned: roundOneDecimal(profileRaw),
        max: 5,
        detail: `${completedProfileCount} / 5 fields completed`,
      },
      {
        id: "target-role-skills",
        label: "Target role skills",
        earned: roundOneDecimal(skillRaw),
        max: 15,
        detail: skillDetail,
      },
    ],
  };
}

function evaluateResumePillar(
  workspaceState: WorkspaceState | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const resume = isRecord(workspaceState?.resume)
    ? workspaceState.resume
    : null;
  const rawScore = resume?.lastScore;
  const hasScore =
    typeof rawScore === "number" && Number.isFinite(rawScore);

  const clampedScore = hasScore ? clampNumber(rawScore, 0, 100) : 0;
  const rawPoints = hasScore ? 20 * (clampedScore / 100) : 0;
  const earned = hasScore ? roundPillarScore(rawPoints, 20) : 0;

  const status: PillarStatus = !hasScore
    ? "not-started"
    : earned >= 16
      ? "ready"
      : "in-progress";

  if (!hasScore) {
    actions.push({
      id: "action-resume-run",
      priority: "high",
      title: "Analyze your resume",
      description:
        "Paste your resume text in the Resume Analyzer to check missing sections, action verbs, and role keywords.",
      href: "/workspace/resume",
      actionLabel: "Open Resume Analyzer",
      pillarTitle: "Resume Readiness",
    });
  } else if (clampedScore < 75) {
    actions.push({
      id: "action-resume-improve",
      priority: "medium",
      title: `Strengthen your resume (current score: ${Math.round(clampedScore)}/100)`,
      description:
        "Review missing sections, quantified project outcomes, and role keywords in the Resume Analyzer.",
      href: "/workspace/resume",
      actionLabel: "Improve Resume",
      pillarTitle: "Resume Readiness",
    });
  }

  return {
    id: "resume",
    title: "Resume Readiness",
    earned,
    max: 20,
    status,
    summary: !hasScore
      ? "Not started — run a rule-based resume check to record a score."
      : `Latest rule-based resume score: ${Math.round(clampedScore)} / 100`,
    formulaNote: "20 × (resumeScore / 100)",
    href: "/workspace/resume",
    actionLabel: hasScore ? "Re-check Resume" : "Analyze Resume",
    subMetrics: [
      {
        id: "resume-score",
        label: "Rule-based resume check",
        earned: roundOneDecimal(rawPoints),
        max: 20,
        detail: hasScore
          ? `Score: ${Math.round(clampedScore)} / 100`
          : "Not started yet",
      },
    ],
  };
}

function evaluateCodingPillar(
  codingState: CodingPracticeState | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const statusMap = isRecord(codingState?.statusById)
    ? codingState.statusById
    : {};
  const notesMap = isRecord(codingState?.notesById)
    ? codingState.notesById
    : {};

  let solvedCount = 0;
  let needsReviewCount = 0;
  const solvedTopics = new Set<string>();

  for (const problem of CODING_PROBLEMS) {
    const status = statusMap[problem.id];
    if (status === "solved") {
      solvedCount += 1;
      solvedTopics.add(problem.topic);
    } else if (status === "needs-review") {
      needsReviewCount += 1;
    }
  }

  const hasSavedNotes = Object.values(notesMap).some(
    (note) => typeof note === "string" && note.trim().length > 0
  );

  const totalProblems = CODING_PROBLEMS.length;
  const totalTopics = CODING_TOPICS.length;

  const solvedRaw = Math.min(14, 14 * (solvedCount / totalProblems));
  const breadthRaw = Math.min(6, 6 * (solvedTopics.size / totalTopics));
  const earned = roundPillarScore(solvedRaw + breadthRaw, 20);

  const status: PillarStatus =
    solvedCount === 0 && needsReviewCount === 0 && !hasSavedNotes
      ? "not-started"
      : earned >= 15
        ? "ready"
        : "in-progress";

  if (solvedCount < 15) {
    actions.push({
      id: "action-coding-dsa",
      priority: solvedCount === 0 ? "high" : "medium",
      title:
        solvedCount === 0
          ? "Start solving DSA tracker problems"
          : `Solve more DSA problems (${solvedCount}/${totalProblems} solved)`,
      description:
        solvedTopics.size < totalTopics
          ? `Covered ${solvedTopics.size} of ${totalTopics} DSA topics so far. Aim for breadth across all 7 topics.`
          : "Keep building consistency across Easy and Medium placement problems.",
      href: "/workspace/coding",
      actionLabel: "Open Coding Practice",
      pillarTitle: "Coding & DSA Practice",
    });
  }

  return {
    id: "coding-dsa",
    title: "Coding & DSA Practice",
    earned,
    max: 20,
    status,
    summary:
      status === "not-started"
        ? "Not started — mark solved DSA problems or add notes in Coding Practice."
        : `${solvedCount}/${totalProblems} solved · ${solvedTopics.size}/${totalTopics} topics covered${needsReviewCount > 0 ? ` · ${needsReviewCount} needs review` : ""}`,
    formulaNote:
      "14 × (solvedCount / 35) + 6 × (topicsWithAtLeastOneSolved / 7)",
    href: "/workspace/coding",
    actionLabel: "Practice DSA",
    subMetrics: [
      {
        id: "dsa-solved",
        label: "Solved problems",
        earned: roundOneDecimal(solvedRaw),
        max: 14,
        detail: `${solvedCount} / ${totalProblems} problems marked Solved`,
      },
      {
        id: "dsa-breadth",
        label: "Topic breadth",
        earned: roundOneDecimal(breadthRaw),
        max: 6,
        detail: `${solvedTopics.size} / ${totalTopics} topics with at least 1 solved`,
      },
    ],
  };
}

function evaluateInterviewPillar(
  workspaceState: WorkspaceState | null | undefined,
  mockInterviewState: MockInterviewStorageState | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const interviews = isRecord(workspaceState?.interviews)
    ? workspaceState.interviews
    : null;
  const validQuestionIds = new Set(
    PRACTICE_INTERVIEW_QUESTIONS.map((q) => q.id)
  );
  const practicedSet = new Set(
    safeStringArray(interviews?.practicedIds).filter((id) =>
      validQuestionIds.has(id)
    )
  );
  const totalPrepQuestions = PRACTICE_INTERVIEW_QUESTIONS.length;
  const practicedCount = Math.min(totalPrepQuestions, practicedSet.size);
  const prepRaw = 8 * (practicedCount / totalPrepQuestions);

  const rawHistory = Array.isArray(mockInterviewState?.history)
    ? mockInterviewState.history
    : [];
  const completedSessions = rawHistory.filter(
    (session) =>
      isRecord(session) &&
      session.status === "completed" &&
      Array.isArray(session.turns) &&
      session.turns.length > 0
  );

  const hasActiveSession = isRecord(mockInterviewState?.activeSession);
  const completionRaw = completedSessions.length >= 1 ? 4 : 0;

  let turnScoreSum = 0;
  let validTurnCount = 0;
  let geminiTurns = 0;
  let localRubricTurns = 0;

  for (const session of completedSessions) {
    for (const turn of session.turns) {
      if (!isRecord(turn) || !isRecord(turn.evaluation)) {
        continue;
      }
      const rawTurnScore = turn.evaluation.overallScore;
      if (typeof rawTurnScore === "number" && Number.isFinite(rawTurnScore)) {
        turnScoreSum += clampNumber(rawTurnScore, 0, 5);
        validTurnCount += 1;
        if (turn.evaluation.source === "gemini") {
          geminiTurns += 1;
        } else if (turn.evaluation.source === "local-rubric") {
          localRubricTurns += 1;
        }
      }
    }
  }

  const averageOverallScore =
    validTurnCount > 0 ? turnScoreSum / validTurnCount : null;
  const avgRaw =
    averageOverallScore !== null
      ? 8 * (clampNumber(averageOverallScore, 0, 5) / 5)
      : 0;

  const earned = roundPillarScore(prepRaw + completionRaw + avgRaw, 20);
  const status: PillarStatus =
    practicedCount === 0 &&
    completedSessions.length === 0 &&
    !hasActiveSession
      ? "not-started"
      : earned >= 15
        ? "ready"
        : "in-progress";

  const extraNotice =
    completedSessions.length === 0
      ? "No completed mock sessions yet"
      : `Average across recorded practice evaluations (${geminiTurns} AI · ${localRubricTurns} Local Rubric) — not exclusively AI evaluations.`;

  if (practicedCount < 5) {
    actions.push({
      id: "action-interview-bank",
      priority: practicedCount === 0 ? "medium" : "low",
      title: `Practice interview questions (${practicedCount}/${totalPrepQuestions} reviewed)`,
      description:
        "Review technical, SQL, project, and HR questions and save your answer outlines.",
      href: "/workspace/interviews",
      actionLabel: "Open Interview Prep",
      pillarTitle: "Interview & Mock Practice",
    });
  }

  if (completedSessions.length === 0) {
    actions.push({
      id: "action-mock-interview",
      priority: "high",
      title: "Complete a mock interview",
      description:
        "Finish a 3- or 5-question role-based Mock Interview session to get structured correctness, clarity, and completeness feedback.",
      href: "/workspace/mock-interviews",
      actionLabel: "Start Mock Interview",
      pillarTitle: "Interview & Mock Practice",
    });
  }

  return {
    id: "interview-mock",
    title: "Interview & Mock Practice",
    earned,
    max: 20,
    status,
    summary:
      status === "not-started"
        ? "Not started — practice interview questions or complete a mock session."
        : completedSessions.length === 0
          ? `${practicedCount}/${totalPrepQuestions} bank questions practiced · No completed mock sessions yet`
          : `${practicedCount}/${totalPrepQuestions} bank practiced · ${completedSessions.length} mock session${completedSessions.length === 1 ? "" : "s"} (avg ${roundOneDecimal(averageOverallScore ?? 0)}/5)`,
    formulaNote:
      "8 × (practiced / 10) + 4 (≥1 completed mock session) + 8 × (average mock score / 5)",
    href: "/workspace/mock-interviews",
    actionLabel: "Open Mock Interviews",
    extraNotice,
    subMetrics: [
      {
        id: "interview-bank",
        label: "Interview preparation bank",
        earned: roundOneDecimal(prepRaw),
        max: 8,
        detail: `${practicedCount} / ${totalPrepQuestions} questions practiced`,
      },
      {
        id: "mock-completion",
        label: "Mock interview completion",
        earned: completionRaw,
        max: 4,
        detail:
          completedSessions.length >= 1
            ? `${completedSessions.length} completed session${completedSessions.length === 1 ? "" : "s"}`
            : "No completed mock sessions yet",
      },
      {
        id: "mock-average",
        label: "Mock interview average score",
        earned: roundOneDecimal(avgRaw),
        max: 8,
        detail:
          averageOverallScore !== null
            ? `Avg ${roundOneDecimal(averageOverallScore)} / 5.0 (${geminiTurns} AI · ${localRubricTurns} Local Rubric)`
            : "No completed mock sessions yet",
      },
    ],
  };
}

function evaluatePortfolioPillar(
  portfolioState: PortfolioData | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const profile = isRecord(portfolioState?.profile)
    ? portfolioState.profile
    : null;
  const links = isRecord(portfolioState?.links) ? portfolioState.links : null;

  const fullName = safeString(profile?.fullName).trim();
  const headline = safeString(profile?.headline).trim();
  const bio = safeString(profile?.bio).trim();
  const location = safeString(profile?.location).trim();
  const availability = safeString(profile?.availability).trim();

  const email = safeString(links?.email).trim();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validGithub = sanitizeHttpUrl(links?.githubUrl) !== "";
  const validLinkedin = sanitizeHttpUrl(links?.linkedinUrl) !== "";
  const validWebsite = sanitizeHttpUrl(links?.websiteUrl) !== "";

  const skills = safeStringArray(portfolioState?.skills);
  const projects = Array.isArray(portfolioState?.projects)
    ? portfolioState.projects
    : [];
  const education = Array.isArray(portfolioState?.education)
    ? portfolioState.education
    : [];
  const achievements = Array.isArray(portfolioState?.achievements)
    ? portfolioState.achievements
    : [];

  const check1 = fullName.length > 0 && headline.length > 0;
  const check2 = bio.length > 0;
  const check3 = validEmail || validGithub || validLinkedin || validWebsite;
  const check4 = skills.length >= 3;
  const check5 = projects.some(
    (p) => isRecord(p) && safeString(p.title).trim().length > 0
  );
  const check6 = education.some(
    (e) =>
      isRecord(e) &&
      (safeString(e.degree).trim().length > 0 ||
        safeString(e.institution).trim().length > 0)
  );

  const checks = [
    {
      id: "pf-name-headline",
      label: "Name & headline",
      passed: check1,
      detail: check1 ? "Name and headline added" : "Add both full name and headline",
    },
    {
      id: "pf-bio",
      label: "Short bio",
      passed: check2,
      detail: check2 ? "Bio summary present" : "Add a concise bio",
    },
    {
      id: "pf-link",
      label: "Contact or profile link",
      passed: check3,
      detail: check3
        ? "At least 1 valid contact/profile link"
        : "Add a valid email or HTTP/HTTPS GitHub/LinkedIn/website link",
    },
    {
      id: "pf-skills",
      label: "At least 3 skills",
      passed: check4,
      detail: `${skills.length} skill${skills.length === 1 ? "" : "s"} listed`,
    },
    {
      id: "pf-project",
      label: "At least 1 project",
      passed: check5,
      detail: `${projects.length} project${projects.length === 1 ? "" : "s"} added`,
    },
    {
      id: "pf-education",
      label: "At least 1 education entry",
      passed: check6,
      detail: `${education.length} education entr${education.length === 1 ? "y" : "ies"} added`,
    },
  ];

  const passedChecks = checks.filter((c) => c.passed).length;
  const perCheckPts = 10 / 6;
  const earned = roundPillarScore(passedChecks * perCheckPts, 10);

  const hasAnySavedEntries =
    fullName.length > 0 ||
    headline.length > 0 ||
    bio.length > 0 ||
    location.length > 0 ||
    availability.length > 0 ||
    email.length > 0 ||
    validGithub ||
    validLinkedin ||
    validWebsite ||
    skills.length > 0 ||
    projects.length > 0 ||
    education.length > 0 ||
    achievements.length > 0;

  const status: PillarStatus =
    passedChecks === 0 && !hasAnySavedEntries
      ? "not-started"
      : passedChecks >= 5
        ? "ready"
        : "in-progress";

  if (passedChecks < 6) {
    actions.push({
      id: "action-portfolio",
      priority: passedChecks === 0 ? "medium" : "low",
      title:
        passedChecks === 0
          ? "Add projects and skills to your portfolio"
          : `Complete your Portfolio Builder (${passedChecks}/6 checks)`,
      description:
        "Ensure your portfolio includes a headline, bio, contact link, 3+ skills, 1+ project, and education.",
      href: "/workspace/portfolio",
      actionLabel: "Open Portfolio Builder",
      pillarTitle: "Portfolio Readiness",
    });
  }

  return {
    id: "portfolio",
    title: "Portfolio Readiness",
    earned,
    max: 10,
    status,
    summary:
      status === "not-started"
        ? "Not started — build your local portfolio and export HTML, Markdown, or PDF."
        : `${passedChecks} / 6 portfolio checklist items completed`,
    formulaNote: "6 objective checks × (10 / 6) points each, rounded to 0–10",
    href: "/workspace/portfolio",
    actionLabel: "Open Portfolio Builder",
    subMetrics: checks.map((c) => ({
      id: c.id,
      label: c.label,
      earned: c.passed ? roundOneDecimal(perCheckPts) : 0,
      max: roundOneDecimal(perCheckPts),
      detail: c.detail,
      passed: c.passed,
    })),
  };
}

function evaluateGitHubPillar(
  githubState: GitHubAnalyzerStorageState | null | undefined,
  actions: ReadinessActionItem[]
): ReadinessPillar {
  const analysis = isRecord(githubState?.analysis)
    ? githubState.analysis
    : null;

  if (!analysis) {
    actions.push({
      id: "action-github-analyze",
      priority: "medium",
      title: "Analyze your public GitHub profile",
      description:
        "Run the GitHub Analyzer on your public username to inspect repository descriptions, topics, and languages.",
      href: "/workspace/github",
      actionLabel: "Open GitHub Analyzer",
      pillarTitle: "Public GitHub Presence",
    });

    return {
      id: "github",
      title: "Public GitHub Presence",
      earned: 0,
      max: 10,
      status: "not-started",
      summary: "Not started — analyze a public GitHub profile.",
      formulaNote:
        "4 objective public-metadata checks × 2.5 points each (0 until analyzed)",
      href: "/workspace/github",
      actionLabel: "Analyze GitHub",
      subMetrics: [
        {
          id: "gh-unanalyzed",
          label: "Public GitHub analysis",
          earned: 0,
          max: 10,
          detail: "Not started yet",
        },
      ],
    };
  }

  const profile = isRecord(analysis.profile) ? analysis.profile : null;
  const metrics = isRecord(analysis.metrics) ? analysis.metrics : null;

  const hasBio = safeString(profile?.bio).trim().length > 0;
  const originalRepoCount =
    typeof metrics?.originalRepoCount === "number" &&
    Number.isFinite(metrics.originalRepoCount)
      ? Math.max(0, metrics.originalRepoCount)
      : 0;
  const analyzedRepoCount =
    typeof metrics?.analyzedRepoCount === "number" &&
    Number.isFinite(metrics.analyzedRepoCount)
      ? Math.max(0, metrics.analyzedRepoCount)
      : 0;
  const reposWithDescriptionCount =
    typeof metrics?.reposWithDescriptionCount === "number" &&
    Number.isFinite(metrics.reposWithDescriptionCount)
      ? Math.max(0, metrics.reposWithDescriptionCount)
      : 0;
  const reposWithTopicsCount =
    typeof metrics?.reposWithTopicsCount === "number" &&
    Number.isFinite(metrics.reposWithTopicsCount)
      ? Math.max(0, metrics.reposWithTopicsCount)
      : 0;
  const reposWithHomepageCount =
    typeof metrics?.reposWithHomepageCount === "number" &&
    Number.isFinite(metrics.reposWithHomepageCount)
      ? Math.max(0, metrics.reposWithHomepageCount)
      : 0;

  const checkBio = hasBio;
  const checkOriginal = originalRepoCount >= 2;
  const checkDescriptions =
    analyzedRepoCount > 0 &&
    reposWithDescriptionCount / analyzedRepoCount >= 0.5;
  const checkTopicsOrDemo =
    reposWithTopicsCount >= 1 || reposWithHomepageCount >= 1;

  const checks = [
    {
      id: "gh-bio",
      label: "Public profile bio",
      passed: checkBio,
      detail: checkBio ? "Public bio is present" : "Public GitHub bio is empty",
    },
    {
      id: "gh-original",
      label: "At least 2 original public repos",
      passed: checkOriginal,
      detail: `${originalRepoCount} original non-fork repo${originalRepoCount === 1 ? "" : "s"} found`,
    },
    {
      id: "gh-descriptions",
      label: "≥50% repos have descriptions",
      passed: checkDescriptions,
      detail:
        analyzedRepoCount > 0
          ? `${reposWithDescriptionCount} / ${analyzedRepoCount} analyzed repos have descriptions`
          : "0 public repositories analyzed (0 points)",
    },
    {
      id: "gh-topics-demo",
      label: "Topics or live demo link",
      passed: checkTopicsOrDemo,
      detail: checkTopicsOrDemo
        ? `${reposWithTopicsCount} with topics · ${reposWithHomepageCount} with demo URL`
        : "No repository topics or homepage URLs detected",
    },
  ];

  const passedChecks = checks.filter((c) => c.passed).length;
  const earned = roundPillarScore(passedChecks * 2.5, 10);
  const status: PillarStatus = passedChecks >= 3 ? "ready" : "in-progress";

  if (passedChecks < 4) {
    actions.push({
      id: "action-github-improve",
      priority: passedChecks <= 1 ? "medium" : "low",
      title: "Improve your public GitHub profile",
      description: `Passed ${passedChecks} of 4 public metadata checks for @${safeString(analysis.username) || "user"}. Review GitHub Analyzer tips and refresh after updating.`,
      href: "/workspace/github",
      actionLabel: "View GitHub Tips",
      pillarTitle: "Public GitHub Presence",
    });
  }

  return {
    id: "github",
    title: "Public GitHub Presence",
    earned,
    max: 10,
    status,
    summary: `Analyzed @${safeString(analysis.username) || "user"} · ${passedChecks}/4 public metadata checks passed`,
    formulaNote: "4 objective public-metadata checks × 2.5 points each",
    href: "/workspace/github",
    actionLabel: "Open GitHub Analyzer",
    subMetrics: checks.map((c) => ({
      id: c.id,
      label: c.label,
      earned: c.passed ? 2.5 : 0,
      max: 2.5,
      detail: c.detail,
      passed: c.passed,
    })),
  };
}

/**
 * Pure deterministic calculation of JobReady workspace preparation readiness
 * across all six pillars (total 100 points). Never mutates input or localStorage.
 */
export function computePlacementReadiness(
  inputs: PlacementReadinessInputs
): PlacementReadinessReport {
  const actions: ReadinessActionItem[] = [];

  const pillars: ReadinessPillar[] = [
    evaluateProfileAndSkillsPillar(inputs.workspaceState, actions),
    evaluateResumePillar(inputs.workspaceState, actions),
    evaluateCodingPillar(inputs.codingState, actions),
    evaluateInterviewPillar(
      inputs.workspaceState,
      inputs.mockInterviewState,
      actions
    ),
    evaluatePortfolioPillar(inputs.portfolioState, actions),
    evaluateGitHubPillar(inputs.githubState, actions),
  ];

  const rawTotal = pillars.reduce((sum, pillar) => sum + pillar.earned, 0);
  const overallScore = Math.max(0, Math.min(100, Math.round(rawTotal)));

  const priorityRank: Record<ReadinessActionItem["priority"], number> = {
    high: 0,
    medium: 1,
    low: 2,
  };
  const nextActions = [...actions].sort(
    (a, b) => priorityRank[a.priority] - priorityRank[b.priority]
  );

  return {
    overallScore,
    maxScore: 100,
    readinessBand: getReadinessBand(overallScore),
    disclaimer: READINESS_DISCLAIMER,
    pillars,
    nextActions,
    startedPillarsCount: pillars.filter((p) => p.status !== "not-started")
      .length,
    readyPillarsCount: pillars.filter((p) => p.status === "ready").length,
  };
}
