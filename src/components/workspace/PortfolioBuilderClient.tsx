"use client";

import { useState } from "react";
import { SAMPLE_CAREER_PATHS } from "@/data/career-data";
import { analyzeResumeText } from "@/lib/resume-analyzer";
import {
  downloadTextFile,
  generatePortfolioHtml,
  generatePortfolioJson,
  generatePortfolioMarkdown,
  getPortfolioExportFilename,
} from "@/lib/portfolio-export";
import {
  clearPortfolioState,
  createDefaultPortfolioState,
  createSamplePortfolioState,
  isValidOptionalHttpUrl,
  loadPortfolioState,
  savePortfolioState,
} from "@/lib/portfolio-storage";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  InfoIcon,
  PlusIcon,
  PortfolioIcon,
  PrinterIcon,
  ResetIcon,
  TrashIcon,
} from "@/components/Icons";
import { PortfolioPreview } from "@/components/workspace/PortfolioPreview";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type {
  PortfolioAchievement,
  PortfolioData,
  PortfolioEducation,
  PortfolioProject,
  PortfolioTheme,
} from "@/types/portfolio";

type EditorTab = "profile" | "projects" | "education" | "skills" | "achievements";
type ViewMode = "split" | "edit" | "preview";

function createItemId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy;
}

export function PortfolioBuilderClient() {
  const { state: workspaceState } = useWorkspace();

  const [initialStore] = useState(() => loadPortfolioState());
  const [portfolio, setPortfolio] = useState<PortfolioData>(initialStore.state);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  const [activeTab, setActiveTab] = useState<EditorTab>("profile");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [skillDraft, setSkillDraft] = useState("");

  const persistPortfolio = (updater: (prev: PortfolioData) => PortfolioData) => {
    const next: PortfolioData = {
      ...updater(portfolio),
      updatedAt: new Date().toISOString(),
    };
    setPortfolio(next);
    setStorageAvailable(savePortfolioState(next));
  };

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 4000);
  };

  const handleImportFromWorkspace = () => {
    const careerId =
      workspaceState.profile.targetCareerId ||
      workspaceState.skillGap.targetCareerId ||
      workspaceState.resume.targetRoleId;
    const career = SAMPLE_CAREER_PATHS.find((c) => c.id === careerId);

    const resumeDetectedSkills =
      workspaceState.resume.resumeText.trim().length >= 30
        ? analyzeResumeText(
            workspaceState.resume.resumeText,
            workspaceState.resume.targetRoleId || "fullstack-developer"
          ).detectedSkills
        : [];

    const mergedSkills = Array.from(
      new Set([
        ...portfolio.skills,
        ...workspaceState.skillGap.knownSkills,
        ...workspaceState.skillGap.completedSkills,
        ...workspaceState.careerFinder.selectedSkills,
        ...resumeDetectedSkills,
      ])
    ).slice(0, 40);

    const degreeTrack = workspaceState.profile.degreeTrack;
    const academicStage = workspaceState.profile.academicStage;
    const generatedHeadline = [
      academicStage && degreeTrack
        ? `${academicStage} ${degreeTrack} Student`
        : degreeTrack || academicStage,
      career ? `Aspiring ${career.title}` : "",
    ]
      .filter(Boolean)
      .join(" · ");

    const nextEducation = [...portfolio.education];
    if (nextEducation.length === 0 && (degreeTrack || academicStage)) {
      nextEducation.push({
        id: createItemId("edu"),
        institution: "",
        degree: degreeTrack || "Undergraduate Studies",
        period: academicStage || "",
        focus: career ? `Preparing for ${career.title}` : "",
      });
    }

    persistPortfolio((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        fullName:
          prev.profile.fullName || workspaceState.profile.displayName || "",
        headline: prev.profile.headline || generatedHeadline,
      },
      skills: mergedSkills,
      education: nextEducation,
    }));

    showNotice(
      "Imported your saved Workspace track and skills into this portfolio draft (original Workspace data was not modified)."
    );
  };

  const handleLoadSample = () => {
    const sample = createSamplePortfolioState();
    setPortfolio(sample);
    setStorageAvailable(savePortfolioState(sample));
    setConfirmReset(false);
    showNotice("Loaded sample student portfolio for preview and editing.");
  };

  const handleResetPortfolio = () => {
    const cleared = clearPortfolioState();
    setPortfolio(createDefaultPortfolioState());
    setStorageAvailable(cleared);
    setConfirmReset(false);
    showNotice("Cleared local portfolio draft.");
  };

  const handleExportHtml = () => {
    const html = generatePortfolioHtml(portfolio);
    downloadTextFile(
      getPortfolioExportFilename(portfolio.profile.fullName, "html"),
      html,
      "text/html;charset=utf-8"
    );
    showNotice("Downloaded standalone HTML portfolio file.");
  };

  const handleExportMarkdown = () => {
    const md = generatePortfolioMarkdown(portfolio);
    downloadTextFile(
      getPortfolioExportFilename(portfolio.profile.fullName, "md"),
      md,
      "text/markdown;charset=utf-8"
    );
    showNotice("Downloaded Markdown portfolio file.");
  };

  const handleExportJson = () => {
    const json = generatePortfolioJson(portfolio);
    downloadTextFile(
      getPortfolioExportFilename(portfolio.profile.fullName, "json"),
      json,
      "application/json;charset=utf-8"
    );
    showNotice("Downloaded JSON portfolio backup.");
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(generatePortfolioMarkdown(portfolio));
      setCopiedMarkdown(true);
      window.setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      setCopiedMarkdown(false);
    }
  };

  const handlePrintPdf = () => {
    const html = generatePortfolioHtml(portfolio);
    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.setAttribute("aria-hidden", "true");
    iframe.srcdoc = html;
    document.body.appendChild(iframe);

    const cleanup = () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        window.setTimeout(cleanup, 1500);
      }
    };
  };

  // Project CRUD + Reorder
  const handleAddProject = () => {
    const newProject: PortfolioProject = {
      id: createItemId("proj"),
      title: "",
      roleOrTag: "",
      summary: "",
      techStack: [],
      highlights: [],
      repoUrl: "",
      liveUrl: "",
    };
    persistPortfolio((prev) => ({
      ...prev,
      projects: [...prev.projects, newProject],
    }));
  };

  const handleUpdateProject = (
    id: string,
    patch: Partial<PortfolioProject>
  ) => {
    persistPortfolio((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleDeleteProject = (id: string) => {
    persistPortfolio((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const handleMoveProject = (index: number, direction: -1 | 1) => {
    persistPortfolio((prev) => ({
      ...prev,
      projects: moveArrayItem(prev.projects, index, direction),
    }));
  };

  // Education CRUD + Reorder
  const handleAddEducation = () => {
    const newEdu: PortfolioEducation = {
      id: createItemId("edu"),
      institution: "",
      degree: "",
      period: "",
      focus: "",
    };
    persistPortfolio((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }));
  };

  const handleUpdateEducation = (
    id: string,
    patch: Partial<PortfolioEducation>
  ) => {
    persistPortfolio((prev) => ({
      ...prev,
      education: prev.education.map((e) =>
        e.id === id ? { ...e, ...patch } : e
      ),
    }));
  };

  const handleDeleteEducation = (id: string) => {
    persistPortfolio((prev) => ({
      ...prev,
      education: prev.education.filter((e) => e.id !== id),
    }));
  };

  const handleMoveEducation = (index: number, direction: -1 | 1) => {
    persistPortfolio((prev) => ({
      ...prev,
      education: moveArrayItem(prev.education, index, direction),
    }));
  };

  // Skills CRUD + Reorder
  const handleAddSkill = () => {
    const clean = skillDraft.trim().slice(0, 50);
    if (!clean || portfolio.skills.includes(clean)) {
      return;
    }
    persistPortfolio((prev) => ({
      ...prev,
      skills: [...prev.skills, clean].slice(0, 40),
    }));
    setSkillDraft("");
  };

  const handleRemoveSkill = (skill: string) => {
    persistPortfolio((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleMoveSkill = (index: number, direction: -1 | 1) => {
    persistPortfolio((prev) => ({
      ...prev,
      skills: moveArrayItem(prev.skills, index, direction),
    }));
  };

  // Achievements CRUD + Reorder
  const handleAddAchievement = () => {
    const newItem: PortfolioAchievement = {
      id: createItemId("ach"),
      title: "",
      issuer: "",
      year: "",
      description: "",
    };
    persistPortfolio((prev) => ({
      ...prev,
      achievements: [...prev.achievements, newItem],
    }));
  };

  const handleUpdateAchievement = (
    id: string,
    patch: Partial<PortfolioAchievement>
  ) => {
    persistPortfolio((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) =>
        a.id === id ? { ...a, ...patch } : a
      ),
    }));
  };

  const handleDeleteAchievement = (id: string) => {
    persistPortfolio((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
    }));
  };

  const handleMoveAchievement = (index: number, direction: -1 | 1) => {
    persistPortfolio((prev) => ({
      ...prev,
      achievements: moveArrayItem(prev.achievements, index, direction),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Toolbar */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <PortfolioIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Portfolio Builder
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Create a clean student developer portfolio with projects,
                education, skills, achievements, and links. Preview changes live
                and download local HTML, Markdown, JSON, or PDF files.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Local Export Only · Not Publicly Hosted
          </span>
        </div>

        <p className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
          <strong className="font-semibold text-slate-800">
            How saving &amp; sharing works:
          </strong>{" "}
          Your draft is saved only in this browser&apos;s `localStorage`
          (`jobready_portfolio_v1`). Exported files download directly to your
          device—JobReady does not host or publish a live public URL.
        </p>

        {/* Actions & Export Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleImportFromWorkspace}
              className="cursor-pointer rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100"
            >
              Import from Workspace
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Load Sample
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleResetPortfolio}
                  className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Reset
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportHtml}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Export HTML
            </button>
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Markdown
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              JSON
            </button>
            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copiedMarkdown ? (
                <>
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied MD</span>
                </>
              ) : (
                <>
                  <CopyIcon className="h-3.5 w-3.5" />
                  <span>Copy MD</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <PrinterIcon className="h-3.5 w-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {statusNotice && (
          <p
            role="status"
            className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-900"
          >
            {statusNotice}
          </p>
        )}
      </section>

      {!storageAvailable && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
        >
          Browser storage (`localStorage`) appears restricted in this window.
          You can still edit and export files now, though changes may not
          persist after reloading.
        </div>
      )}

      {/* View Mode & Theme Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Layout:</span>
          {(
            [
              { id: "split", label: "Split View" },
              { id: "edit", label: "Editor Only" },
              { id: "preview", label: "Preview Only" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setViewMode(mode.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === mode.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="portfolio-theme-select"
            className="text-xs font-semibold text-slate-600"
          >
            Preview Theme:
          </label>
          <select
            id="portfolio-theme-select"
            value={portfolio.theme}
            onChange={(e) =>
              persistPortfolio((prev) => ({
                ...prev,
                theme: e.target.value as PortfolioTheme,
              }))
            }
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
          >
            <option value="classic-blue">Classic Blue &amp; Purple</option>
            <option value="minimal-slate">Minimal Slate</option>
            <option value="emerald-tech">Emerald Tech</option>
          </select>
        </div>
      </div>

      {/* Main Editor + Live Preview Grid */}
      <div
        className={`grid grid-cols-1 gap-6 ${
          viewMode === "split" ? "xl:grid-cols-12" : ""
        }`}
      >
        {/* Editor Pane */}
        {viewMode !== "preview" && (
          <section
            aria-label="Portfolio editor"
            className={`space-y-5 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 ${
              viewMode === "split" ? "xl:col-span-6" : ""
            }`}
          >
            {/* Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
              {(
                [
                  { id: "profile", label: "Profile & Links" },
                  {
                    id: "projects",
                    label: `Projects (${portfolio.projects.length})`,
                  },
                  {
                    id: "education",
                    label: `Education (${portfolio.education.length})`,
                  },
                  { id: "skills", label: `Skills (${portfolio.skills.length})` },
                  {
                    id: "achievements",
                    label: `Achievements (${portfolio.achievements.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Profile & Links */}
            {activeTab === "profile" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="pf-fullname"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Display Name
                    </label>
                    <input
                      id="pf-fullname"
                      type="text"
                      maxLength={80}
                      value={portfolio.profile.fullName}
                      onChange={(e) =>
                        persistPortfolio((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            fullName: e.target.value,
                          },
                        }))
                      }
                      placeholder="e.g., Aarav Sharma"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="pf-location"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Location (Optional)
                    </label>
                    <input
                      id="pf-location"
                      type="text"
                      maxLength={80}
                      value={portfolio.profile.location}
                      onChange={(e) =>
                        persistPortfolio((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            location: e.target.value,
                          },
                        }))
                      }
                      placeholder="e.g., Pune, India"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="pf-headline"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Headline
                  </label>
                  <input
                    id="pf-headline"
                    type="text"
                    maxLength={140}
                    value={portfolio.profile.headline}
                    onChange={(e) =>
                      persistPortfolio((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, headline: e.target.value },
                      }))
                    }
                    placeholder="e.g., B.Tech CS Student · Aspiring Full-Stack Developer"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pf-availability"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Availability / Role Goal (Optional)
                  </label>
                  <input
                    id="pf-availability"
                    type="text"
                    maxLength={100}
                    value={portfolio.profile.availability}
                    onChange={(e) =>
                      persistPortfolio((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          availability: e.target.value,
                        },
                      }))
                    }
                    placeholder="e.g., Open to 2027 Entry-Level Roles & Internships"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="pf-bio"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Short Bio / About Me
                  </label>
                  <textarea
                    id="pf-bio"
                    rows={3}
                    maxLength={800}
                    value={portfolio.profile.bio}
                    onChange={(e) =>
                      persistPortfolio((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, bio: e.target.value },
                      }))
                    }
                    placeholder="Summarize what you build, technologies you enjoy, and the roles you are preparing for..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div className="space-y-3 border-t border-slate-100 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Contact &amp; Profile Links (HTTP / HTTPS only)
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pf-email"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Email (Optional)
                      </label>
                      <input
                        id="pf-email"
                        type="email"
                        maxLength={120}
                        value={portfolio.links.email}
                        onChange={(e) =>
                          persistPortfolio((prev) => ({
                            ...prev,
                            links: { ...prev.links, email: e.target.value },
                          }))
                        }
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pf-github"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        GitHub URL
                      </label>
                      <input
                        id="pf-github"
                        type="url"
                        maxLength={300}
                        value={portfolio.links.githubUrl}
                        onChange={(e) =>
                          persistPortfolio((prev) => ({
                            ...prev,
                            links: { ...prev.links, githubUrl: e.target.value },
                          }))
                        }
                        placeholder="https://github.com/username"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      {!isValidOptionalHttpUrl(portfolio.links.githubUrl) && (
                        <p className="mt-1 text-[11px] text-amber-700">
                          Include a valid `https://` or `http://` URL.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pf-linkedin"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        LinkedIn URL
                      </label>
                      <input
                        id="pf-linkedin"
                        type="url"
                        maxLength={300}
                        value={portfolio.links.linkedinUrl}
                        onChange={(e) =>
                          persistPortfolio((prev) => ({
                            ...prev,
                            links: {
                              ...prev.links,
                              linkedinUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="https://linkedin.com/in/username"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      {!isValidOptionalHttpUrl(portfolio.links.linkedinUrl) && (
                        <p className="mt-1 text-[11px] text-amber-700">
                          Include a valid `https://` or `http://` URL.
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="pf-website"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Personal Website (Optional)
                      </label>
                      <input
                        id="pf-website"
                        type="url"
                        maxLength={300}
                        value={portfolio.links.websiteUrl}
                        onChange={(e) =>
                          persistPortfolio((prev) => ({
                            ...prev,
                            links: {
                              ...prev.links,
                              websiteUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="https://your-site.example"
                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                      {!isValidOptionalHttpUrl(portfolio.links.websiteUrl) && (
                        <p className="mt-1 text-[11px] text-amber-700">
                          Include a valid `https://` or `http://` URL.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Projects */}
            {activeTab === "projects" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Add, edit, delete, or reorder up to 15 projects.
                  </p>
                  <button
                    type="button"
                    disabled={portfolio.projects.length >= 15}
                    onClick={handleAddProject}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Add Project
                  </button>
                </div>

                {portfolio.projects.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    No projects added yet. Click <strong>Add Project</strong>{" "}
                    above to showcase your academic or personal builds.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {portfolio.projects.map((project, index) => (
                      <div
                        key={project.id}
                        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            Project #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Move project ${index + 1} up`}
                              disabled={index === 0}
                              onClick={() => handleMoveProject(index, -1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowUpIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move project ${index + 1} down`}
                              disabled={index === portfolio.projects.length - 1}
                              onClick={() => handleMoveProject(index, 1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowDownIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete project ${index + 1}`}
                              onClick={() => handleDeleteProject(project.id)}
                              className="cursor-pointer rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={100}
                            value={project.title}
                            onChange={(e) =>
                              handleUpdateProject(project.id, {
                                title: e.target.value,
                              })
                            }
                            placeholder="Project title"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                          />
                          <input
                            type="text"
                            maxLength={60}
                            value={project.roleOrTag}
                            onChange={(e) =>
                              handleUpdateProject(project.id, {
                                roleOrTag: e.target.value,
                              })
                            }
                            placeholder="Tag (e.g., Full-Stack App)"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                          />
                        </div>

                        <textarea
                          rows={2}
                          maxLength={600}
                          value={project.summary}
                          onChange={(e) =>
                            handleUpdateProject(project.id, {
                              summary: e.target.value,
                            })
                          }
                          placeholder="Short project summary (what problem it solved and how it works)..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                        />

                        <input
                          type="text"
                          value={project.techStack.join(", ")}
                          onChange={(e) =>
                            handleUpdateProject(project.id, {
                              techStack: e.target.value
                                .split(",")
                                .map((t) => t.trim())
                                .filter(Boolean)
                                .slice(0, 12),
                            })
                          }
                          placeholder="Tech stack (comma-separated, e.g., React, TypeScript, SQL)"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                        />

                        <textarea
                          rows={2}
                          value={project.highlights.join("\n")}
                          onChange={(e) =>
                            handleUpdateProject(project.id, {
                              highlights: e.target.value
                                .split(/\r?\n/)
                                .map((line) => line.trim())
                                .filter(Boolean)
                                .slice(0, 6),
                            })
                          }
                          placeholder="Key highlights (one bullet per line)..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                        />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <input
                              type="url"
                              maxLength={300}
                              value={project.repoUrl}
                              onChange={(e) =>
                                handleUpdateProject(project.id, {
                                  repoUrl: e.target.value,
                                })
                              }
                              placeholder="GitHub repo URL (https://...)"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                            />
                            {!isValidOptionalHttpUrl(project.repoUrl) && (
                              <p className="mt-1 text-[11px] text-amber-700">
                                Use a valid `https://` or `http://` URL.
                              </p>
                            )}
                          </div>
                          <div>
                            <input
                              type="url"
                              maxLength={300}
                              value={project.liveUrl}
                              onChange={(e) =>
                                handleUpdateProject(project.id, {
                                  liveUrl: e.target.value,
                                })
                              }
                              placeholder="Live demo URL (optional, https://...)"
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                            />
                            {!isValidOptionalHttpUrl(project.liveUrl) && (
                              <p className="mt-1 text-[11px] text-amber-700">
                                Use a valid `https://` or `http://` URL.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Education */}
            {activeTab === "education" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Add your degree, college, graduation years, and coursework.
                  </p>
                  <button
                    type="button"
                    disabled={portfolio.education.length >= 10}
                    onClick={handleAddEducation}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Add Education
                  </button>
                </div>

                {portfolio.education.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    No education entries yet. Click{" "}
                    <strong>Add Education</strong> or{" "}
                    <strong>Import from Workspace</strong>.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {portfolio.education.map((edu, index) => (
                      <div
                        key={edu.id}
                        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            Education #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Move education ${index + 1} up`}
                              disabled={index === 0}
                              onClick={() => handleMoveEducation(index, -1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowUpIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move education ${index + 1} down`}
                              disabled={index === portfolio.education.length - 1}
                              onClick={() => handleMoveEducation(index, 1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowDownIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete education ${index + 1}`}
                              onClick={() => handleDeleteEducation(edu.id)}
                              className="cursor-pointer rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={120}
                            value={edu.degree}
                            onChange={(e) =>
                              handleUpdateEducation(edu.id, {
                                degree: e.target.value,
                              })
                            }
                            placeholder="Degree (e.g., B.Tech Computer Science)"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                          />
                          <input
                            type="text"
                            maxLength={40}
                            value={edu.period}
                            onChange={(e) =>
                              handleUpdateEducation(edu.id, {
                                period: e.target.value,
                              })
                            }
                            placeholder="Period (e.g., 2023 – 2027)"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                          />
                        </div>

                        <input
                          type="text"
                          maxLength={120}
                          value={edu.institution}
                          onChange={(e) =>
                            handleUpdateEducation(edu.id, {
                              institution: e.target.value,
                            })
                          }
                          placeholder="College / University name"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                        />

                        <input
                          type="text"
                          maxLength={240}
                          value={edu.focus}
                          onChange={(e) =>
                            handleUpdateEducation(edu.id, {
                              focus: e.target.value,
                            })
                          }
                          placeholder="Relevant coursework, CGPA, or focus area (optional)"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Skills */}
            {activeTab === "skills" && (
              <div className="space-y-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddSkill();
                  }}
                  className="flex gap-2"
                >
                  <label htmlFor="pf-skill-input" className="sr-only">
                    Add skill
                  </label>
                  <input
                    id="pf-skill-input"
                    type="text"
                    maxLength={50}
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    placeholder="Add a skill (e.g., TypeScript, SQL, Docker)..."
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={
                      !skillDraft.trim() || portfolio.skills.length >= 40
                    }
                    className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    Add
                  </button>
                </form>

                {portfolio.skills.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    No skills listed yet. Add skills above or click{" "}
                    <strong>Import from Workspace</strong>.
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {portfolio.skills.map((skill, index) => (
                      <li
                        key={skill}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2"
                      >
                        <span className="text-xs font-semibold text-slate-800 sm:text-sm">
                          {skill}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${skill} up`}
                            disabled={index === 0}
                            onClick={() => handleMoveSkill(index, -1)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <ArrowUpIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${skill} down`}
                            disabled={index === portfolio.skills.length - 1}
                            onClick={() => handleMoveSkill(index, 1)}
                            className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                          >
                            <ArrowDownIcon className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${skill}`}
                            onClick={() => handleRemoveSkill(skill)}
                            className="cursor-pointer rounded-lg border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Tab 5: Achievements */}
            {activeTab === "achievements" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500">
                    Add hackathons, coding milestones, awards, or
                    certifications.
                  </p>
                  <button
                    type="button"
                    disabled={portfolio.achievements.length >= 15}
                    onClick={handleAddAchievement}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    Add Achievement
                  </button>
                </div>

                {portfolio.achievements.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                    No achievements added yet. Click{" "}
                    <strong>Add Achievement</strong> above.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {portfolio.achievements.map((item, index) => (
                      <div
                        key={item.id}
                        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700">
                            Achievement #{index + 1}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Move achievement ${index + 1} up`}
                              disabled={index === 0}
                              onClick={() => handleMoveAchievement(index, -1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowUpIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Move achievement ${index + 1} down`}
                              disabled={
                                index === portfolio.achievements.length - 1
                              }
                              onClick={() => handleMoveAchievement(index, 1)}
                              className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            >
                              <ArrowDownIcon className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete achievement ${index + 1}`}
                              onClick={() => handleDeleteAchievement(item.id)}
                              className="cursor-pointer rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <input
                          type="text"
                          maxLength={120}
                          value={item.title}
                          onChange={(e) =>
                            handleUpdateAchievement(item.id, {
                              title: e.target.value,
                            })
                          }
                          placeholder="Achievement or certification title"
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 sm:text-sm"
                        />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={100}
                            value={item.issuer}
                            onChange={(e) =>
                              handleUpdateAchievement(item.id, {
                                issuer: e.target.value,
                              })
                            }
                            placeholder="Issuer / Event (e.g., College Fest)"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                          />
                          <input
                            type="text"
                            maxLength={20}
                            value={item.year}
                            onChange={(e) =>
                              handleUpdateAchievement(item.id, {
                                year: e.target.value,
                              })
                            }
                            placeholder="Year (e.g., 2026)"
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                          />
                        </div>

                        <textarea
                          rows={2}
                          maxLength={320}
                          value={item.description}
                          onChange={(e) =>
                            handleUpdateAchievement(item.id, {
                              description: e.target.value,
                            })
                          }
                          placeholder="Brief description (optional)..."
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* Live Responsive Preview Pane */}
        {viewMode !== "edit" && (
          <section
            aria-label="Live portfolio preview"
            className={`space-y-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 ${
              viewMode === "split" ? "xl:col-span-6" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900">
                Live Portfolio Preview
              </h2>
              <span className="text-[11px] font-medium text-slate-500">
                Updates automatically as you edit
              </span>
            </div>
            <PortfolioPreview data={portfolio} />
          </section>
        )}
      </div>
    </div>
  );
}
