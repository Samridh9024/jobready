import {
  SAMPLE_DASHBOARD_SKILLS,
  SAMPLE_RESUME_CHECKS,
  type SampleSkillMetric,
} from "@/data/landing";
import { CheckCircleIcon, CompassIcon, SparklesIcon } from "@/components/Icons";

function getStatusStyles(status: SampleSkillMetric["status"]): {
  badge: string;
  bar: string;
} {
  switch (status) {
    case "Strong":
      return {
        badge: "bg-blue-50 text-blue-700 border-blue-200",
        bar: "bg-blue-600",
      };
    case "In Progress":
      return {
        badge: "bg-purple-50 text-purple-700 border-purple-200",
        bar: "bg-purple-600",
      };
    case "Priority Gap":
      return {
        badge: "bg-slate-100 text-slate-700 border-slate-200",
        bar: "bg-gradient-to-r from-blue-600 to-purple-600",
      };
  }
}

export function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-blue-100/70 via-purple-100/60 to-blue-50/60 blur-2xl"
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
        {/* Window Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/80 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            </div>
            <span className="text-xs font-semibold text-slate-600 sm:text-sm">
              JobReady Student Workspace
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-medium text-purple-700">
            <SparklesIcon className="h-3.5 w-3.5" />
            Sample Preview · Demonstration Data
          </span>
        </div>

        {/* Preview Content Grid */}
        <div className="grid grid-cols-1 gap-4 p-4 sm:gap-5 sm:p-6 lg:grid-cols-12">
          {/* Left Column: Profile & Readiness Summary */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Sample Student Profile
                  </p>
                  <p className="mt-1 text-base font-bold text-slate-900">
                    B.Tech Computer Science
                  </p>
                  <p className="text-xs text-slate-600">
                    Target Track: Junior Software Developer
                  </p>
                </div>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600">
                  <CompassIcon className="h-5 w-5" />
                </span>
              </div>

              <div className="mt-4 rounded-lg border border-slate-200/80 bg-white p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Sample Readiness Indicator
                  </span>
                  <span className="font-bold text-blue-600">72 / 100</span>
                </div>
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={72}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Sample readiness indicator 72 percent"
                >
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-blue-600 to-purple-600" />
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  Illustrative progress bar showing how skill checks and resume
                  updates appear together.
                </p>
              </div>
            </div>

            {/* Sample Resume Review Checklist */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Resume Improvement Checklist
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  Sample
                </span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {SAMPLE_RESUME_CHECKS.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-start gap-2.5 text-xs text-slate-700"
                  >
                    <CheckCircleIcon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        item.done ? "text-blue-600" : "text-slate-300"
                      }`}
                    />
                    <span className={item.done ? "font-medium text-slate-900" : ""}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Skill Gap Snapshot & Roadmap Preview */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Skill Gap Snapshot
                  </h3>
                  <p className="text-xs text-slate-500">
                    Example comparison against an entry-level developer role
                  </p>
                </div>
                <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                  3 Focus Areas
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {SAMPLE_DASHBOARD_SKILLS.map((skill) => {
                  const styles = getStatusStyles(skill.status);
                  return (
                    <div key={skill.name} className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-800">
                          {skill.name}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${styles.badge}`}
                        >
                          {skill.status}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${styles.bar}`}
                          style={{ width: `${skill.percentage}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-500">
                        {skill.levelLabel} ({skill.percentage}% sample benchmark)
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
                <p className="text-xs font-semibold text-blue-700">
                  Next Suggested Milestone
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  Practice SQL Joins &amp; Indexing
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Builds core backend confidence for technical rounds.
                </p>
              </div>
              <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-4">
                <p className="text-xs font-semibold text-purple-700">
                  Interview Prep Focus
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  Project Walkthrough + HR Basics
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Structure clear 2-minute explanations of your college work.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
