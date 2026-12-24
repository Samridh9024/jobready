"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type FormEvent } from "react";
import {
  ELIGIBILITY_DISCLAIMER,
  evaluateJobEligibility,
} from "@/lib/eligibility-checker";
import {
  buildStudentProfileSeedFromWorkspace,
  clearEligibilityState,
  createDefaultEligibilityState,
  ELIGIBILITY_OPPORTUNITY_OPTIONS,
  ELIGIBILITY_TEXT_LIMITS,
  isValidOptionalHttpUrl,
  loadEligibilityState,
  MAX_ELIGIBILITY_SKILLS,
  MAX_JOB_PROFILES,
  parseGraduationYearTokens,
  parseSkillTokens,
  sanitizeHttpUrl,
  sanitizeSkillList,
  saveEligibilityState,
} from "@/lib/eligibility-storage";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import {
  ArrowDownIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  EligibilityIcon,
  ExternalLinkIcon,
  InfoIcon,
  PlusIcon,
  ResetIcon,
  ShieldIcon,
  TrashIcon,
} from "@/components/Icons";
import type {
  EligibilityOpportunityType,
  EligibilityRequirementStatus,
  EligibilityStorageState,
  EligibilityStudentProfile,
  JobRequirementProfile,
  OverallEligibilityResult,
} from "@/types/eligibility";

interface StudentProfileDraft {
  degreeEducation: string;
  cgpa: string;
  percentage: string;
  graduationYear: string;
  experienceMonths: string;
  skills: string[];
}

interface JobFormDraft {
  companyName: string;
  jobRole: string;
  opportunityType: EligibilityOpportunityType;
  minCgpa: string;
  minPercentage: string;
  requiredDegree: string;
  eligibleYearsInput: string;
  requiredSkills: string[];
  minExperienceMonths: string;
  additionalRequirements: string;
  jobPostingUrl: string;
}

function studentProfileToDraft(
  profile: EligibilityStudentProfile
): StudentProfileDraft {
  return {
    degreeEducation: profile.degreeEducation,
    cgpa: profile.cgpa !== null ? String(profile.cgpa) : "",
    percentage: profile.percentage !== null ? String(profile.percentage) : "",
    graduationYear:
      profile.graduationYear !== null ? String(profile.graduationYear) : "",
    experienceMonths:
      profile.experienceMonths !== null ? String(profile.experienceMonths) : "",
    skills: [...profile.skills],
  };
}

function createEmptyJobDraft(): JobFormDraft {
  return {
    companyName: "",
    jobRole: "",
    opportunityType: "internship",
    minCgpa: "",
    minPercentage: "",
    requiredDegree: "",
    eligibleYearsInput: "",
    requiredSkills: [],
    minExperienceMonths: "",
    additionalRequirements: "",
    jobPostingUrl: "",
  };
}

function jobProfileToDraft(job: JobRequirementProfile): JobFormDraft {
  return {
    companyName: job.companyName,
    jobRole: job.jobRole,
    opportunityType: job.opportunityType,
    minCgpa: job.minCgpa !== null ? String(job.minCgpa) : "",
    minPercentage:
      job.minPercentage !== null ? String(job.minPercentage) : "",
    requiredDegree: job.requiredDegree,
    eligibleYearsInput: job.eligibleGraduationYears.join(", "),
    requiredSkills: [...job.requiredSkills],
    minExperienceMonths:
      job.minExperienceMonths !== null ? String(job.minExperienceMonths) : "",
    additionalRequirements: job.additionalRequirements,
    jobPostingUrl: job.jobPostingUrl,
  };
}

function createJobProfileId(): string {
  return `elig-job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

const OVERALL_META: Record<
  OverallEligibilityResult,
  { containerClass: string; badgeClass: string }
> = {
  "meets-all": {
    containerClass: "border-emerald-200 bg-emerald-50/70",
    badgeClass: "border-emerald-200 bg-emerald-100 text-emerald-900",
  },
  "not-met": {
    containerClass: "border-rose-200 bg-rose-50/70",
    badgeClass: "border-rose-200 bg-rose-100 text-rose-900",
  },
  "cannot-determine": {
    containerClass: "border-amber-200 bg-amber-50/70",
    badgeClass: "border-amber-200 bg-amber-100 text-amber-900",
  },
  "no-requirements": {
    containerClass: "border-slate-200 bg-slate-50/80",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-800",
  },
};

const CRITERION_STATUS_META: Record<
  EligibilityRequirementStatus,
  { label: string; badgeClass: string; cardClass: string }
> = {
  meets: {
    label: "Meets requirement",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    cardClass: "border-emerald-200/80 bg-emerald-50/30",
  },
  "does-not-meet": {
    label: "Does not meet requirement",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    cardClass: "border-rose-200/80 bg-rose-50/30",
  },
  "missing-info": {
    label: "Information missing",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-900",
    cardClass: "border-amber-200/80 bg-amber-50/30",
  },
  "not-specified": {
    label: "Not specified by employer",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
    cardClass: "border-slate-200 bg-slate-50/60",
  },
};

const TYPE_LABELS: Record<EligibilityOpportunityType, string> = {
  internship: "Internship",
  "full-time": "Full-time",
  other: "Other",
};

function parseOptionalDecimal(
  raw: string,
  min: number,
  max: number,
  fieldLabel: string
): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, error: null };
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num) || num < min || num > max) {
    return {
      value: null,
      error: `${fieldLabel} must be between ${min} and ${max}.`,
    };
  }
  return { value: Math.round(num * 100) / 100, error: null };
}

function parseOptionalInteger(
  raw: string,
  min: number,
  max: number,
  fieldLabel: string
): { value: number | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: null, error: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return {
      value: null,
      error: `${fieldLabel} must be a whole number between ${min} and ${max}.`,
    };
  }
  const num = Number(trimmed);
  if (!Number.isInteger(num) || num < min || num > max) {
    return {
      value: null,
      error: `${fieldLabel} must be between ${min} and ${max}.`,
    };
  }
  return { value: num, error: null };
}

export function JobEligibilityClient() {
  const { state: workspaceState } = useWorkspace();

  const [initialStore] = useState(() => loadEligibilityState());
  const [eligibilityState, setEligibilityState] =
    useState<EligibilityStorageState>(initialStore.state);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  // Student profile editor state
  const [studentDraft, setStudentDraft] = useState<StudentProfileDraft>(() =>
    studentProfileToDraft(initialStore.state.studentProfile)
  );
  const [studentSkillInput, setStudentSkillInput] = useState("");
  const [studentError, setStudentError] = useState<string | null>(null);
  const [studentNotice, setStudentNotice] = useState<string | null>(null);

  // Job requirement editor state
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobDraft, setJobDraft] = useState<JobFormDraft>(() =>
    createEmptyJobDraft()
  );
  const [jobSkillInput, setJobSkillInput] = useState("");
  const [jobFormError, setJobFormError] = useState<string | null>(null);

  // Confirmations & expanded explanations
  const [confirmDeleteJobId, setConfirmDeleteJobId] = useState<string | null>(
    null
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [expandedCheckIds, setExpandedCheckIds] = useState<
    Record<string, boolean>
  >({});

  const assessmentSectionRef = useRef<HTMLElement | null>(null);

  const persistNext = (
    updater: (prev: EligibilityStorageState) => EligibilityStorageState
  ) => {
    const next: EligibilityStorageState = {
      ...updater(eligibilityState),
      updatedAt: new Date().toISOString(),
    };
    setEligibilityState(next);
    setStorageAvailable(saveEligibilityState(next));
  };

  const showStudentNotice = (msg: string) => {
    setStudentNotice(msg);
    window.setTimeout(() => {
      setStudentNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const selectedJob = useMemo(() => {
    if (eligibilityState.jobProfiles.length === 0) {
      return null;
    }
    return (
      eligibilityState.jobProfiles.find(
        (j) => j.id === eligibilityState.selectedJobId
      ) ?? eligibilityState.jobProfiles[0]
    );
  }, [eligibilityState.jobProfiles, eligibilityState.selectedJobId]);

  const assessment = useMemo(() => {
    if (!selectedJob) {
      return null;
    }
    return evaluateJobEligibility(eligibilityState.studentProfile, selectedJob);
  }, [eligibilityState.studentProfile, selectedJob]);

  // Student Profile handlers
  const handleAddStudentSkills = () => {
    const tokens = parseSkillTokens(studentSkillInput);
    if (tokens.length === 0) {
      return;
    }
    const merged = sanitizeSkillList([...studentDraft.skills, ...tokens]);
    setStudentDraft((prev) => ({ ...prev, skills: merged }));
    setStudentSkillInput("");
  };

  const handleRemoveStudentSkill = (skillToRemove: string) => {
    setStudentDraft((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleImportFromWorkspace = () => {
    const seeded = buildStudentProfileSeedFromWorkspace(
      workspaceState,
      eligibilityState.studentProfile
    );
    // Also merge unsaved skills/degree from draft cleanly
    const mergedSkills = sanitizeSkillList([
      ...studentDraft.skills,
      ...seeded.skills,
    ]);
    const nextDegree =
      studentDraft.degreeEducation.trim() || seeded.degreeEducation;

    const nextProfile: EligibilityStudentProfile = {
      degreeEducation: nextDegree,
      cgpa: eligibilityState.studentProfile.cgpa,
      percentage: eligibilityState.studentProfile.percentage,
      graduationYear: eligibilityState.studentProfile.graduationYear,
      experienceMonths: eligibilityState.studentProfile.experienceMonths,
      skills: mergedSkills,
    };

    setStudentDraft((prev) => ({
      ...prev,
      degreeEducation: nextDegree,
      skills: mergedSkills,
    }));
    persistNext((prev) => ({
      ...prev,
      studentProfile: nextProfile,
    }));
    setStudentError(null);
    showStudentNotice(
      "Imported workspace degree and skills into your eligibility copy."
    );
  };

  const handleSaveStudentProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStudentError(null);

    const cgpaParsed = parseOptionalDecimal(studentDraft.cgpa, 0, 10, "CGPA");
    if (cgpaParsed.error) {
      setStudentError(cgpaParsed.error);
      return;
    }

    const pctParsed = parseOptionalDecimal(
      studentDraft.percentage,
      0,
      100,
      "Percentage"
    );
    if (pctParsed.error) {
      setStudentError(pctParsed.error);
      return;
    }

    const gradParsed = parseOptionalInteger(
      studentDraft.graduationYear,
      1990,
      2040,
      "Graduation year"
    );
    if (gradParsed.error) {
      setStudentError(gradParsed.error);
      return;
    }

    const expParsed = parseOptionalInteger(
      studentDraft.experienceMonths,
      0,
      600,
      "Experience (months)"
    );
    if (expParsed.error) {
      setStudentError(expParsed.error);
      return;
    }

    const pendingSkillTokens = studentSkillInput.trim()
      ? parseSkillTokens(studentSkillInput)
      : [];
    const finalSkills = sanitizeSkillList([
      ...studentDraft.skills,
      ...pendingSkillTokens,
    ]);

    const nextProfile: EligibilityStudentProfile = {
      degreeEducation: studentDraft.degreeEducation
        .trim()
        .slice(0, ELIGIBILITY_TEXT_LIMITS.degreeEducation),
      cgpa: cgpaParsed.value,
      percentage: pctParsed.value,
      graduationYear: gradParsed.value,
      experienceMonths: expParsed.value,
      skills: finalSkills,
    };

    setStudentSkillInput("");
    setStudentDraft(studentProfileToDraft(nextProfile));
    persistNext((prev) => ({
      ...prev,
      studentProfile: nextProfile,
    }));
    showStudentNotice("Saved your eligibility profile locally.");
  };

  // Job Requirement handlers
  const openNewJobForm = () => {
    setEditingJobId(null);
    setJobDraft(createEmptyJobDraft());
    setJobSkillInput("");
    setJobFormError(null);
    setIsJobFormOpen(true);
  };

  const openEditJobForm = (job: JobRequirementProfile) => {
    setEditingJobId(job.id);
    setJobDraft(jobProfileToDraft(job));
    setJobSkillInput("");
    setJobFormError(null);
    setIsJobFormOpen(true);
    setConfirmDeleteJobId(null);
  };

  const closeJobForm = () => {
    setIsJobFormOpen(false);
    setEditingJobId(null);
    setJobDraft(createEmptyJobDraft());
    setJobSkillInput("");
    setJobFormError(null);
  };

  const handleAddJobSkills = () => {
    const tokens = parseSkillTokens(jobSkillInput);
    if (tokens.length === 0) {
      return;
    }
    setJobDraft((prev) => ({
      ...prev,
      requiredSkills: sanitizeSkillList([...prev.requiredSkills, ...tokens]),
    }));
    setJobSkillInput("");
  };

  const handleRemoveJobSkill = (skillToRemove: string) => {
    setJobDraft((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSaveJobProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setJobFormError(null);

    const jobRole = jobDraft.jobRole
      .trim()
      .slice(0, ELIGIBILITY_TEXT_LIMITS.jobRole);
    if (!jobRole) {
      setJobFormError("Job Role is required.");
      return;
    }

    const minCgpa = parseOptionalDecimal(
      jobDraft.minCgpa,
      0,
      10,
      "Minimum CGPA"
    );
    if (minCgpa.error) {
      setJobFormError(minCgpa.error);
      return;
    }

    const minPercentage = parseOptionalDecimal(
      jobDraft.minPercentage,
      0,
      100,
      "Minimum percentage"
    );
    if (minPercentage.error) {
      setJobFormError(minPercentage.error);
      return;
    }

    const minExperience = parseOptionalInteger(
      jobDraft.minExperienceMonths,
      0,
      600,
      "Minimum experience (months)"
    );
    if (minExperience.error) {
      setJobFormError(minExperience.error);
      return;
    }

    const yearResult = parseGraduationYearTokens(jobDraft.eligibleYearsInput);
    if (yearResult.invalidTokens.length > 0) {
      setJobFormError(
        `Invalid graduation year(s): ${yearResult.invalidTokens.join(", ")}. Use 4-digit years between 1990 and 2040.`
      );
      return;
    }

    if (!isValidOptionalHttpUrl(jobDraft.jobPostingUrl)) {
      setJobFormError(
        "Job posting URL must begin with https:// or http:// (or leave it empty)."
      );
      return;
    }

    if (
      !editingJobId &&
      eligibilityState.jobProfiles.length >= MAX_JOB_PROFILES
    ) {
      setJobFormError(
        `Maximum limit of ${MAX_JOB_PROFILES} job profiles reached. Delete an older profile before adding a new one.`
      );
      return;
    }

    const pendingJobSkills = jobSkillInput.trim()
      ? parseSkillTokens(jobSkillInput)
      : [];
    const finalJobSkills = sanitizeSkillList([
      ...jobDraft.requiredSkills,
      ...pendingJobSkills,
    ]);

    const nowIso = new Date().toISOString();
    const companyName = jobDraft.companyName
      .trim()
      .slice(0, ELIGIBILITY_TEXT_LIMITS.companyName);
    const requiredDegree = jobDraft.requiredDegree
      .trim()
      .slice(0, ELIGIBILITY_TEXT_LIMITS.requiredDegree);
    const additionalRequirements = jobDraft.additionalRequirements
      .trim()
      .slice(0, ELIGIBILITY_TEXT_LIMITS.additionalRequirements);
    const safeUrl = sanitizeHttpUrl(jobDraft.jobPostingUrl);

    if (editingJobId) {
      persistNext((prev) => ({
        ...prev,
        jobProfiles: prev.jobProfiles.map((item) =>
          item.id === editingJobId
            ? {
                ...item,
                companyName,
                jobRole,
                opportunityType: jobDraft.opportunityType,
                minCgpa: minCgpa.value,
                minPercentage: minPercentage.value,
                requiredDegree,
                eligibleGraduationYears: yearResult.years,
                requiredSkills: finalJobSkills,
                minExperienceMonths: minExperience.value,
                additionalRequirements,
                jobPostingUrl: safeUrl,
                updatedAt: nowIso,
              }
            : item
        ),
        selectedJobId: editingJobId,
      }));
    } else {
      const newJob: JobRequirementProfile = {
        id: createJobProfileId(),
        companyName,
        jobRole,
        opportunityType: jobDraft.opportunityType,
        minCgpa: minCgpa.value,
        minPercentage: minPercentage.value,
        requiredDegree,
        eligibleGraduationYears: yearResult.years,
        requiredSkills: finalJobSkills,
        minExperienceMonths: minExperience.value,
        additionalRequirements,
        jobPostingUrl: safeUrl,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      persistNext((prev) => ({
        ...prev,
        jobProfiles: [newJob, ...prev.jobProfiles],
        selectedJobId: newJob.id,
      }));
    }

    closeJobForm();
  };

  const handleSelectJobForAssessment = (jobId: string) => {
    persistNext((prev) => ({
      ...prev,
      selectedJobId: jobId,
    }));
    assessmentSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const handleConfirmDeleteJob = (jobId: string) => {
    persistNext((prev) => {
      const remaining = prev.jobProfiles.filter((j) => j.id !== jobId);
      const nextSelectedId =
        prev.selectedJobId === jobId
          ? remaining[0]?.id ?? null
          : prev.selectedJobId;
      return {
        ...prev,
        jobProfiles: remaining,
        selectedJobId: nextSelectedId,
      };
    });
    setConfirmDeleteJobId(null);
    if (editingJobId === jobId) {
      closeJobForm();
    }
  };

  const handleClearAllEligibility = () => {
    const cleared = clearEligibilityState();
    const empty = createDefaultEligibilityState();
    setEligibilityState(empty);
    setStorageAvailable(cleared);
    setStudentDraft(studentProfileToDraft(empty.studentProfile));
    setStudentSkillInput("");
    setStudentError(null);
    setStudentNotice(null);
    closeJobForm();
    setConfirmClearAll(false);
    setConfirmDeleteJobId(null);
  };

  const toggleExplanation = (id: string) => {
    setExpandedCheckIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Disclaimers */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 text-purple-700">
              <EligibilityIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Job Eligibility Checker
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Compare your degree, CGPA, percentage, graduation year, skills,
                and experience against stated job or internship requirements
                using transparent, deterministic rules.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                <span>Reset Eligibility Data</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearAllEligibility}
                  className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Rule-Based Estimate & Privacy Notices */}
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                Rule-Based Estimate Only:
              </strong>{" "}
              {ELIGIBILITY_DISCLAIMER}
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                Local Storage &amp; Privacy:
              </strong>{" "}
              Saved separately in this browser (`jobready_eligibility_v1`). Do
              not enter passwords, government IDs, or confidential documents.
            </p>
          </div>
        </div>

        {!storageAvailable && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">
                Browser storage (`localStorage`) is unavailable:
              </span>{" "}
              Eligibility checks work during this session, but changes will not
              persist after reloading.
            </p>
          </div>
        )}
      </section>

      {/* Main Two-Column Setup Grid: Student Eligibility Profile + Saved Job Profiles */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Student Eligibility Profile */}
        <section
          aria-labelledby="student-elig-heading"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="student-elig-heading"
                className="text-base font-bold text-slate-900"
              >
                Your Eligibility Profile
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Stored separately from your main Workspace Profile.
              </p>
            </div>

            <button
              type="button"
              onClick={handleImportFromWorkspace}
              className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
            >
              Import Workspace Profile
            </button>
          </div>

          <form onSubmit={handleSaveStudentProfile} className="mt-4 space-y-4">
            {studentError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900"
              >
                {studentError}
              </div>
            )}

            {studentNotice && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800"
              >
                <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{studentNotice}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="stu-degree"
                className="block text-xs font-semibold text-slate-700"
              >
                Degree / Education
              </label>
              <input
                id="stu-degree"
                type="text"
                maxLength={ELIGIBILITY_TEXT_LIMITS.degreeEducation}
                value={studentDraft.degreeEducation}
                onChange={(e) =>
                  setStudentDraft((prev) => ({
                    ...prev,
                    degreeEducation: e.target.value,
                  }))
                }
                placeholder="e.g., B.Tech Computer Science or BSc Computer Science"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stu-cgpa"
                  className="block text-xs font-semibold text-slate-700"
                >
                  CGPA (0–10)
                </label>
                <input
                  id="stu-cgpa"
                  type="number"
                  min={0}
                  max={10}
                  step="0.01"
                  value={studentDraft.cgpa}
                  onChange={(e) =>
                    setStudentDraft((prev) => ({ ...prev, cgpa: e.target.value }))
                  }
                  placeholder="e.g., 8.15"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="stu-percentage"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Percentage (0–100)
                </label>
                <input
                  id="stu-percentage"
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={studentDraft.percentage}
                  onChange={(e) =>
                    setStudentDraft((prev) => ({
                      ...prev,
                      percentage: e.target.value,
                    }))
                  }
                  placeholder="e.g., 78.5"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stu-grad-year"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Graduation Year
                </label>
                <input
                  id="stu-grad-year"
                  type="number"
                  min={1990}
                  max={2040}
                  step={1}
                  value={studentDraft.graduationYear}
                  onChange={(e) =>
                    setStudentDraft((prev) => ({
                      ...prev,
                      graduationYear: e.target.value,
                    }))
                  }
                  placeholder="e.g., 2027"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="stu-exp-months"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Experience (Months)
                </label>
                <input
                  id="stu-exp-months"
                  type="number"
                  min={0}
                  max={600}
                  step={1}
                  value={studentDraft.experienceMonths}
                  onChange={(e) =>
                    setStudentDraft((prev) => ({
                      ...prev,
                      experienceMonths: e.target.value,
                    }))
                  }
                  placeholder="e.g., 0 or 3"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="stu-skills-input"
                className="block text-xs font-semibold text-slate-700"
              >
                Your Skills (up to {MAX_ELIGIBILITY_SKILLS})
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="stu-skills-input"
                  type="text"
                  value={studentSkillInput}
                  onChange={(e) => setStudentSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddStudentSkills();
                    }
                  }}
                  placeholder="e.g., TypeScript, React, SQL"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={handleAddStudentSkills}
                  className="shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Add
                </button>
              </div>
              {studentDraft.skills.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {studentDraft.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStudentSkill(skill)}
                        aria-label={`Remove skill ${skill}`}
                        className="cursor-pointer rounded-full p-0.5 text-slate-400 hover:text-rose-600"
                      >
                        <CloseIcon className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-600 sm:text-sm"
            >
              Save Eligibility Profile
            </button>
          </form>
        </section>

        {/* Job Requirement Profiles List & Editor */}
        <section
          aria-labelledby="job-reqs-heading"
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2
                id="job-reqs-heading"
                className="text-base font-bold text-slate-900"
              >
                Job Requirement Profiles ({eligibilityState.jobProfiles.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Save role requirements from job postings and select one to check
                eligibility.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                isJobFormOpen && !editingJobId ? closeJobForm() : openNewJobForm()
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105"
            >
              <PlusIcon className="h-4 w-4" />
              <span>
                {isJobFormOpen && !editingJobId
                  ? "Close Form"
                  : "Add Job Requirements"}
              </span>
            </button>
          </div>

          {/* Add / Edit Job Requirement Form */}
          {isJobFormOpen && (
            <form
              onSubmit={handleSaveJobProfile}
              className="mt-5 space-y-4 rounded-2xl border border-blue-200 bg-blue-50/30 p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {editingJobId
                    ? "Edit Job Requirement Profile"
                    : "New Job Requirement Profile"}
                </h3>
                <button
                  type="button"
                  onClick={closeJobForm}
                  aria-label="Close job requirement form"
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:bg-slate-100"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>

              {jobFormError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-900"
                >
                  {jobFormError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="job-role"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Job Role *
                  </label>
                  <input
                    id="job-role"
                    type="text"
                    required
                    maxLength={ELIGIBILITY_TEXT_LIMITS.jobRole}
                    value={jobDraft.jobRole}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        jobRole: e.target.value,
                      }))
                    }
                    placeholder="e.g., Backend Developer Intern"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-company"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Company Name (optional)
                  </label>
                  <input
                    id="job-company"
                    type="text"
                    maxLength={ELIGIBILITY_TEXT_LIMITS.companyName}
                    value={jobDraft.companyName}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        companyName: e.target.value,
                      }))
                    }
                    placeholder="e.g., Acme Tech"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="job-type"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Opportunity Type
                  </label>
                  <select
                    id="job-type"
                    value={jobDraft.opportunityType}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        opportunityType: e.target
                          .value as EligibilityOpportunityType,
                      }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  >
                    {ELIGIBILITY_OPPORTUNITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="job-min-cgpa"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Minimum CGPA (0–10)
                  </label>
                  <input
                    id="job-min-cgpa"
                    type="number"
                    min={0}
                    max={10}
                    step="0.01"
                    value={jobDraft.minCgpa}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        minCgpa: e.target.value,
                      }))
                    }
                    placeholder="e.g., 7.0"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-min-pct"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Minimum Percentage (0–100)
                  </label>
                  <input
                    id="job-min-pct"
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={jobDraft.minPercentage}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        minPercentage: e.target.value,
                      }))
                    }
                    placeholder="e.g., 65"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="job-degree"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Required Degree (optional)
                  </label>
                  <input
                    id="job-degree"
                    type="text"
                    maxLength={ELIGIBILITY_TEXT_LIMITS.requiredDegree}
                    value={jobDraft.requiredDegree}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        requiredDegree: e.target.value,
                      }))
                    }
                    placeholder="e.g., B.Tech / BSc Computer Science"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-years"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Eligible Graduation Years
                  </label>
                  <input
                    id="job-years"
                    type="text"
                    value={jobDraft.eligibleYearsInput}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        eligibleYearsInput: e.target.value,
                      }))
                    }
                    placeholder="e.g., 2026, 2027"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-exp"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Min Experience (Months)
                  </label>
                  <input
                    id="job-exp"
                    type="number"
                    min={0}
                    max={600}
                    step={1}
                    value={jobDraft.minExperienceMonths}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        minExperienceMonths: e.target.value,
                      }))
                    }
                    placeholder="e.g., 0 or 6"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="job-skills-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Required Skills (comma-separated or add one by one)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="job-skills-input"
                    type="text"
                    value={jobSkillInput}
                    onChange={(e) => setJobSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddJobSkills();
                      }
                    }}
                    placeholder="e.g., Java, SQL, REST APIs"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  <button
                    type="button"
                    onClick={handleAddJobSkills}
                    className="shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Add
                  </button>
                </div>
                {jobDraft.requiredSkills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {jobDraft.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-medium text-blue-800"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveJobSkill(skill)}
                          aria-label={`Remove required skill ${skill}`}
                          className="cursor-pointer rounded-full p-0.5 text-slate-400 hover:text-rose-600"
                        >
                          <CloseIcon className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="job-url"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Job Posting URL (HTTP/HTTPS, optional)
                  </label>
                  <input
                    id="job-url"
                    type="url"
                    maxLength={300}
                    value={jobDraft.jobPostingUrl}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        jobPostingUrl: e.target.value,
                      }))
                    }
                    placeholder="https://careers.example.com/role"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="job-notes"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Additional Requirements (optional)
                  </label>
                  <input
                    id="job-notes"
                    type="text"
                    maxLength={ELIGIBILITY_TEXT_LIMITS.additionalRequirements}
                    value={jobDraft.additionalRequirements}
                    onChange={(e) =>
                      setJobDraft((prev) => ({
                        ...prev,
                        additionalRequirements: e.target.value,
                      }))
                    }
                    placeholder="e.g., No active backlogs, onsite Bengaluru"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeJobForm}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  {editingJobId ? "Save Job Profile" : "Save & Check Eligibility"}
                </button>
              </div>
            </form>
          )}

          {/* Saved Job Profiles List */}
          {eligibilityState.jobProfiles.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
              <EligibilityIcon className="mx-auto h-8 w-8 text-slate-400" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">
                No job requirement profiles saved yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                Add the criteria from an internship or job posting you are
                considering, then run an eligibility comparison against your
                profile.
              </p>
              {!isJobFormOpen && (
                <button
                  type="button"
                  onClick={openNewJobForm}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add First Job Profile
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {eligibilityState.jobProfiles.map((job) => {
                const isSelected = selectedJob?.id === job.id;
                const specs: string[] = [];
                if (job.requiredDegree) specs.push(job.requiredDegree);
                if (job.minCgpa !== null) specs.push(`CGPA >= ${job.minCgpa}`);
                if (job.minPercentage !== null) {
                  specs.push(`${job.minPercentage}%+`);
                }
                if (job.eligibleGraduationYears.length > 0) {
                  specs.push(`Batch ${job.eligibleGraduationYears.join("/")}`);
                }
                if (job.requiredSkills.length > 0) {
                  specs.push(
                    `${job.requiredSkills.length} skill${job.requiredSkills.length === 1 ? "" : "s"}`
                  );
                }
                if (job.minExperienceMonths !== null) {
                  specs.push(`${job.minExperienceMonths}m+ exp`);
                }

                return (
                  <li
                    key={job.id}
                    className={`rounded-2xl border p-4 transition-colors ${
                      isSelected
                        ? "border-blue-300 bg-blue-50/40"
                        : "border-slate-200/90 bg-slate-50/50"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                            {TYPE_LABELS[job.opportunityType]}
                          </span>
                          {isSelected && (
                            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                              Selected for Check
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                          {job.jobRole}
                          {job.companyName ? ` · ${job.companyName}` : ""}
                        </h3>

                        <p className="text-xs text-slate-600">
                          {specs.length > 0
                            ? specs.join(" · ")
                            : "No specific eligibility criteria entered"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSelectJobForAssessment(job.id)}
                          className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "border border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50"
                          }`}
                        >
                          {isSelected ? "Active Assessment" : "Check Eligibility"}
                        </button>

                        {job.jobPostingUrl && (
                          <a
                            href={job.jobPostingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                          >
                            <span>Posting</span>
                            <ExternalLinkIcon className="h-3 w-3" />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditJobForm(job)}
                          className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </button>

                        {confirmDeleteJobId !== job.id ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteJobId(job.id)}
                            aria-label={`Delete job requirement ${job.jobRole}`}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmDeleteJob(job.id)}
                              className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteJobId(null)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Eligibility Assessment Output */}
      {selectedJob && assessment && (
        <section
          ref={assessmentSectionRef}
          aria-labelledby="assessment-heading"
          className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7"
        >
          {/* Overall Banner */}
          <div
            className={`rounded-2xl border p-5 ${OVERALL_META[assessment.overallResult].containerClass}`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${OVERALL_META[assessment.overallResult].badgeClass}`}
                  >
                    {assessment.overallLabel}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    Evaluating: {selectedJob.jobRole}
                    {selectedJob.companyName
                      ? ` at ${selectedJob.companyName}`
                      : ""}
                  </span>
                </div>
                <h2
                  id="assessment-heading"
                  className="text-lg font-bold text-slate-900 sm:text-xl"
                >
                  Eligibility Assessment
                </h2>
                <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {assessment.overallSummary}
                </p>
              </div>
            </div>

            {assessment.reasonSummary.length > 0 && (
              <ul className="mt-4 space-y-1 border-t border-slate-200/70 pt-3 text-xs text-slate-700">
                {assessment.reasonSummary.map((reason) => (
                  <li key={reason} className="flex items-start gap-2">
                    <span aria-hidden="true" className="mt-1 text-slate-500">
                      •
                    </span>
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 4-Bucket Summary Counts */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
              <p className="text-xs font-semibold text-emerald-800">
                Met Requirements
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-950">
                {assessment.metChecks.length}
              </p>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-3.5">
              <p className="text-xs font-semibold text-rose-800">
                Unmet Requirements
              </p>
              <p className="mt-1 text-xl font-bold text-rose-950">
                {assessment.unmetChecks.length}
              </p>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
              <p className="text-xs font-semibold text-amber-800">
                Information Missing
              </p>
              <p className="mt-1 text-xl font-bold text-amber-950">
                {assessment.missingInfoChecks.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-slate-600">
                Not Specified
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {assessment.notSpecifiedChecks.length}
              </p>
            </div>
          </div>

          {/* Criterion-by-Criterion Breakdown with Expandable Explanations */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-900">
              Requirement-by-Requirement Breakdown
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {assessment.checks.map((check) => {
                const statusMeta = CRITERION_STATUS_META[check.status];
                const isExpanded = Boolean(expandedCheckIds[check.id]);

                return (
                  <div
                    key={check.id}
                    className={`rounded-2xl border p-4 ${statusMeta.cardClass}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">
                          {check.label}
                        </h4>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-white/80 px-2.5 py-1.5">
                        <dt className="font-semibold text-slate-500">
                          Your Profile
                        </dt>
                        <dd className="mt-0.5 font-medium text-slate-900">
                          {check.studentValueText}
                        </dd>
                      </div>
                      <div className="rounded-lg bg-white/80 px-2.5 py-1.5">
                        <dt className="font-semibold text-slate-500">
                          Employer Requirement
                        </dt>
                        <dd className="mt-0.5 font-medium text-slate-900">
                          {check.requirementValueText}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-2.5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleExplanation(check.id)}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-700"
                      >
                        {isExpanded ? (
                          <ArrowUpIcon className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownIcon className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isExpanded ? "Hide explanation" : "Explain rule"}
                        </span>
                      </button>

                      {isExpanded && (
                        <p className="mt-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600">
                          {check.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skills Match & Gaps */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Required Skills You Already Have
              </h3>
              {selectedJob.requiredSkills.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  No required skills were specified on this job profile.
                </p>
              ) : assessment.matchedSkills.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  {eligibilityState.studentProfile.skills.length === 0
                    ? "Add your skills in Your Eligibility Profile above to compare matches."
                    : "None of your listed skills exactly matched the required skills yet."}
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {assessment.matchedSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"
                    >
                      <CheckIcon className="h-3 w-3" />
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Skills Still Needed for This Role
              </h3>
              {selectedJob.requiredSkills.length === 0 ? (
                <p className="mt-2 text-xs text-slate-600">
                  No required skills were specified on this job profile.
                </p>
              ) : assessment.missingSkills.length === 0 ? (
                <p className="mt-2 text-xs text-emerald-800 font-medium">
                  You have listed all stated required skills for this profile.
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {assessment.missingSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Additional Requirements Note */}
          {assessment.additionalRequirementsNote && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h3 className="text-sm font-bold text-slate-900">
                Additional Employer Requirements (Manual Review)
              </h3>
              <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-700 sm:text-sm">
                {assessment.additionalRequirementsNote}
              </p>
            </div>
          )}

          {/* Practical Next Steps */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5">
            <h3 className="text-sm font-bold text-slate-900">
              Practical Next Steps
            </h3>
            <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {assessment.nextSteps.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/workspace/skill-gaps"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700"
              >
                <span>Open Skill Gap Analyzer</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/workspace/applications"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:text-blue-700"
              >
                <span>Open Application Tracker</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
