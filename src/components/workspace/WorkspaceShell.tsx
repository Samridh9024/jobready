"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ApplicationsIcon,
  ArrowLeftIcon,
  CloseIcon,
  CodeIcon,
  CompassIcon,
  DashboardGridIcon,
  EligibilityIcon,
  GitHubIcon,
  InfoIcon,
  InterviewIcon,
  JobReadyLogo,
  LearningIcon,
  MenuIcon,
  MockInterviewIcon,
  PortfolioIcon,
  ReadinessIcon,
  ResumeIcon,
  ScamDetectorIcon,
  SkillGapIcon,
  SparklesIcon,
} from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

interface WorkspaceNavItem {
  label: string;
  href: string;
  description: string;
  icon:
    | "dashboard"
    | "readiness"
    | "applications"
    | "eligibility"
    | "scam-detector"
    | "learning"
    | "copilot"
    | "coding"
    | "mock-interview"
    | "portfolio"
    | "github"
    | "resume"
    | "career"
    | "skills"
    | "interview";
}

const WORKSPACE_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    label: "Dashboard",
    href: "/workspace",
    description: "Overview & profile progress",
    icon: "dashboard",
  },
  {
    label: "Placement Readiness",
    href: "/workspace/placement-readiness",
    description: "6-pillar preparation scorecard",
    icon: "readiness",
  },
  {
    label: "Application Tracker",
    href: "/workspace/applications",
    description: "Track jobs, deadlines & stages",
    icon: "applications",
  },
  {
    label: "Job Eligibility",
    href: "/workspace/eligibility",
    description: "Rule-based requirement match",
    icon: "eligibility",
  },
  {
    label: "Scam Detector",
    href: "/workspace/scam-detector",
    description: "Spot suspicious job red flags",
    icon: "scam-detector",
  },
  {
    label: "Learning Hub",
    href: "/workspace/learning",
    description: "Roadmaps & free study links",
    icon: "learning",
  },
  {
    label: "AI Copilot",
    href: "/workspace/copilot",
    description: "Free-tier career mentor",
    icon: "copilot",
  },
  {
    label: "Coding Practice",
    href: "/workspace/coding",
    description: "35-problem DSA tracker",
    icon: "coding",
  },
  {
    label: "Mock Interviews",
    href: "/workspace/mock-interviews",
    description: "Role-based AI & rubric sessions",
    icon: "mock-interview",
  },
  {
    label: "Portfolio Builder",
    href: "/workspace/portfolio",
    description: "Build & export local portfolio",
    icon: "portfolio",
  },
  {
    label: "GitHub Analyzer",
    href: "/workspace/github",
    description: "Public repos & skills check",
    icon: "github",
  },
  {
    label: "Resume Analyzer",
    href: "/workspace/resume",
    description: "Rule-based resume check",
    icon: "resume",
  },
  {
    label: "Career Path Finder",
    href: "/workspace/career-paths",
    description: "Match interests & skills",
    icon: "career",
  },
  {
    label: "Skill Gap Analyzer",
    href: "/workspace/skill-gaps",
    description: "Track missing skills",
    icon: "skills",
  },
  {
    label: "Interview Prep",
    href: "/workspace/interviews",
    description: "Practice questions & notes",
    icon: "interview",
  },
];

function NavIcon({
  name,
  className,
}: {
  name: WorkspaceNavItem["icon"];
  className?: string;
}) {
  switch (name) {
    case "dashboard":
      return <DashboardGridIcon className={className} />;
    case "readiness":
      return <ReadinessIcon className={className} />;
    case "applications":
      return <ApplicationsIcon className={className} />;
    case "eligibility":
      return <EligibilityIcon className={className} />;
    case "scam-detector":
      return <ScamDetectorIcon className={className} />;
    case "learning":
      return <LearningIcon className={className} />;
    case "copilot":
      return <SparklesIcon className={className} />;
    case "coding":
      return <CodeIcon className={className} />;
    case "mock-interview":
      return <MockInterviewIcon className={className} />;
    case "portfolio":
      return <PortfolioIcon className={className} />;
    case "github":
      return <GitHubIcon className={className} />;
    case "resume":
      return <ResumeIcon className={className} />;
    case "career":
      return <CompassIcon className={className} />;
    case "skills":
      return <SkillGapIcon className={className} />;
    case "interview":
      return <InterviewIcon className={className} />;
  }
}

function WorkspaceSkeleton() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading saved student workspace"
    >
      <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
        <div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100/80" />
    </div>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { isHydrated, storageAvailable } = useWorkspace();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70 text-slate-900">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to workspace content
      </a>

      {/* Top Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-controls="workspace-mobile-nav"
              aria-label={
                mobileNavOpen ? "Close workspace menu" : "Open workspace menu"
              }
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden"
            >
              {mobileNavOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <MenuIcon className="h-5 w-5" />
              )}
            </button>

            <Link
              href="/workspace"
              className="flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <JobReadyLogo className="h-8 w-8" />
              <div>
                <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Job<span className="text-blue-600">Ready</span>
                </span>
                <span className="ml-2 hidden rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 sm:inline-block">
                  Student Workspace
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span
              className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 md:inline-flex"
              title="Progress is stored locally in this browser using localStorage."
            >
              <InfoIcon className="h-3.5 w-3.5 text-blue-600" />
              Saved in this browser only
            </span>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:text-sm"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Landing Page
            </Link>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileNavOpen && (
          <nav
            id="workspace-mobile-nav"
            aria-label="Workspace mobile navigation"
            className="border-t border-slate-200 bg-white px-4 py-3 shadow-md lg:hidden"
          >
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {WORKSPACE_NAV_ITEMS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <NavIcon
                      name={item.icon}
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-blue-600" : "text-slate-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Grid: Desktop Sidebar + Page Content */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 space-y-6">
            <nav
              aria-label="Workspace tools navigation"
              className="rounded-2xl border border-slate-200/90 bg-white p-3 shadow-xs"
            >
              <p className="px-3 pt-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Career Workspace
              </p>
              <ul className="space-y-1">
                {WORKSPACE_NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          isActive
                            ? "bg-gradient-to-r from-blue-50 to-purple-50 text-blue-800"
                            : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                      >
                        <NavIcon
                          name={item.icon}
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isActive ? "text-blue-600" : "text-slate-400"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-semibold leading-tight">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
              <p className="text-xs font-bold text-blue-900">
                Local Browser Storage
              </p>
              <p className="mt-1 text-xs leading-relaxed text-blue-800/80">
                Your profile, resume checks, skills, and interview notes stay
                inside this browser only. No password or cloud account is used.
              </p>
            </div>
          </div>
        </aside>

        <main id="workspace-main" className="min-w-0 flex-1">
          {!storageAvailable && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
            >
              Browser storage (`localStorage`) appears restricted in this window.
              You can still use every tool, though changes may not persist after
              reloading.
            </div>
          )}

          {isHydrated ? children : <WorkspaceSkeleton />}
        </main>
      </div>
    </div>
  );
}
