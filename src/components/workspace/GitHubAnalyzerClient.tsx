"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { parseGitHubUsername } from "@/lib/github-analyzer";
import {
  clearGitHubAnalyzerState,
  createDefaultGitHubAnalyzerState,
  loadGitHubAnalyzerState,
  saveGitHubAnalyzerState,
} from "@/lib/github-storage";
import {
  loadPortfolioState,
  sanitizeHttpUrl,
  savePortfolioState,
} from "@/lib/portfolio-storage";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  GitHubIcon,
  InfoIcon,
  ResetIcon,
  ShieldIcon,
} from "@/components/Icons";
import type {
  GitHubAnalysisResult,
  GitHubAnalyzerStorageState,
  GitHubImprovementTip,
  GitHubRateLimitMeta,
} from "@/types/github";
import type { PortfolioProject } from "@/types/portfolio";

interface GitHubApiSuccess {
  analysis: GitHubAnalysisResult;
  cached?: boolean;
  rateLimit?: GitHubRateLimitMeta;
}

interface GitHubApiFailure {
  error?: {
    code?: string;
    message?: string;
    retryAfterSeconds?: number;
    resetAt?: string | null;
  };
}

interface ErrorBannerState {
  message: string;
  isRateLimit: boolean;
  resetAt: string | null;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function getSeverityBadgeClass(severity: GitHubImprovementTip["severity"]): string {
  switch (severity) {
    case "high":
      return "border-amber-200 bg-amber-50 text-amber-900";
    case "medium":
      return "border-blue-200 bg-blue-50 text-blue-800";
    case "info":
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export function GitHubAnalyzerClient() {
  const [initialStore] = useState(() => loadGitHubAnalyzerState());
  const [storeState, setStoreState] = useState<GitHubAnalyzerStorageState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  const [usernameInput, setUsernameInput] = useState(
    initialStore.state.lastUsername
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isServerCached, setIsServerCached] = useState(false);
  const [rateLimitMeta, setRateLimitMeta] =
    useState<GitHubRateLimitMeta | null>(null);
  const [errorBanner, setErrorBanner] = useState<ErrorBannerState | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [repoFilter, setRepoFilter] = useState<"all" | "original">("all");
  const [confirmClear, setConfirmClear] = useState(false);

  // Portfolio non-destructive import controls
  const [selectedRepoIds, setSelectedRepoIds] = useState<number[]>(() => {
    const repos = initialStore.state.analysis?.repositories ?? [];
    return repos
      .filter((r) => !r.isFork)
      .slice(0, 3)
      .map((r) => r.id);
  });
  const [importReposEnabled, setImportReposEnabled] = useState(true);
  const [importSkillsEnabled, setImportSkillsEnabled] = useState(true);
  const [importGithubUrlEnabled, setImportGithubUrlEnabled] = useState(true);
  const [confirmOverwriteGithubUrl, setConfirmOverwriteGithubUrl] =
    useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const analysis = storeState.analysis;

  const existingPortfolioGithubUrl = useMemo(() => {
    if (!analysis) {
      return "";
    }
    const { state } = loadPortfolioState();
    return state.links.githubUrl;
  }, [analysis]);

  const hasConflictingPortfolioGithubUrl = Boolean(
    analysis &&
      existingPortfolioGithubUrl &&
      existingPortfolioGithubUrl.toLowerCase() !==
        analysis.profile.htmlUrl.toLowerCase()
  );

  const visibleRepositories = useMemo(() => {
    if (!analysis) {
      return [];
    }
    if (repoFilter === "original") {
      return analysis.repositories.filter((r) => !r.isFork);
    }
    return analysis.repositories;
  }, [analysis, repoFilter]);

  const handleAnalyze = async () => {
    if (isLoading || cooldownSeconds > 0) {
      return;
    }

    const parsedUsername = parseGitHubUsername(usernameInput);
    if (!parsedUsername) {
      setErrorBanner({
        message:
          "Enter a valid GitHub username (e.g., octocat) or a https://github.com/<username> link.",
        isRateLimit: false,
        resetAt: null,
      });
      return;
    }

    setErrorBanner(null);
    setImportNotice(null);
    setConfirmClear(false);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch("/api/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ username: parsedUsername }),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as (GitHubApiSuccess & GitHubApiFailure) | null;

      if (!response.ok || !payload?.analysis) {
        const code = payload?.error?.code ?? `HTTP_${response.status}`;
        const isRateLimit =
          response.status === 429 ||
          code === "GITHUB_RATE_LIMITED" ||
          code === "CLIENT_RATE_LIMITED";

        const retryAfter =
          typeof payload?.error?.retryAfterSeconds === "number" &&
          payload.error.retryAfterSeconds > 0
            ? Math.ceil(payload.error.retryAfterSeconds)
            : isRateLimit
              ? 60
              : 0;

        if (retryAfter > 0) {
          setCooldownSeconds(retryAfter);
        }

        setErrorBanner({
          message:
            payload?.error?.message ??
            "Unable to analyze that GitHub profile right now.",
          isRateLimit,
          resetAt: payload?.error?.resetAt ?? null,
        });
        return;
      }

      const nextState: GitHubAnalyzerStorageState = {
        lastUsername: payload.analysis.username,
        analysis: payload.analysis,
        savedAt: new Date().toISOString(),
      };

      setStoreState(nextState);
      setStorageAvailable(saveGitHubAnalyzerState(nextState));
      setUsernameInput(payload.analysis.username);
      setIsServerCached(Boolean(payload.cached));
      setRateLimitMeta(payload.rateLimit ?? null);
      setConfirmOverwriteGithubUrl(false);

      const defaultSelected = payload.analysis.repositories
        .filter((r) => !r.isFork)
        .slice(0, 3)
        .map((r) => r.id);
      setSelectedRepoIds(defaultSelected);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }
      setErrorBanner({
        message:
          "Network error while contacting the JobReady GitHub analyzer endpoint.",
        isRateLimit: false,
        resetAt: null,
      });
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleClearAnalyzer = () => {
    abortControllerRef.current?.abort();
    const cleared = clearGitHubAnalyzerState();
    setStoreState(createDefaultGitHubAnalyzerState());
    setStorageAvailable(cleared);
    setUsernameInput("");
    setSelectedRepoIds([]);
    setErrorBanner(null);
    setImportNotice(null);
    setIsServerCached(false);
    setRateLimitMeta(null);
    setConfirmClear(false);
  };

  const toggleRepoSelection = (repoId: number) => {
    setSelectedRepoIds((prev) =>
      prev.includes(repoId)
        ? prev.filter((id) => id !== repoId)
        : [...prev, repoId]
    );
  };

  const handleSelectTopOriginal = () => {
    if (!analysis) {
      return;
    }
    setSelectedRepoIds(
      analysis.repositories
        .filter((r) => !r.isFork)
        .slice(0, 3)
        .map((r) => r.id)
    );
  };

  const handleImportToPortfolio = () => {
    if (!analysis) {
      return;
    }

    const { state: currentPortfolio, storageAvailable: pfAvailable } =
      loadPortfolioState();

    if (!pfAvailable) {
      setImportNotice(
        "Unable to access Portfolio localStorage in this browser window."
      );
      return;
    }

    let addedProjects = 0;
    let skippedDuplicates = 0;
    const nextProjects = [...currentPortfolio.projects];

    if (importReposEnabled && selectedRepoIds.length > 0) {
      const existingRepoUrls = new Set(
        currentPortfolio.projects
          .map((p) => p.repoUrl.toLowerCase())
          .filter(Boolean)
      );
      const existingTitles = new Set(
        currentPortfolio.projects
          .map((p) => p.title.trim().toLowerCase())
          .filter(Boolean)
      );

      for (const repo of analysis.repositories) {
        if (!selectedRepoIds.includes(repo.id)) {
          continue;
        }
        if (nextProjects.length >= 15) {
          break;
        }
        const safeRepoUrl = sanitizeHttpUrl(repo.htmlUrl);
        if (
          (safeRepoUrl && existingRepoUrls.has(safeRepoUrl.toLowerCase())) ||
          existingTitles.has(repo.name.toLowerCase())
        ) {
          skippedDuplicates += 1;
          continue;
        }

        const techStack = Array.from(
          new Set([
            ...(repo.language ? [repo.language] : []),
            ...repo.topics.slice(0, 5),
          ])
        ).slice(0, 12);

        const newProject: PortfolioProject = {
          id: `gh-${repo.id}-${Date.now()}`,
          title: repo.name.slice(0, 100),
          roleOrTag: repo.isFork ? "Forked Repository" : "GitHub Project",
          summary: repo.description.slice(0, 600),
          techStack,
          highlights: [
            ...(repo.stargazersCount > 0
              ? [`${repo.stargazersCount} GitHub stars (public repo)`]
              : []),
            ...(repo.licenseName ? [`Licensed under ${repo.licenseName}`] : []),
          ],
          repoUrl: safeRepoUrl,
          liveUrl: sanitizeHttpUrl(repo.homepageUrl),
        };

        nextProjects.push(newProject);
        if (safeRepoUrl) {
          existingRepoUrls.add(safeRepoUrl.toLowerCase());
        }
        existingTitles.add(repo.name.toLowerCase());
        addedProjects += 1;
      }
    }

    let addedSkills = 0;
    let nextSkills = [...currentPortfolio.skills];
    if (importSkillsEnabled && analysis.languageStats.length > 0) {
      const existingSkillsLower = new Set(
        nextSkills.map((s) => s.toLowerCase())
      );
      for (const stat of analysis.languageStats) {
        if (nextSkills.length >= 40) {
          break;
        }
        if (!existingSkillsLower.has(stat.language.toLowerCase())) {
          nextSkills.push(stat.language.slice(0, 50));
          existingSkillsLower.add(stat.language.toLowerCase());
          addedSkills += 1;
        }
      }
      nextSkills = nextSkills.slice(0, 40);
    }

    let updatedGithubUrl = false;
    let nextGithubUrl = currentPortfolio.links.githubUrl;
    const safeProfileUrl = sanitizeHttpUrl(analysis.profile.htmlUrl);
    if (importGithubUrlEnabled && safeProfileUrl) {
      if (!currentPortfolio.links.githubUrl) {
        nextGithubUrl = safeProfileUrl;
        updatedGithubUrl = true;
      } else if (
        currentPortfolio.links.githubUrl.toLowerCase() !==
          safeProfileUrl.toLowerCase() &&
        confirmOverwriteGithubUrl
      ) {
        nextGithubUrl = safeProfileUrl;
        updatedGithubUrl = true;
      }
    }

    const saved = savePortfolioState({
      ...currentPortfolio,
      links: {
        ...currentPortfolio.links,
        githubUrl: nextGithubUrl,
      },
      skills: nextSkills,
      projects: nextProjects,
      updatedAt: new Date().toISOString(),
    });

    if (!saved) {
      setImportNotice("Could not save changes to Portfolio storage.");
      return;
    }

    const parts: string[] = [];
    if (importReposEnabled) {
      parts.push(
        `added ${addedProjects} project${addedProjects === 1 ? "" : "s"}`
      );
      if (skippedDuplicates > 0) {
        parts.push(
          `skipped ${skippedDuplicates} duplicate${skippedDuplicates === 1 ? "" : "s"}`
        );
      }
    }
    if (importSkillsEnabled) {
      parts.push(`added ${addedSkills} language skill${addedSkills === 1 ? "" : "s"}`);
    }
    if (updatedGithubUrl) {
      parts.push("updated Portfolio GitHub URL");
    }

    setImportNotice(
      parts.length > 0
        ? `Portfolio draft updated: ${parts.join(", ")}.`
        : "No new items were added to your Portfolio draft."
    );
  };

  return (
    <div className="space-y-6">
      {/* Header & Input Form */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-900 text-white">
              <GitHubIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                GitHub Analyzer
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Inspect a public GitHub profile and its latest public owned
                repositories, view detected primary languages, and get metadata
                tips before sharing your profile with recruiters.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Public Owned Repos Only · ₹0
          </span>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>
            <strong className="font-semibold text-slate-800">
              No Tokens &amp; Public Data Only:
            </strong>{" "}
            Uses only GitHub&apos;s unauthenticated public REST API (2 serial
            requests per fresh profile: profile + up to 30 owned public repos).
            Never enter passwords or Personal Access Tokens. Private
            repositories and commit histories are never accessed.
          </span>
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAnalyze();
          }}
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="github-username-input"
              className="block text-xs font-semibold text-slate-700"
            >
              GitHub Username or Public Profile URL
            </label>
            <input
              id="github-username-input"
              type="text"
              maxLength={160}
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              disabled={isLoading}
              placeholder="e.g., octocat or https://github.com/octocat"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={
                isLoading ||
                cooldownSeconds > 0 ||
                usernameInput.trim().length === 0
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading
                ? "Analyzing..."
                : cooldownSeconds > 0
                  ? `Wait ${cooldownSeconds}s`
                  : "Analyze Public Profile"}
            </button>

            {analysis &&
              (!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                  Clear
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAnalyzer}
                    className="cursor-pointer rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </form>

        {errorBanner && (
          <div
            role="alert"
            className={`mt-4 rounded-xl border p-4 text-xs leading-relaxed sm:text-sm ${
              errorBanner.isRateLimit
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-red-200 bg-red-50 text-red-950"
            }`}
          >
            <p className="font-bold">
              {errorBanner.isRateLimit
                ? "GitHub Public API Rate Limit Reached"
                : "Unable to Complete Analysis"}
            </p>
            <p className="mt-1">{errorBanner.message}</p>
            {errorBanner.resetAt && (
              <p className="mt-1 text-xs font-semibold">
                Reset time: {formatDateTime(errorBanner.resetAt)}
                {cooldownSeconds > 0 ? ` (${cooldownSeconds}s remaining)` : ""}
              </p>
            )}
          </div>
        )}
      </section>

      {!storageAvailable && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
        >
          Browser storage (`localStorage`) is restricted in this window. Live
          analysis still works, though cached results will not persist after
          reloading.
        </div>
      )}

      {/* Results View */}
      {analysis && (
        <div className="space-y-6">
          {/* Profile Summary & Real Metrics */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 text-lg font-bold text-white">
                  {(analysis.profile.name || analysis.profile.login)
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">
                      {analysis.profile.name || analysis.profile.login}
                    </h2>
                    <a
                      href={analysis.profile.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      @{analysis.profile.login}
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  </div>

                  {analysis.profile.bio && (
                    <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-700 sm:text-sm">
                      {analysis.profile.bio}
                    </p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    {analysis.profile.location && (
                      <span>{analysis.profile.location}</span>
                    )}
                    {analysis.profile.blogUrl && (
                      <a
                        href={analysis.profile.blogUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                      >
                        Website
                        <ExternalLinkIcon className="h-3 w-3" />
                      </a>
                    )}
                    <span>{analysis.profile.followers} followers</span>
                    <span>{analysis.profile.publicReposCount} total public repos</span>
                  </div>
                </div>
              </div>

              <div className="text-right text-[11px] text-slate-500">
                <p className="font-semibold text-slate-700">
                  {analysis.scopeLabel}
                </p>
                <p className="mt-0.5">
                  Fetched {formatDateTime(analysis.fetchedAt)}
                  {isServerCached ? " (server cache)" : ""}
                </p>
                {rateLimitMeta &&
                  rateLimitMeta.remaining !== null &&
                  rateLimitMeta.limit !== null && (
                    <p className="mt-0.5">
                      Public API remaining: {rateLimitMeta.remaining} /{" "}
                      {rateLimitMeta.limit}
                    </p>
                  )}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-medium text-slate-500">
                  Analyzed Repos
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {analysis.metrics.analyzedRepoCount}
                </p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                <p className="text-xs font-medium text-blue-800">
                  Original vs Forked
                </p>
                <p className="mt-1 text-base font-bold text-slate-900 sm:text-lg">
                  {analysis.metrics.originalRepoCount} original ·{" "}
                  {analysis.metrics.forkedRepoCount} forked
                </p>
              </div>
              <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-3.5">
                <p className="text-xs font-medium text-purple-800">
                  With Description
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {analysis.metrics.reposWithDescriptionCount} /{" "}
                  {analysis.metrics.analyzedRepoCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-xs font-medium text-slate-500">
                  Total Stars (Analyzed)
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {analysis.metrics.totalStarsAcrossAnalyzed}
                </p>
              </div>
            </div>
          </section>

          {/* Language Distribution & Improvement Suggestions */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
              <h3 className="text-base font-bold text-slate-900">
                Primary Languages Returned by GitHub
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Calculated strictly from GitHub&apos;s `language` field across
                the {analysis.metrics.analyzedRepoCount} analyzed public
                repositories.
              </p>

              {analysis.languageStats.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-500">
                  No primary languages were returned by GitHub for these
                  repositories.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {analysis.languageStats.map((stat) => (
                    <li key={stat.language} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800">{stat.language}</span>
                        <span className="text-slate-500">
                          {stat.repoCount} repo{stat.repoCount === 1 ? "" : "s"}{" "}
                          ({stat.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                          style={{ width: `${stat.percentage}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {analysis.undetectedLanguageRepoCount > 0 && (
                <p className="mt-4 text-[11px] text-slate-500">
                  {analysis.undetectedLanguageRepoCount} repository(ies) had no
                  primary language field returned by GitHub.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
              <h3 className="text-base font-bold text-slate-900">
                Repository &amp; Profile Improvement Suggestions
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Rule-based checks generated from returned public GitHub metadata
                only.
              </p>

              <ul className="mt-4 space-y-3">
                {analysis.suggestions.map((tip) => (
                  <li
                    key={tip.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${getSeverityBadgeClass(
                          tip.severity
                        )}`}
                      >
                        {tip.severity}
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        {tip.title}
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {tip.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Non-Destructive Import to Portfolio Builder */}
          <section className="rounded-2xl border border-blue-200/90 bg-blue-50/40 p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Import Selected Data to Portfolio Builder
                </h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                  Appends selected repositories and detected languages to your
                  local Portfolio Builder (`jobready_portfolio_v1`) without
                  overwriting existing projects or skills.
                </p>
              </div>
              <Link
                href="/workspace/portfolio"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50"
              >
                Open Portfolio Builder
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-800 sm:text-sm">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={importReposEnabled}
                  onChange={(e) => setImportReposEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>
                  Add{" "}
                  <strong>
                    {selectedRepoIds.length} selected repositor
                    {selectedRepoIds.length === 1 ? "y" : "ies"}
                  </strong>{" "}
                  to Portfolio Projects (skips duplicates)
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={importSkillsEnabled}
                  onChange={(e) => setImportSkillsEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>
                  Merge{" "}
                  <strong>
                    {analysis.languageStats.length} detected language
                    {analysis.languageStats.length === 1 ? "" : "s"}
                  </strong>{" "}
                  into Portfolio Skills
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={importGithubUrlEnabled}
                  onChange={(e) => setImportGithubUrlEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>
                  Include GitHub profile URL (
                  <code className="font-mono text-xs">
                    {analysis.profile.htmlUrl}
                  </code>
                  )
                </span>
              </label>

              {importGithubUrlEnabled && hasConflictingPortfolioGithubUrl && (
                <label className="ml-6 flex cursor-pointer items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                  <input
                    type="checkbox"
                    checked={confirmOverwriteGithubUrl}
                    onChange={(e) =>
                      setConfirmOverwriteGithubUrl(e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-700"
                  />
                  <span>
                    Your Portfolio already has a GitHub URL (
                    <code className="font-mono">
                      {existingPortfolioGithubUrl}
                    </code>
                    ). Check here to confirm replacing it; leave unchecked to
                    keep your existing link.
                  </span>
                </label>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={
                  !importReposEnabled &&
                  !importSkillsEnabled &&
                  !importGithubUrlEnabled
                }
                onClick={handleImportToPortfolio}
                className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                Import Selected to Portfolio Draft
              </button>

              {importNotice && (
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800"
                >
                  <CheckCircleIcon className="h-4 w-4 text-emerald-600" />
                  {importNotice}
                </span>
              )}
            </div>
          </section>

          {/* Public Repositories List */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Public Owned Repositories ({visibleRepositories.length})
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select repositories to import into your Portfolio Builder.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRepoFilter("all")}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    repoFilter === "all"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  All ({analysis.repositories.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRepoFilter("original")}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    repoFilter === "original"
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Original Only ({analysis.metrics.originalRepoCount})
                </button>
                <button
                  type="button"
                  onClick={handleSelectTopOriginal}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Select Top 3 Original
                </button>
                {selectedRepoIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedRepoIds([])}
                    className="cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-100"
                  >
                    Clear Selection
                  </button>
                )}
              </div>
            </div>

            {visibleRepositories.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
                No public repositories match this filter.
              </p>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleRepositories.map((repo) => {
                  const isSelected = selectedRepoIds.includes(repo.id);
                  return (
                    <article
                      key={repo.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? "border-blue-300 bg-blue-50/30"
                          : "border-slate-200/80 bg-slate-50/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex min-w-0 cursor-pointer items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleRepoSelection(repo.id)}
                              className="h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
                            />
                            <a
                              href={repo.htmlUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-w-0 items-center gap-1 truncate text-sm font-bold text-slate-900 hover:text-blue-700"
                            >
                              <span className="truncate">{repo.name}</span>
                              <ExternalLinkIcon className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          </label>

                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              repo.isFork
                                ? "bg-slate-200 text-slate-700"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {repo.isFork ? "Fork" : "Original"}
                          </span>
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {repo.description || "No description provided."}
                        </p>

                        {repo.topics.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {repo.topics.slice(0, 6).map((topic) => (
                              <span
                                key={topic}
                                className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                              >
                                #{topic}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 text-[11px] text-slate-500">
                        <div className="flex flex-wrap items-center gap-2.5">
                          {repo.language && (
                            <span className="font-semibold text-slate-700">
                              {repo.language}
                            </span>
                          )}
                          <span>★ {repo.stargazersCount}</span>
                          <span>Forks: {repo.forksCount}</span>
                          {repo.licenseName && <span>{repo.licenseName}</span>}
                        </div>

                        <div className="flex items-center gap-3">
                          {repo.homepageUrl && (
                            <a
                              href={repo.homepageUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                            >
                              Demo
                              <ExternalLinkIcon className="h-3 w-3" />
                            </a>
                          )}
                          {repo.updatedAt && (
                            <span>Updated {formatShortDate(repo.updatedAt)}</span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
