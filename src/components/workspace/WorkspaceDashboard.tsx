"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ACADEMIC_STAGE_OPTIONS,
  DEGREE_TRACK_OPTIONS,
  PRACTICE_INTERVIEW_QUESTIONS,
  SAMPLE_CAREER_PATHS,
} from "@/data/career-data";
import {
  ApplicationsIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CodeIcon,
  CompassIcon,
  EligibilityIcon,
  GitHubIcon,
  InterviewIcon,
  LearningIcon,
  MockInterviewIcon,
  PortfolioIcon,
  ReadinessIcon,
  ResetIcon,
  ResumeIcon,
  ScamDetectorIcon,
  SkillGapIcon,
  SparklesIcon,
} from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type { AcademicStage, DegreeTrack } from "@/types/workspace";

function formatShortTimestamp(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function WorkspaceDashboard() {
  const { state, updateProfile, resetAllProgress } = useWorkspace();

  const [displayName, setDisplayName] = useState(state.profile.displayName);
  const [degreeTrack, setDegreeTrack] = useState<DegreeTrack>(
    state.profile.degreeTrack
  );
  const [academicStage, setAcademicStage] = useState<AcademicStage>(
    state.profile.academicStage
  );
  const [targetCareerId, setTargetCareerId] = useState(
    state.profile.targetCareerId
  );
  const [weeklyHours, setWeeklyHours] = useState(
    state.profile.weeklyHours > 0 ? String(state.profile.weeklyHours) : ""
  );
  const [profileSavedMessage, setProfileSavedMessage] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const profileChecks = [
    {
      label: "First name or nickname",
      done: state.profile.displayName.trim().length > 0,
    },
    { label: "Degree / learner track", done: state.profile.degreeTrack !== "" },
    { label: "Current academic stage", done: state.profile.academicStage !== "" },
    { label: "Target career role", done: state.profile.targetCareerId !== "" },
    { label: "Weekly study goal", done: state.profile.weeklyHours > 0 },
  ];

  const completedProfileCount = profileChecks.filter((c) => c.done).length;
  const profileCompletion = Math.round(
    (completedProfileCount / profileChecks.length) * 100
  );

  const activeCareer =
    SAMPLE_CAREER_PATHS.find(
      (c) =>
        c.id ===
        (state.profile.targetCareerId || state.skillGap.targetCareerId)
    ) ?? SAMPLE_CAREER_PATHS[0];

  const readySkillSet = new Set([
    ...state.skillGap.knownSkills,
    ...state.skillGap.completedSkills,
  ]);
  const matchedRoleSkills = activeCareer.coreSkills.filter((skill) =>
    readySkillSet.has(skill.name)
  ).length;
  const skillReadinessPercent = Math.round(
    (matchedRoleSkills / activeCareer.coreSkills.length) * 100
  );

  const totalQuestions = PRACTICE_INTERVIEW_QUESTIONS.length;
  const practicedCount = state.interviews.practicedIds.length;
  const interviewPercent = Math.round((practicedCount / totalQuestions) * 100);
  const resumeScore = state.resume.lastScore;

  const overallPrepPercent = Math.round(
    ((resumeScore ?? 0) + skillReadinessPercent + interviewPercent) / 3
  );

  const handleSaveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedHours = Number(weeklyHours);
    const cleanHours =
      Number.isFinite(parsedHours) && parsedHours > 0
        ? Math.min(40, Math.round(parsedHours))
        : 0;

    updateProfile(
      {
        displayName: displayName.trim().slice(0, 60),
        degreeTrack,
        academicStage,
        targetCareerId,
        weeklyHours: cleanHours,
      },
      "Updated student profile details"
    );
    setProfileSavedMessage(true);
    window.setTimeout(() => setProfileSavedMessage(false), 3000);
  };

  const handleConfirmReset = () => {
    resetAllProgress();
    setDisplayName("");
    setDegreeTrack("");
    setAcademicStage("");
    setTargetCareerId("");
    setWeeklyHours("");
    setConfirmReset(false);
    setProfileSavedMessage(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Student Dashboard
            </p>
            <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {state.profile.displayName
                ? `Welcome back, ${state.profile.displayName}`
                : "Welcome to Your JobReady Workspace"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Plan your preparation step by step—complete your profile, check
              your resume structure, explore career paths, close skill gaps, and
              practice interview questions. Progress is stored only in this
              browser.
            </p>
          </div>

          <Link
            href="/workspace/resume"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Analyze Resume
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Progress Overview Row */}
      <section
        aria-label="Progress overview"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Profile Completion Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-slate-900">
              Profile Completion
            </h2>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {profileCompletion}%
            </span>
          </div>

          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={profileCompletion}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Profile completion ${profileCompletion} percent`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>

          <ul className="mt-4 space-y-2">
            {profileChecks.map((check) => (
              <li
                key={check.label}
                className="flex items-center gap-2.5 text-xs text-slate-700 sm:text-sm"
              >
                <CheckCircleIcon
                  className={`h-4 w-4 shrink-0 ${
                    check.done ? "text-blue-600" : "text-slate-300"
                  }`}
                />
                <span className={check.done ? "font-medium text-slate-900" : ""}>
                  {check.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Career Preparation Progress Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Career Preparation Progress
              </h2>
              <p className="text-xs text-slate-500">
                Calculated from your saved Resume Check, Skill Gap tracker, and
                Interview Practice.
              </p>
            </div>
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
              {overallPrepPercent}% Overall
            </span>
          </div>

          <div
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={overallPrepPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Overall preparation progress ${overallPrepPercent} percent`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all duration-300"
              style={{ width: `${overallPrepPercent}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <p className="text-xs font-medium text-slate-500">
                Resume Score
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {resumeScore !== null ? `${resumeScore} / 100` : "Not run"}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Rule-based check
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <p className="text-xs font-medium text-slate-500">
                Target Role Skills
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {matchedRoleSkills} / {activeCareer.coreSkills.length}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-slate-500">
                {activeCareer.title}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
              <p className="text-xs font-medium text-slate-500">
                Interview Practice
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {practicedCount} / {totalQuestions}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Questions reviewed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick-Access Career Tools */}
      <section aria-labelledby="quick-tools-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="quick-tools-heading"
            className="text-lg font-bold text-slate-900"
          >
            Career Preparation Tools
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Link
            href="/workspace/resume"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <ResumeIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Resume Analyzer
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Paste your resume text for a transparent, rule-based score and
                section check.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>
                {resumeScore !== null
                  ? `Latest: ${resumeScore}/100`
                  : "Start check"}
              </span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/career-paths"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <CompassIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Career Path Finder
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Pick your interests and current skills to compare sample tech
                career paths.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>
                {state.careerFinder.selectedInterests.length +
                  state.careerFinder.selectedSkills.length >
                0
                  ? `${
                      state.careerFinder.selectedInterests.length +
                      state.careerFinder.selectedSkills.length
                    } selected`
                  : "Explore paths"}
              </span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/skill-gaps"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <SkillGapIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Skill Gap Analyzer
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Compare your skills against a sample checklist and mark items
                completed.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>{skillReadinessPercent}% role readiness</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/interviews"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <InterviewIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Interview Preparation
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Review sample technical &amp; HR questions, reveal answer
                guides, and track notes.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>
                {practicedCount} / {totalQuestions} practiced
              </span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/copilot"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <SparklesIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                AI Copilot
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Ask career, resume, skill-gap, or interview prep questions using
                the Gemini Free Tier.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>Open AI Copilot</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/coding"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <CodeIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Coding Practice
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Track 35 placement DSA problems across 7 topics with hints and
                complexity guides.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>35 DSA problems</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/mock-interviews"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <MockInterviewIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Mock Interviews
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Practice role-based 3- or 5-question sessions with AI or offline
                rubric feedback.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>Start mock session</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/portfolio"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <PortfolioIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Portfolio Builder
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Build your developer portfolio locally and export HTML,
                Markdown, JSON, or PDF.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>Build local portfolio</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/github"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <GitHubIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                GitHub Analyzer
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Inspect public repositories, primary languages, and metadata
                improvement tips.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>Analyze public repos</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/placement-readiness"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <ReadinessIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Placement Readiness
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                View your transparent 6-pillar preparation score and next best
                study actions.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>View readiness tracker</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/applications"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <ApplicationsIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Application Tracker
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Manage job and internship applications, deadlines, interview
                dates, and notes.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>Track applications</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/eligibility"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <EligibilityIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Job Eligibility Checker
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Compare your degree, CGPA, batch year, and skills against job
                requirements.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>Check role eligibility</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/scam-detector"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                <ScamDetectorIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Job Scam Detector
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Scan suspicious job or internship messages locally for payment,
                link, and safety red flags.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-blue-600">
              <span>Scan posting safety</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/workspace/learning"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
          >
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
                <LearningIcon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Learning Roadmap &amp; Hub
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Follow 6 structured role roadmaps and browse 39 free official
                docs, courses, and practice links.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-purple-600">
              <span>Explore learning paths</span>
              <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </section>

      {/* Bottom Row: Profile Form + Recent Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Quick Student Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Your Student Profile
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                First name or nickname only—please avoid entering sensitive
                personal details or passwords.
              </p>
            </div>
            {profileSavedMessage && (
              <span
                role="status"
                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                Saved locally
              </span>
            )}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-xs font-semibold text-slate-700"
              >
                First Name / Nickname
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g., Priya"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="profile-degree"
                className="block text-xs font-semibold text-slate-700"
              >
                Student Group
              </label>
              <select
                id="profile-degree"
                value={degreeTrack}
                onChange={(e) => setDegreeTrack(e.target.value as DegreeTrack)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">Select your track</option>
                {DEGREE_TRACK_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-stage"
                className="block text-xs font-semibold text-slate-700"
              >
                Academic Stage
              </label>
              <select
                id="profile-stage"
                value={academicStage}
                onChange={(e) =>
                  setAcademicStage(e.target.value as AcademicStage)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">Select year / stage</option>
                {ACADEMIC_STAGE_OPTIONS.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-hours"
                className="block text-xs font-semibold text-slate-700"
              >
                Weekly Prep Goal (Hours)
              </label>
              <input
                id="profile-hours"
                type="number"
                min={0}
                max={40}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
                placeholder="e.g., 6"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-career"
                className="block text-xs font-semibold text-slate-700"
              >
                Target Career Role (Sample Tracks)
              </label>
              <select
                id="profile-career"
                value={targetCareerId}
                onChange={(e) => setTargetCareerId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="">Choose a target career</option>
                {SAMPLE_CAREER_PATHS.map((career) => (
                  <option key={career.id} value={career.id}>
                    {career.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Save Profile
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                Reset Local Progress
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Clear saved browser data?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </form>

        {/* Recent Activity Card */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Recent Activity &amp; Saved Progress
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Updates recorded in this browser&apos;s localStorage.
          </p>

          {state.recentActivity.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No saved activity yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Save your student profile, run a resume check, mark skills
                completed, or practice an interview question to track your
                progress here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {state.recentActivity.map((entry) => (
                <li key={entry.id} className="py-3 first:pt-1 last:pb-0">
                  <p className="text-sm font-medium text-slate-800">
                    {entry.summary}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatShortTimestamp(entry.timestamp)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
