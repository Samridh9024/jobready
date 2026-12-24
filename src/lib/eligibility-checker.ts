import type {
  EligibilityAssessmentReport,
  EligibilityCriterionCheck,
  EligibilityStudentProfile,
  JobRequirementProfile,
  OverallEligibilityResult,
} from "@/types/eligibility";

export const ELIGIBILITY_DISCLAIMER =
  "This assessment is a deterministic, rule-based comparison of the details you entered. It is an estimate only and does not guarantee eligibility, shortlisting, selection, or job placement.";

function normalizeDegreeTokens(raw: string): string[] {
  // Collapse periods within degree abbreviations (e.g., "B.Tech" -> "btech", "B.Sc" -> "bsc")
  const normalized = raw
    .toLowerCase()
    .replace(/\./g, "")
    .replace(/[^a-z0-9\s+#]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) {
    return [];
  }
  return normalized.split(" ").filter(Boolean);
}

/**
 * Transparent, conservative text-based comparison without inventing equivalencies.
 * Splits multi-option employer strings by /, comma, semicolon, |, or " or "
 * and checks whether all normalized words of at least one required option
 * appear as whole tokens in the student's degree text.
 */
function matchesRequiredDegree(
  studentDegree: string,
  requiredDegree: string
): boolean {
  const studentTokens = normalizeDegreeTokens(studentDegree);
  if (studentTokens.length === 0) {
    return false;
  }
  const studentTokenSet = new Set(studentTokens);

  const options = requiredDegree
    .split(/\s*(?:\/|,|;|\||\bor\b)\s*/i)
    .map((opt) => opt.trim())
    .filter(Boolean);

  if (options.length === 0) {
    return false;
  }

  return options.some((option) => {
    const requiredTokens = normalizeDegreeTokens(option);
    if (requiredTokens.length === 0) {
      return false;
    }
    return requiredTokens.every((token) => studentTokenSet.has(token));
  });
}

function normalizeUniqueSkills(skills: readonly string[]): string[] {
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const skill of skills) {
    const trimmed = skill.trim();
    if (!trimmed) {
      continue;
    }
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) {
      continue;
    }
    seen.add(lower);
    clean.push(trimmed);
  }
  return clean;
}

export function evaluateJobEligibility(
  studentProfile: EligibilityStudentProfile,
  jobProfile: JobRequirementProfile
): EligibilityAssessmentReport {
  const checks: EligibilityCriterionCheck[] = [];

  // 1. Degree / Education check
  const reqDegree = jobProfile.requiredDegree.trim();
  const stuDegree = studentProfile.degreeEducation.trim();
  if (!reqDegree) {
    checks.push({
      id: "degree",
      label: "Degree / Education",
      status: "not-specified",
      studentValueText: stuDegree || "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No minimum or required degree was entered for this role, so degree status is marked Not specified.",
    });
  } else if (!stuDegree) {
    checks.push({
      id: "degree",
      label: "Degree / Education",
      status: "missing-info",
      studentValueText: "Missing",
      requirementValueText: reqDegree,
      explanation:
        "Add your degree/education in your Student Eligibility Profile to compare it against the required degree.",
    });
  } else if (matchesRequiredDegree(stuDegree, reqDegree)) {
    checks.push({
      id: "degree",
      label: "Degree / Education",
      status: "meets",
      studentValueText: stuDegree,
      requirementValueText: reqDegree,
      explanation: `Your entered degree ("${stuDegree}") matches a required degree option ("${reqDegree}") using exact token comparison.`,
    });
  } else {
    checks.push({
      id: "degree",
      label: "Degree / Education",
      status: "does-not-meet",
      studentValueText: stuDegree,
      requirementValueText: reqDegree,
      explanation: `Your entered degree ("${stuDegree}") does not directly match "${reqDegree}". JobReady uses conservative text matching and does not assume unstated degree equivalencies.`,
    });
  }

  // 2. CGPA check
  if (jobProfile.minCgpa === null) {
    checks.push({
      id: "cgpa",
      label: "Minimum CGPA",
      status: "not-specified",
      studentValueText:
        studentProfile.cgpa !== null ? `${studentProfile.cgpa} / 10` : "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No minimum CGPA cutoff was entered for this role.",
    });
  } else if (studentProfile.cgpa === null) {
    checks.push({
      id: "cgpa",
      label: "Minimum CGPA",
      status: "missing-info",
      studentValueText: "Missing",
      requirementValueText: `${jobProfile.minCgpa} / 10 minimum`,
      explanation:
        "Enter your current CGPA (0–10) to check this requirement. Missing CGPA is not treated as ineligible.",
    });
  } else if (studentProfile.cgpa >= jobProfile.minCgpa) {
    checks.push({
      id: "cgpa",
      label: "Minimum CGPA",
      status: "meets",
      studentValueText: `${studentProfile.cgpa} / 10`,
      requirementValueText: `${jobProfile.minCgpa} / 10 minimum`,
      explanation: `Your CGPA (${studentProfile.cgpa}) meets or exceeds the ${jobProfile.minCgpa} cutoff.`,
    });
  } else {
    checks.push({
      id: "cgpa",
      label: "Minimum CGPA",
      status: "does-not-meet",
      studentValueText: `${studentProfile.cgpa} / 10`,
      requirementValueText: `${jobProfile.minCgpa} / 10 minimum`,
      explanation: `Your CGPA (${studentProfile.cgpa}) is below the stated ${jobProfile.minCgpa} minimum.`,
    });
  }

  // 3. Percentage check
  if (jobProfile.minPercentage === null) {
    checks.push({
      id: "percentage",
      label: "Minimum Percentage",
      status: "not-specified",
      studentValueText:
        studentProfile.percentage !== null
          ? `${studentProfile.percentage}%`
          : "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No minimum percentage cutoff was entered for this role.",
    });
  } else if (studentProfile.percentage === null) {
    checks.push({
      id: "percentage",
      label: "Minimum Percentage",
      status: "missing-info",
      studentValueText: "Missing",
      requirementValueText: `${jobProfile.minPercentage}% minimum`,
      explanation:
        "Enter your academic percentage (0–100) to compare against this cutoff. Missing percentage does not mark you ineligible.",
    });
  } else if (studentProfile.percentage >= jobProfile.minPercentage) {
    checks.push({
      id: "percentage",
      label: "Minimum Percentage",
      status: "meets",
      studentValueText: `${studentProfile.percentage}%`,
      requirementValueText: `${jobProfile.minPercentage}% minimum`,
      explanation: `Your percentage (${studentProfile.percentage}%) meets or exceeds the ${jobProfile.minPercentage}% requirement.`,
    });
  } else {
    checks.push({
      id: "percentage",
      label: "Minimum Percentage",
      status: "does-not-meet",
      studentValueText: `${studentProfile.percentage}%`,
      requirementValueText: `${jobProfile.minPercentage}% minimum`,
      explanation: `Your percentage (${studentProfile.percentage}%) is below the stated ${jobProfile.minPercentage}% minimum.`,
    });
  }

  // 4. Graduation Year check
  const eligibleYears = jobProfile.eligibleGraduationYears;
  if (eligibleYears.length === 0) {
    checks.push({
      id: "graduation-year",
      label: "Graduation Year",
      status: "not-specified",
      studentValueText:
        studentProfile.graduationYear !== null
          ? String(studentProfile.graduationYear)
          : "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No eligible graduation years were specified for this role.",
    });
  } else if (studentProfile.graduationYear === null) {
    checks.push({
      id: "graduation-year",
      label: "Graduation Year",
      status: "missing-info",
      studentValueText: "Missing",
      requirementValueText: eligibleYears.join(", "),
      explanation:
        "Enter your expected or completed graduation year to check batch eligibility.",
    });
  } else if (eligibleYears.includes(studentProfile.graduationYear)) {
    checks.push({
      id: "graduation-year",
      label: "Graduation Year",
      status: "meets",
      studentValueText: String(studentProfile.graduationYear),
      requirementValueText: eligibleYears.join(", "),
      explanation: `Your graduation year (${studentProfile.graduationYear}) is listed among the eligible batches (${eligibleYears.join(", ")}).`,
    });
  } else {
    checks.push({
      id: "graduation-year",
      label: "Graduation Year",
      status: "does-not-meet",
      studentValueText: String(studentProfile.graduationYear),
      requirementValueText: eligibleYears.join(", "),
      explanation: `Your graduation year (${studentProfile.graduationYear}) is not in the stated eligible years (${eligibleYears.join(", ")}).`,
    });
  }

  // 5. Required Skills check (exact case-insensitive trimmed matching)
  const requiredSkills = normalizeUniqueSkills(jobProfile.requiredSkills);
  const studentSkills = normalizeUniqueSkills(studentProfile.skills);
  const studentSkillSet = new Set(studentSkills.map((s) => s.toLowerCase()));

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const reqSkill of requiredSkills) {
    if (studentSkillSet.has(reqSkill.toLowerCase())) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  if (requiredSkills.length === 0) {
    checks.push({
      id: "skills",
      label: "Required Skills",
      status: "not-specified",
      studentValueText:
        studentSkills.length > 0
          ? `${studentSkills.length} skill${studentSkills.length === 1 ? "" : "s"} listed`
          : "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No required skills were listed for this role.",
    });
  } else if (studentSkills.length === 0) {
    checks.push({
      id: "skills",
      label: "Required Skills",
      status: "missing-info",
      studentValueText: "Missing (0 skills added)",
      requirementValueText: `${requiredSkills.length} skill${requiredSkills.length === 1 ? "" : "s"} (${requiredSkills.join(", ")})`,
      explanation:
        "Add your current skills (or import them from your Workspace Profile) to check them against the required skills list.",
    });
  } else if (missingSkills.length === 0) {
    checks.push({
      id: "skills",
      label: "Required Skills",
      status: "meets",
      studentValueText: `${matchedSkills.length} / ${requiredSkills.length} matched`,
      requirementValueText: requiredSkills.join(", "),
      explanation: `Every listed skill (${requiredSkills.join(", ")}) matches your profile case-insensitively.`,
    });
  } else {
    checks.push({
      id: "skills",
      label: "Required Skills",
      status: "does-not-meet",
      studentValueText: `${matchedSkills.length} / ${requiredSkills.length} matched`,
      requirementValueText: requiredSkills.join(", "),
      explanation: `Matched ${matchedSkills.length} of ${requiredSkills.length} listed skills (${matchedSkills.length > 0 ? matchedSkills.join(", ") : "none"}). Missing: ${missingSkills.join(", ")}. Partial skill matches do not count as a complete match.`,
    });
  }

  // 6. Minimum Experience check
  if (jobProfile.minExperienceMonths === null) {
    checks.push({
      id: "experience",
      label: "Minimum Experience",
      status: "not-specified",
      studentValueText:
        studentProfile.experienceMonths !== null
          ? `${studentProfile.experienceMonths} month${studentProfile.experienceMonths === 1 ? "" : "s"}`
          : "Not entered",
      requirementValueText: "Not specified by employer",
      explanation:
        "No minimum experience in months was entered for this role.",
    });
  } else if (studentProfile.experienceMonths === null) {
    checks.push({
      id: "experience",
      label: "Minimum Experience",
      status: "missing-info",
      studentValueText: "Missing",
      requirementValueText: `${jobProfile.minExperienceMonths} month${jobProfile.minExperienceMonths === 1 ? "" : "s"}`,
      explanation:
        "Enter your total relevant internship/work experience in months (enter 0 if fresher with no prior experience).",
    });
  } else if (studentProfile.experienceMonths >= jobProfile.minExperienceMonths) {
    checks.push({
      id: "experience",
      label: "Minimum Experience",
      status: "meets",
      studentValueText: `${studentProfile.experienceMonths} month${studentProfile.experienceMonths === 1 ? "" : "s"}`,
      requirementValueText: `${jobProfile.minExperienceMonths} month${jobProfile.minExperienceMonths === 1 ? "" : "s"}`,
      explanation: `Your experience (${studentProfile.experienceMonths} months) meets or exceeds the ${jobProfile.minExperienceMonths}-month requirement.`,
    });
  } else {
    checks.push({
      id: "experience",
      label: "Minimum Experience",
      status: "does-not-meet",
      studentValueText: `${studentProfile.experienceMonths} month${studentProfile.experienceMonths === 1 ? "" : "s"}`,
      requirementValueText: `${jobProfile.minExperienceMonths} month${jobProfile.minExperienceMonths === 1 ? "" : "s"}`,
      explanation: `Your entered experience (${studentProfile.experienceMonths} months) is below the stated ${jobProfile.minExperienceMonths} months minimum.`,
    });
  }

  const metChecks = checks.filter((c) => c.status === "meets");
  const unmetChecks = checks.filter((c) => c.status === "does-not-meet");
  const missingInfoChecks = checks.filter((c) => c.status === "missing-info");
  const notSpecifiedChecks = checks.filter((c) => c.status === "not-specified");

  let overallResult: OverallEligibilityResult;
  let overallLabel: string;
  let overallSummary: string;
  const reasonSummary: string[] = [];

  if (notSpecifiedChecks.length === checks.length) {
    overallResult = "no-requirements";
    overallLabel = "No requirements specified";
    overallSummary =
      "This job profile does not specify degree, CGPA, percentage, graduation year, skills, or experience cutoffs yet.";
    reasonSummary.push(
      "All six eligibility criteria are currently marked Not specified by employer."
    );
  } else if (unmetChecks.length > 0) {
    overallResult = "not-met";
    overallLabel = "Some requirements not met";
    overallSummary = `${unmetChecks.length} stated requirement${unmetChecks.length === 1 ? " is" : "s are"} currently not met${
      missingInfoChecks.length > 0
        ? `, and ${missingInfoChecks.length} check${missingInfoChecks.length === 1 ? "" : "s"} could not be verified because profile information is missing`
        : ""
    }.`;

    for (const check of unmetChecks) {
      reasonSummary.push(
        `Does not meet ${check.label}: ${check.studentValueText} vs required ${check.requirementValueText}.`
      );
    }
    for (const check of missingInfoChecks) {
      reasonSummary.push(
        `Information missing for ${check.label}: add this field to verify.`
      );
    }
  } else if (missingInfoChecks.length > 0) {
    overallResult = "cannot-determine";
    overallLabel = "Cannot determine — information missing";
    overallSummary = `No explicit mismatches were found, but ${missingInfoChecks.length} specified requirement${missingInfoChecks.length === 1 ? "" : "s"} cannot be checked until you fill in your student profile.`;

    for (const check of missingInfoChecks) {
      reasonSummary.push(
        `Information missing for ${check.label} (role requires: ${check.requirementValueText}).`
      );
    }
    for (const check of metChecks) {
      reasonSummary.push(`Meets ${check.label}.`);
    }
  } else {
    overallResult = "meets-all";
    overallLabel = "Meets all stated requirements";
    overallSummary = `Your profile meets all ${metChecks.length} specified requirement${metChecks.length === 1 ? "" : "s"} on this job profile.`;
    for (const check of metChecks) {
      reasonSummary.push(`Meets ${check.label} (${check.studentValueText}).`);
    }
  }

  // Construct honest, practical next steps without ever advising false claims
  const nextSteps: string[] = [];

  if (missingInfoChecks.length > 0) {
    nextSteps.push(
      `Complete the missing student profile field${missingInfoChecks.length === 1 ? "" : "s"} (${missingInfoChecks.map((c) => c.label).join(", ")}) for an accurate check.`
    );
  }

  if (missingSkills.length > 0) {
    nextSteps.push(
      `Build practical skills and projects in ${missingSkills.join(", ")} using the Skill Gap Analyzer and Coding Practice modules rather than claiming unlearned skills.`
    );
  }

  const academicOrBatchUnmet = unmetChecks.filter(
    (c) =>
      c.id === "cgpa" ||
      c.id === "percentage" ||
      c.id === "degree" ||
      c.id === "graduation-year" ||
      c.id === "experience"
  );
  if (academicOrBatchUnmet.length > 0) {
    nextSteps.push(
      `Double-check the official posting for strictness on ${academicOrBatchUnmet.map((c) => c.label).join(", ")}—some employers enforce hard cutoffs, while others evaluate projects or equivalent coursework. Look for roles matching your current batch and experience.`
    );
  }

  if (jobProfile.additionalRequirements.trim()) {
    nextSteps.push(
      "Review the Additional Requirements note below (such as backlogs, work authorization, or location rules) manually against the official job posting."
    );
  }

  if (overallResult === "meets-all") {
    nextSteps.push(
      "If you decide to apply, tailor your resume truthfully to highlight matching projects and log the role in your Application Tracker."
    );
  } else if (overallResult === "no-requirements") {
    nextSteps.push(
      "Add any stated criteria from the job posting (degree, CGPA, batch year, or required skills) to run a meaningful eligibility check."
    );
  }

  return {
    overallResult,
    overallLabel,
    overallSummary,
    reasonSummary,
    checks,
    metChecks,
    unmetChecks,
    missingInfoChecks,
    notSpecifiedChecks,
    matchedSkills,
    missingSkills,
    nextSteps,
    additionalRequirementsNote: jobProfile.additionalRequirements.trim(),
  };
}
