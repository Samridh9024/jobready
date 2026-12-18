"use client";

import Link from "next/link";
import {
  INTEREST_OPTIONS,
  SAMPLE_CAREER_PATHS,
  SELECTABLE_SKILLS,
} from "@/data/career-data";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CompassIcon,
  InfoIcon,
} from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

export function CareerPathFinderClient() {
  const {
    state,
    toggleInterest,
    toggleFinderSkill,
    resetCareerFinder,
    setTargetCareer,
  } = useWorkspace();

  const { selectedInterests, selectedSkills } = state.careerFinder;
  const hasSelections =
    selectedInterests.length > 0 || selectedSkills.length > 0;

  const rankedCareers = SAMPLE_CAREER_PATHS.map((career) => {
    const matchedInterests = INTEREST_OPTIONS.filter(
      (opt) =>
        selectedInterests.includes(opt.id) &&
        career.interestTags.includes(opt.id)
    ).map((opt) => opt.label);

    const coreSkillNames = career.coreSkills.map((s) => s.name);
    const matchedSkills = selectedSkills.filter((skill) =>
      coreSkillNames.includes(skill)
    );
    const missingSkills = coreSkillNames.filter(
      (skill) => !selectedSkills.includes(skill)
    );

    const score = matchedInterests.length * 2 + matchedSkills.length;

    return {
      career,
      matchedInterests,
      matchedSkills,
      missingSkills,
      score,
    };
  }).sort((a, b) => b.score - a.score);

  const visibleMatches = hasSelections
    ? rankedCareers.filter((item) => item.score > 0)
    : rankedCareers;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
              <CompassIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Career Path Finder
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Select your interests and current skills to see which early-career
                tech paths align best with what you enjoy and already know.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Sample Recommendations (Not Live Market Data)
          </span>
        </div>
      </section>

      {/* Selection Controls */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-slate-900">
            1. Select Your Interests &amp; Current Skills
          </h2>
          {hasSelections && (
            <button
              type="button"
              onClick={resetCareerFinder}
              className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
            >
              Clear Selections
            </button>
          )}
        </div>

        <div className="mt-5 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              What kind of work interests you?
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => {
                const active = selectedInterests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleInterest(interest.id)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      active
                        ? "border-purple-600 bg-purple-600 text-white shadow-xs"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-purple-200 hover:bg-purple-50/60"
                    }`}
                  >
                    {interest.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Which skills have you learned or practiced?
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SELECTABLE_SKILLS.map((skill) => {
                const active = selectedSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleFinderSkill(skill)}
                    className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:border-blue-200 hover:bg-blue-50/60"
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      <section aria-labelledby="career-matches-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="career-matches-heading"
            className="text-lg font-bold text-slate-900"
          >
            {hasSelections
              ? `2. Sample Matched Paths (${visibleMatches.length})`
              : "2. Browse All Sample Career Paths"}
          </h2>
          {!hasSelections && (
            <span className="text-xs text-slate-500">
              Select interests or skills above to personalize this ranking.
            </span>
          )}
        </div>

        {visibleMatches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No direct overlap found for that combination yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adding another interest or skill, or clear selections to browse
              all sample career paths.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {visibleMatches.map(
              ({ career, matchedInterests, matchedSkills, missingSkills }) => {
                const isTarget = state.profile.targetCareerId === career.id;

                return (
                  <article
                    key={career.id}
                    className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-xs transition-all ${
                      isTarget
                        ? "border-blue-500 ring-1 ring-blue-500/20"
                        : "border-slate-200/90"
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-lg font-bold text-slate-900">
                          {career.title}
                        </h3>
                        {isTarget && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                            <CheckCircleIcon className="h-3.5 w-3.5" />
                            Your Target
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {career.summary}
                      </p>

                      {hasSelections && (
                        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 text-xs">
                          <p className="font-bold text-slate-800">
                            Why this matched your selections:
                          </p>
                          <ul className="mt-1.5 space-y-1 text-slate-600">
                            <li>
                              • Matching interests:{" "}
                              {matchedInterests.length > 0
                                ? matchedInterests.join(", ")
                                : "None selected yet"}
                            </li>
                            <li>
                              • Matching skills:{" "}
                              {matchedSkills.length > 0
                                ? matchedSkills.join(", ")
                                : "None selected yet"}
                            </li>
                          </ul>
                        </div>
                      )}

                      <div className="mt-4">
                        <p className="text-xs font-semibold text-slate-700">
                          Key Skills to Build ({missingSkills.length} remaining):
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {career.coreSkills.map((skill) => {
                            const hasSkill = selectedSkills.includes(skill.name);
                            return (
                              <span
                                key={skill.name}
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                  hasSkill
                                    ? "border-blue-200 bg-blue-50 text-blue-800"
                                    : "border-slate-200 bg-white text-slate-600"
                                }`}
                              >
                                {hasSkill ? "✓ " : ""}
                                {skill.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl border border-purple-100 bg-purple-50/50 p-3 text-xs text-slate-700">
                        <span className="font-semibold text-purple-800">
                          Sample Project Idea:{" "}
                        </span>
                        {career.starterProjectIdea}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => setTargetCareer(career.id, "career-paths")}
                        className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                          isTarget
                            ? "bg-blue-50 text-blue-800"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {isTarget
                          ? "Selected as Target Career"
                          : "Set as Target Career"}
                      </button>

                      <Link
                        href="/workspace/skill-gaps"
                        onClick={() => setTargetCareer(career.id, "career-paths")}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Analyze Skill Gaps
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}
