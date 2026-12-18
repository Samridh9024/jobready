"use client";

import { SAMPLE_CAREER_PATHS, SELECTABLE_SKILLS } from "@/data/career-data";
import { CheckCircleIcon, InfoIcon, SkillGapIcon } from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type { SkillPriority } from "@/types/workspace";

const PRIORITY_ORDER: Record<SkillPriority, number> = {
  High: 0,
  Medium: 1,
  Foundational: 2,
};

function getPriorityBadgeClass(priority: SkillPriority): string {
  switch (priority) {
    case "High":
      return "border-purple-200 bg-purple-50 text-purple-800";
    case "Medium":
      return "border-blue-200 bg-blue-50 text-blue-800";
    case "Foundational":
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export function SkillGapAnalyzerClient() {
  const { state, setTargetCareer, toggleKnownSkill, toggleCompletedSkill } =
    useWorkspace();

  const selectedCareerId =
    state.skillGap.targetCareerId ||
    state.profile.targetCareerId ||
    SAMPLE_CAREER_PATHS[0].id;

  const targetCareer =
    SAMPLE_CAREER_PATHS.find((c) => c.id === selectedCareerId) ??
    SAMPLE_CAREER_PATHS[0];

  const knownSet = new Set(state.skillGap.knownSkills);
  const completedSet = new Set(state.skillGap.completedSkills);

  const sortedSkills = [...targetCareer.coreSkills].sort(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
  );

  const readySkills = sortedSkills.filter(
    (skill) => knownSet.has(skill.name) || completedSet.has(skill.name)
  );
  const missingSkills = sortedSkills.filter(
    (skill) => !knownSet.has(skill.name) && !completedSet.has(skill.name)
  );

  const readinessPercent = Math.round(
    (readySkills.length / sortedSkills.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <SkillGapIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Skill Gap Analyzer
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Choose a target career, mark the skills you already have, review
                prioritized gaps, and check off skills as you learn them.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Sample Skill Checklist (Not Live Job Data)
          </span>
        </div>
      </section>

      {/* Target Career + Current Skills Selector */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <label
            htmlFor="skill-gap-career"
            className="text-sm font-bold text-slate-900"
          >
            1. Select Target Career
          </label>
          <select
            id="skill-gap-career"
            value={targetCareer.id}
            onChange={(e) => setTargetCareer(e.target.value, "skill-gaps")}
            className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {SAMPLE_CAREER_PATHS.map((career) => (
              <option key={career.id} value={career.id}>
                {career.title}
              </option>
            ))}
          </select>

          <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
            {targetCareer.summary}
          </p>

          <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-700">Sample Role Readiness</span>
              <span className="text-blue-700">
                {readySkills.length} / {sortedSkills.length} ({readinessPercent}
                %)
              </span>
            </div>
            <div
              className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white"
              role="progressbar"
              aria-valuenow={readinessPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Skill readiness ${readinessPercent} percent`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
                style={{ width: `${readinessPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900">
            2. Select Skills You Already Know
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Toggle any skills you are already comfortable using in coursework or
            projects.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {SELECTABLE_SKILLS.map((skill) => {
              const isKnown = knownSet.has(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  aria-pressed={isKnown}
                  onClick={() => toggleKnownSkill(skill)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                    isKnown
                      ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-200 hover:bg-blue-50/60"
                  }`}
                >
                  {isKnown ? "✓ " : "+ "}
                  {skill}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Missing Skills & Completed Skills Comparison */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Missing Skills with Priorities */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Missing Skills &amp; Suggested Priorities ({missingSkills.length})
              </h2>
              <p className="text-xs text-slate-500">
                Ordered from High priority to Foundational for{" "}
                {targetCareer.title}.
              </p>
            </div>
          </div>

          {missingSkills.length === 0 ? (
            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-6 text-center">
              <CheckCircleIcon className="mx-auto h-8 w-8 text-blue-600" />
              <p className="mt-2 text-sm font-bold text-slate-900">
                All sample skills covered for {targetCareer.title}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Head to Interview Preparation or build the suggested project to
                strengthen real-world confidence.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {missingSkills.map((skill) => (
                <li
                  key={skill.name}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {skill.name}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClass(
                          skill.priority
                        )}`}
                      >
                        {skill.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {skill.studyTip}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompletedSkill(skill.name)}
                    className="shrink-0 cursor-pointer rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Mark Completed
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Known & Completed Skills */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            Covered &amp; Completed Skills ({readySkills.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Skills from the sample list you already know or marked completed.
          </p>

          {readySkills.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
              <p className="text-xs leading-relaxed text-slate-500">
                No role skills matched yet. Select known skills above or click{" "}
                <strong>Mark Completed</strong> on any gap to record progress.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {readySkills.map((skill) => {
                const markedCompleted = completedSet.has(skill.name);
                return (
                  <li
                    key={skill.name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/40 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircleIcon className="h-4 w-4 shrink-0 text-blue-600" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 sm:text-sm">
                          {skill.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {markedCompleted
                            ? "Marked completed in tracker"
                            : "Listed under known skills"}
                        </p>
                      </div>
                    </div>

                    {markedCompleted && (
                      <button
                        type="button"
                        onClick={() => toggleCompletedSkill(skill.name)}
                        className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 hover:bg-white hover:text-slate-800"
                      >
                        Undo
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
