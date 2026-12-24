"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  CodeIcon,
  GitHubIcon,
  InfoIcon,
  MockInterviewIcon,
  PortfolioIcon,
  ReadinessIcon,
  ResumeIcon,
  ShieldIcon,
  SkillGapIcon,
} from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { loadCodingPracticeState } from "@/lib/coding-storage";
import { loadGitHubAnalyzerState } from "@/lib/github-storage";
import { loadMockInterviewState } from "@/lib/mock-interview-storage";
import { loadPortfolioState } from "@/lib/portfolio-storage";
import {
  computePlacementReadiness,
  READINESS_DISCLAIMER,
} from "@/lib/readiness-calculator";
import type {
  PillarStatus,
  ReadinessActionItem,
  ReadinessBand,
  ReadinessPillar,
} from "@/types/readiness";

const BAND_STYLES: Record<
  ReadinessBand,
  { badge: string; bar: string; ring: string }
> = {
  "Early Stage": {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    bar: "bg-slate-500",
    ring: "border-slate-200",
  },
  "Building Foundation": {
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    bar: "bg-amber-500",
    ring: "border-amber-200",
  },
  "Developing Readiness": {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    bar: "bg-blue-600",
    ring: "border-blue-200",
  },
  "Strong Preparation": {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bar: "bg-emerald-600",
    ring: "border-emerald-200",
  },
};

const STATUS_META: Record<
  PillarStatus,
  { label: string; className: string; barClass: string }
> = {
  "not-started": {
    label: "Not started",
    className: "bg-slate-100 text-slate-600 border-slate-200",
    barClass: "bg-slate-300",
  },
  "in-progress": {
    label: "In progress",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    barClass: "bg-blue-600",
  },
  ready: {
    label: "Ready",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    barClass: "bg-emerald-600",
  },
};

const PRIORITY_META: Record<
  ReadinessActionItem["priority"],
  { label: string; className: string }
> = {
  high: {
    label: "High priority",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  medium: {
    label: "Medium priority",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  low: {
    label: "Polish",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
};

function PillarIcon({ id }: { id: ReadinessPillar["id"] }) {
  switch (id) {
    case "profile-skills":
      return <SkillGapIcon className="h-5 w-5 text-blue-600" />;
    case "resume":
      return <ResumeIcon className="h-5 w-5 text-indigo-600" />;
    case "coding-dsa":
      return <CodeIcon className="h-5 w-5 text-violet-600" />;
    case "interview-mock":
      return <MockInterviewIcon className="h-5 w-5 text-purple-600" />;
    case "portfolio":
      return <PortfolioIcon className="h-5 w-5 text-sky-600" />;
    case "github":
      return <GitHubIcon className="h-5 w-5 text-slate-800" />;
  }
}

export function PlacementReadinessClient() {
  const {
    state: workspaceState,
    storageAvailable: workspaceStorageAvailable,
  } = useWorkspace();

  const [codingStore] = useState(() => loadCodingPracticeState());
  const [mockStore] = useState(() => loadMockInterviewState());
  const [portfolioStore] = useState(() => loadPortfolioState());
  const [githubStore] = useState(() => loadGitHubAnalyzerState());
  const [formulaExpanded, setFormulaExpanded] = useState(false);

  const report = useMemo(
    () =>
      computePlacementReadiness({
        workspaceState,
        codingState: codingStore.state,
        mockInterviewState: mockStore.state,
        portfolioState: portfolioStore.state,
        githubState: githubStore.state,
      }),
    [
      workspaceState,
      codingStore.state,
      mockStore.state,
      portfolioStore.state,
      githubStore.state,
    ]
  );

  const restrictedStores = useMemo(() => {
    const unavailable: string[] = [];
    if (!workspaceStorageAvailable) unavailable.push("Workspace & Resume");
    if (!codingStore.storageAvailable) unavailable.push("Coding Practice");
    if (!mockStore.storageAvailable) unavailable.push("Mock Interviews");
    if (!portfolioStore.storageAvailable) unavailable.push("Portfolio Builder");
    if (!githubStore.storageAvailable) unavailable.push("GitHub Analyzer");
    return unavailable;
  }, [
    workspaceStorageAvailable,
    codingStore.storageAvailable,
    mockStore.storageAvailable,
    portfolioStore.storageAvailable,
    githubStore.storageAvailable,
  ]);

  const bandStyle = BAND_STYLES[report.readinessBand];

  return (
    <div className="space-y-6">
      {/* Header & Overall Readiness Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ReadinessIcon className="h-3.5 w-3.5" />
              <span>Phase 5 · Read-Only Preparation Overview</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Placement Readiness Tracker
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
                A transparent, deterministic summary of your JobReady workspace
                progress across profile setup, resume checks, DSA practice,
                interviews, portfolio, and public GitHub presence.
              </p>
            </div>
          </div>

          <div
            className={`flex shrink-0 flex-col items-start rounded-2xl border bg-slate-50/70 p-5 sm:min-w-[260px] ${bandStyle.ring}`}
          >
            <div className="flex w-full items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Overall Preparation
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${bandStyle.badge}`}
              >
                {report.readinessBand}
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                {report.overallScore}
              </span>
              <span className="text-sm font-semibold text-slate-500">
                / {report.maxScore}
              </span>
            </div>

            <div className="mt-3 w-full">
              <div
                role="progressbar"
                aria-label="Overall placement preparation readiness score"
                aria-valuemin={0}
                aria-valuemax={report.maxScore}
                aria-valuenow={report.overallScore}
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${bandStyle.bar}`}
                  style={{ width: `${report.overallScore}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-600">
                {report.startedPillarsCount} of 6 pillars started ·{" "}
                {report.readyPillarsCount} ready
              </p>
            </div>
          </div>
        </div>

        {/* Honesty Disclaimer */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 sm:text-sm">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
          <p>
            <span className="font-semibold text-slate-900">
              Honesty &amp; Scope Notice:
            </span>{" "}
            {READINESS_DISCLAIMER}
          </p>
        </div>

        {/* Restricted Storage Notice */}
        {restrictedStores.length > 0 && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">Browser storage restricted:</span>{" "}
              JobReady could not read local browser storage for{" "}
              {restrictedStores.join(", ")}. Scores for unavailable modules are
              shown conservatively as 0 until storage access is enabled.
            </p>
          </div>
        )}
      </section>

      {/* Six Transparent Pillar Cards */}
      <section aria-labelledby="pillars-heading" className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="pillars-heading"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              Six Readiness Pillars
            </h2>
            <p className="text-sm text-slate-600">
              Every point comes directly from saved workspace records. Unused
              modules remain marked as Not started.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500">
            Total weight: 100 points (20 + 20 + 20 + 20 + 10 + 10)
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {report.pillars.map((pillar) => {
            const statusMeta = STATUS_META[pillar.status];
            const pct =
              pillar.max > 0
                ? Math.round((pillar.earned / pillar.max) * 100)
                : 0;

            return (
              <article
                key={pillar.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                        <PillarIcon id={pillar.id} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {pillar.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {pillar.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {pillar.earned} / {pillar.max} pts
                      </span>
                    </div>
                  </div>

                  {/* Pillar Progress Bar */}
                  <div className="mt-4">
                    <div
                      role="progressbar"
                      aria-label={`${pillar.title} readiness score`}
                      aria-valuemin={0}
                      aria-valuemax={pillar.max}
                      aria-valuenow={pillar.earned}
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${statusMeta.barClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Sub-Metrics */}
                  <ul className="mt-4 space-y-2.5">
                    {pillar.subMetrics.map((metric) => (
                      <li
                        key={metric.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {metric.passed === true ? (
                              <CheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 shrink-0 rounded-full ${
                                  metric.earned > 0
                                    ? "bg-blue-500"
                                    : "bg-slate-300"
                                }`}
                              />
                            )}
                            <span className="text-xs font-semibold text-slate-800">
                              {metric.label}
                            </span>
                          </div>
                          <span className="shrink-0 text-xs font-semibold text-slate-600">
                            {metric.earned} / {metric.max} pts
                          </span>
                        </div>
                        <p className="mt-1 pl-4 text-xs text-slate-600">
                          {metric.detail}
                        </p>
                      </li>
                    ))}
                  </ul>

                  {pillar.extraNotice && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs text-blue-800">
                      <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{pillar.extraNotice}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <span className="text-[11px] text-slate-500">
                    {pillar.formulaNote}
                  </span>
                  <Link
                    href={pillar.href}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <span>{pillar.actionLabel}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Prioritized Next Best Actions */}
      <section
        aria-labelledby="actions-heading"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="actions-heading"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              Prioritized Next Best Actions
            </h2>
            <p className="text-sm text-slate-600">
              Concrete steps generated from incomplete workspace checks to
              strengthen your preparation.
            </p>
          </div>
        </div>

        {report.nextActions.length === 0 ? (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 text-sm text-emerald-900">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-emerald-600" />
            <p>
              All tracked JobReady preparation checks are currently complete.
              Continue practicing new problems, mock sessions, and project
              refinements to stay sharp.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {report.nextActions.map((action) => {
              const priority = PRIORITY_META[action.priority];
              return (
                <div
                  key={action.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${priority.className}`}
                      >
                        {priority.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {action.pillarTitle}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {action.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      {action.description}
                    </p>
                  </div>

                  <Link
                    href={action.href}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                  >
                    <span>{action.actionLabel}</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Expandable Formula & Limitations Section */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <button
          type="button"
          aria-expanded={formulaExpanded}
          aria-controls="readiness-formula-panel"
          onClick={() => setFormulaExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50"
        >
          <div className="flex items-center gap-3">
            <InfoIcon className="h-5 w-5 shrink-0 text-blue-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                How This Score Is Calculated
              </h2>
              <p className="text-xs text-slate-600">
                Inspect exact pillar weights, rounding rules, and what is not
                measured.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700">
            {formulaExpanded ? "Hide details" : "Show details"}
          </span>
        </button>

        {formulaExpanded && (
          <div
            id="readiness-formula-panel"
            className="space-y-4 border-t border-slate-200 px-6 py-5 text-xs leading-relaxed text-slate-700 sm:text-sm"
          >
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="border-b border-slate-200 px-4 py-2.5 font-semibold">
                      Pillar
                    </th>
                    <th className="border-b border-slate-200 px-4 py-2.5 font-semibold">
                      Max Points
                    </th>
                    <th className="border-b border-slate-200 px-4 py-2.5 font-semibold">
                      Calculation Rule
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Profile &amp; Target Role Skills
                    </td>
                    <td className="px-4 py-2.5">20</td>
                    <td className="px-4 py-2.5">
                      5 pts from 5 profile checks + 15 pts from matched core
                      skills of your selected target career (0 skill pts if no
                      target career is selected).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Resume Readiness
                    </td>
                    <td className="px-4 py-2.5">20</td>
                    <td className="px-4 py-2.5">
                      20 &times; (latest saved Resume Analyzer score / 100), or
                      0 if no resume check is saved.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Coding &amp; DSA Practice
                    </td>
                    <td className="px-4 py-2.5">20</td>
                    <td className="px-4 py-2.5">
                      14 &times; (solved / 35) + 6 &times; (topics with &ge;1
                      solved / 7). Needs-review items are not counted as solved.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Interview &amp; Mock Practice
                    </td>
                    <td className="px-4 py-2.5">20</td>
                    <td className="px-4 py-2.5">
                      8 &times; (bank practiced / 10) + 4 pts for &ge;1
                      completed mock session + 8 &times; (average recorded mock
                      score / 5 across AI and Local Rubric evaluations).
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Portfolio Readiness
                    </td>
                    <td className="px-4 py-2.5">10</td>
                    <td className="px-4 py-2.5">
                      6 objective checks worth 10/6 pts each: name &amp;
                      headline, bio, valid contact/link, &ge;3 skills, &ge;1
                      titled project, &ge;1 education entry.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      Public GitHub Presence
                    </td>
                    <td className="px-4 py-2.5">10</td>
                    <td className="px-4 py-2.5">
                      4 checks worth 2.5 pts each from saved public analysis:
                      non-empty bio, &ge;2 original repos, &ge;50% repos with
                      descriptions (requires &gt;0 repos), and &ge;1 repo with
                      topics or valid homepage URL.
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-semibold text-slate-900">
                    <td className="px-4 py-2.5">Total</td>
                    <td className="px-4 py-2.5">100</td>
                    <td className="px-4 py-2.5">
                      Each pillar is rounded and clamped to [0, max]; the total
                      is the sum of the 6 rounded pillars clamped to 0&ndash;100.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-bold text-slate-900">Readiness Bands</h3>
                <ul className="mt-2 space-y-1 text-slate-700">
                  <li>0&ndash;24: Early Stage</li>
                  <li>25&ndash;49: Building Foundation</li>
                  <li>50&ndash;74: Developing Readiness</li>
                  <li>75&ndash;100: Strong Preparation</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-bold text-slate-900">
                  What This Score Does Not Measure
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-700">
                  <li>
                    AI Copilot chat history (privacy-separated and ungraded).
                  </li>
                  <li>
                    Private GitHub repositories, code quality, or commit volume.
                  </li>
                  <li>
                    Recruiter shortlisting, company hiring bars, or live market
                    demand.
                  </li>
                  <li>
                    Real-time code compilation or external interview outcomes.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
