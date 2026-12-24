import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type {
  GitHubAnalysisResult,
  GitHubAnalyzerStorageState,
  GitHubImprovementTip,
  GitHubLanguageStat,
  GitHubPublicProfile,
  GitHubPublicRepo,
} from "@/types/github";

export const GITHUB_STORAGE_KEY = "jobready_github_analyzer_v1";

export function createDefaultGitHubAnalyzerState(): GitHubAnalyzerStorageState {
  return {
    lastUsername: "",
    analysis: null,
    savedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.slice(0, maxLen) : "";
}

function sanitizeInt(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.round(value));
}

function sanitizeProfile(raw: unknown): GitHubPublicProfile | null {
  if (!isRecord(raw)) {
    return null;
  }
  const login = sanitizeText(raw.login, 50).trim();
  const htmlUrl = sanitizeHttpUrl(raw.htmlUrl);
  if (!login || !htmlUrl) {
    return null;
  }
  return {
    login,
    name: sanitizeText(raw.name, 100),
    bio: sanitizeText(raw.bio, 400),
    avatarUrl: sanitizeHttpUrl(raw.avatarUrl),
    htmlUrl,
    blogUrl: sanitizeHttpUrl(raw.blogUrl),
    location: sanitizeText(raw.location, 100),
    company: sanitizeText(raw.company, 100),
    publicReposCount: sanitizeInt(raw.publicReposCount),
    followers: sanitizeInt(raw.followers),
    following: sanitizeInt(raw.following),
    createdAt: sanitizeText(raw.createdAt, 40),
  };
}

function sanitizeRepos(raw: unknown): GitHubPublicRepo[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: GitHubPublicRepo[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    const id = sanitizeInt(item.id);
    const name = sanitizeText(item.name, 120).trim();
    const htmlUrl = sanitizeHttpUrl(item.htmlUrl);
    if (!id || !name || !htmlUrl) {
      continue;
    }
    const topics = Array.isArray(item.topics)
      ? item.topics
          .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
          .map((t) => t.trim().slice(0, 40))
          .slice(0, 10)
      : [];

    items.push({
      id,
      name,
      htmlUrl,
      description: sanitizeText(item.description, 400),
      language:
        typeof item.language === "string" && item.language.trim()
          ? item.language.trim().slice(0, 50)
          : null,
      stargazersCount: sanitizeInt(item.stargazersCount),
      forksCount: sanitizeInt(item.forksCount),
      topics,
      licenseName:
        typeof item.licenseName === "string" && item.licenseName.trim()
          ? item.licenseName.trim().slice(0, 60)
          : null,
      homepageUrl: sanitizeHttpUrl(item.homepageUrl),
      isFork: Boolean(item.isFork),
      updatedAt: sanitizeText(item.updatedAt, 40),
      pushedAt: sanitizeText(item.pushedAt, 40),
    });

    if (items.length >= 30) {
      break;
    }
  }
  return items;
}

function sanitizeLanguageStats(raw: unknown): GitHubLanguageStat[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const stats: GitHubLanguageStat[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    const language = sanitizeText(item.language, 50).trim();
    if (!language) {
      continue;
    }
    stats.push({
      language,
      repoCount: sanitizeInt(item.repoCount),
      percentage: Math.max(0, Math.min(100, sanitizeInt(item.percentage))),
    });
    if (stats.length >= 20) {
      break;
    }
  }
  return stats;
}

function sanitizeSuggestions(raw: unknown): GitHubImprovementTip[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const tips: GitHubImprovementTip[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    const id = sanitizeText(item.id, 60);
    const title = sanitizeText(item.title, 140);
    const detail = sanitizeText(item.detail, 500);
    const severity =
      item.severity === "high" ||
      item.severity === "medium" ||
      item.severity === "info"
        ? item.severity
        : "info";
    if (!id || !title || !detail) {
      continue;
    }
    tips.push({ id, severity, title, detail });
    if (tips.length >= 10) {
      break;
    }
  }
  return tips;
}

function sanitizeAnalysis(raw: unknown): GitHubAnalysisResult | null {
  if (!isRecord(raw)) {
    return null;
  }
  const username = sanitizeText(raw.username, 50).trim();
  const fetchedAt = sanitizeText(raw.fetchedAt, 40);
  const profile = sanitizeProfile(raw.profile);
  if (!username || !fetchedAt || !profile) {
    return null;
  }

  const rawMetrics = isRecord(raw.metrics) ? raw.metrics : {};

  return {
    username,
    scopeLabel: sanitizeText(raw.scopeLabel, 120),
    fetchedAt,
    profile,
    repositories: sanitizeRepos(raw.repositories),
    languageStats: sanitizeLanguageStats(raw.languageStats),
    undetectedLanguageRepoCount: sanitizeInt(raw.undetectedLanguageRepoCount),
    metrics: {
      analyzedRepoCount: sanitizeInt(rawMetrics.analyzedRepoCount),
      originalRepoCount: sanitizeInt(rawMetrics.originalRepoCount),
      forkedRepoCount: sanitizeInt(rawMetrics.forkedRepoCount),
      reposWithDescriptionCount: sanitizeInt(
        rawMetrics.reposWithDescriptionCount
      ),
      reposWithHomepageCount: sanitizeInt(rawMetrics.reposWithHomepageCount),
      reposWithTopicsCount: sanitizeInt(rawMetrics.reposWithTopicsCount),
      reposWithLicenseCount: sanitizeInt(rawMetrics.reposWithLicenseCount),
      totalStarsAcrossAnalyzed: sanitizeInt(
        rawMetrics.totalStarsAcrossAnalyzed
      ),
    },
    suggestions: sanitizeSuggestions(raw.suggestions),
  };
}

/**
 * Safely loads the cached GitHub analysis snapshot from localStorage.
 */
export function loadGitHubAnalyzerState(): {
  state: GitHubAnalyzerStorageState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultGitHubAnalyzerState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(GITHUB_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    return {
      state: {
        lastUsername: sanitizeText(parsed.lastUsername, 50).trim(),
        analysis: sanitizeAnalysis(parsed.analysis),
        savedAt:
          typeof parsed.savedAt === "string"
            ? parsed.savedAt.slice(0, 40)
            : null,
      },
      storageAvailable: true,
    };
  } catch {
    return { state: fallback, storageAvailable: false };
  }
}

/**
 * Persists GitHub analysis results separately under jobready_github_analyzer_v1.
 */
export function saveGitHubAnalyzerState(
  state: GitHubAnalyzerStorageState
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(GITHUB_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears cached GitHub analyzer data from localStorage.
 */
export function clearGitHubAnalyzerState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(GITHUB_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
