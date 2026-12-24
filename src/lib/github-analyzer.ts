import type {
  GitHubAnalysisResult,
  GitHubImprovementTip,
  GitHubLanguageStat,
  GitHubPublicProfile,
  GitHubPublicRepo,
  GitHubSummaryMetrics,
} from "@/types/github";

export const PUBLIC_GITHUB_SCOPE_LABEL =
  "Public Owned Repositories Only (Up to 30 Most Recently Updated)";

const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

/**
 * Strictly extracts and validates a GitHub username from a handle or GitHub profile URL.
 * Rejects arbitrary URLs, query parameters, and invalid characters.
 */
export function parseGitHubUsername(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 160) {
    return null;
  }

  let candidate = trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      if (host !== "github.com" && host !== "www.github.com") {
        return null;
      }
      const segments = parsed.pathname
        .split("/")
        .map((s) => s.trim())
        .filter(Boolean);
      if (segments.length !== 1) {
        return null;
      }
      candidate = segments[0];
    } catch {
      return null;
    }
  } else if (candidate.startsWith("@")) {
    candidate = candidate.slice(1).trim();
  }

  if (!GITHUB_USERNAME_REGEX.test(candidate)) {
    return null;
  }

  return candidate;
}

/**
 * Computes language distribution strictly from the primary `language` field
 * returned by GitHub for the analyzed public repositories.
 */
export function computeLanguageDistribution(
  repositories: readonly GitHubPublicRepo[]
): {
  stats: GitHubLanguageStat[];
  undetectedCount: number;
} {
  const counts = new Map<string, number>();
  let undetectedCount = 0;

  for (const repo of repositories) {
    if (!repo.language) {
      undetectedCount += 1;
      continue;
    }
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const detectedTotal = repositories.length - undetectedCount;
  if (detectedTotal === 0) {
    return { stats: [], undetectedCount };
  }

  const stats: GitHubLanguageStat[] = Array.from(counts.entries())
    .map(([language, repoCount]) => ({
      language,
      repoCount,
      percentage: Math.round((repoCount / detectedTotal) * 100),
    }))
    .sort((a, b) => b.repoCount - a.repoCount || a.language.localeCompare(b.language));

  return { stats, undetectedCount };
}

/**
 * Computes honest summary metrics strictly from returned public repo metadata.
 */
export function computeSummaryMetrics(
  repositories: readonly GitHubPublicRepo[]
): GitHubSummaryMetrics {
  let originalRepoCount = 0;
  let forkedRepoCount = 0;
  let reposWithDescriptionCount = 0;
  let reposWithHomepageCount = 0;
  let reposWithTopicsCount = 0;
  let reposWithLicenseCount = 0;
  let totalStarsAcrossAnalyzed = 0;

  for (const repo of repositories) {
    if (repo.isFork) {
      forkedRepoCount += 1;
    } else {
      originalRepoCount += 1;
    }
    if (repo.description.trim().length > 0) {
      reposWithDescriptionCount += 1;
    }
    if (repo.homepageUrl.trim().length > 0) {
      reposWithHomepageCount += 1;
    }
    if (repo.topics.length > 0) {
      reposWithTopicsCount += 1;
    }
    if (repo.licenseName) {
      reposWithLicenseCount += 1;
    }
    totalStarsAcrossAnalyzed += repo.stargazersCount;
  }

  return {
    analyzedRepoCount: repositories.length,
    originalRepoCount,
    forkedRepoCount,
    reposWithDescriptionCount,
    reposWithHomepageCount,
    reposWithTopicsCount,
    reposWithLicenseCount,
    totalStarsAcrossAnalyzed,
  };
}

/**
 * Generates transparent, deterministic improvement suggestions using only
 * fields returned by GitHub's public API.
 */
export function buildGitHubImprovements(
  profile: GitHubPublicProfile,
  repositories: readonly GitHubPublicRepo[],
  metrics: GitHubSummaryMetrics
): GitHubImprovementTip[] {
  const tips: GitHubImprovementTip[] = [];

  if (!profile.bio.trim()) {
    tips.push({
      id: "profile-bio",
      severity: "medium",
      title: "Add a short public GitHub bio",
      detail:
        "Your public profile bio is currently empty. Add one clear sentence stating your degree/track and primary tech stack.",
    });
  }

  if (!profile.blogUrl.trim()) {
    tips.push({
      id: "profile-website",
      severity: "info",
      title: "Link your portfolio or LinkedIn on your profile",
      detail:
        "Your public GitHub website field is empty. Adding a LinkedIn or portfolio link helps recruiters navigate your work quickly.",
    });
  }

  if (repositories.length === 0) {
    tips.push({
      id: "no-public-repos",
      severity: "high",
      title: "Publish at least 2–3 original public projects",
      detail:
        "No public owned repositories were returned for this account. Create clean public repositories with clear READMEs for your top coursework or personal builds.",
    });
    return tips;
  }

  const originalRepos = repositories.filter((repo) => !repo.isFork);
  if (originalRepos.length === 0) {
    tips.push({
      id: "all-forks",
      severity: "high",
      title: "Showcase original repositories alongside forks",
      detail:
        "All analyzed public repositories are forks. Build and publish at least 2 original repositories so interviewers can review your own code.",
    });
  } else {
    const originalMissingDesc = originalRepos.filter(
      (repo) => repo.description.trim().length === 0
    );
    if (originalMissingDesc.length > 0) {
      const sampleNames = originalMissingDesc
        .slice(0, 3)
        .map((r) => r.name)
        .join(", ");
      tips.push({
        id: "missing-descriptions",
        severity: "high",
        title: `Add descriptions to ${originalMissingDesc.length} original repositor${originalMissingDesc.length === 1 ? "y" : "ies"}`,
        detail: `Repositories without a summary look unfinished to recruiters (e.g., ${sampleNames}). Add a 1-sentence description explaining what each project does.`,
      });
    }

    const originalWithTopics = originalRepos.filter(
      (repo) => repo.topics.length > 0
    ).length;
    if (originalWithTopics < Math.min(2, originalRepos.length)) {
      tips.push({
        id: "add-topics",
        severity: "medium",
        title: "Add GitHub repository topic tags",
        detail: `Only ${originalWithTopics} of ${originalRepos.length} original repositories have topic tags (such as react, typescript, sql). Adding 3–5 topics makes your stack visible at a glance.`,
      });
    }

    const originalWithHomepage = originalRepos.filter(
      (repo) => repo.homepageUrl.trim().length > 0
    ).length;
    if (originalWithHomepage === 0) {
      tips.push({
        id: "add-demo-links",
        severity: "info",
        title: "Link live demos or documentation URLs where applicable",
        detail:
          "None of the analyzed original repositories include a homepage URL. Adding a live preview or documented demo link to your top 1–2 projects helps reviewers test your work.",
      });
    }

    if (metrics.reposWithLicenseCount === 0) {
      tips.push({
        id: "add-license",
        severity: "info",
        title: "Consider adding an open-source license (e.g., MIT)",
        detail:
          "None of the analyzed repositories include a detected license file. Adding a standard license clarifies how others can view or reuse your project.",
      });
    }
  }

  if (tips.length === 0) {
    tips.push({
      id: "solid-baseline",
      severity: "info",
      title: "Strong public metadata baseline",
      detail:
        "Your profile bio, original repositories, descriptions, topics, and metadata look well organized. Keep README screenshots and setup instructions up to date.",
    });
  }

  return tips;
}

export function buildGitHubAnalysisResult(params: {
  username: string;
  fetchedAt: string;
  profile: GitHubPublicProfile;
  repositories: GitHubPublicRepo[];
}): GitHubAnalysisResult {
  const { stats, undetectedCount } = computeLanguageDistribution(
    params.repositories
  );
  const metrics = computeSummaryMetrics(params.repositories);
  const suggestions = buildGitHubImprovements(
    params.profile,
    params.repositories,
    metrics
  );

  return {
    username: params.username,
    scopeLabel: PUBLIC_GITHUB_SCOPE_LABEL,
    fetchedAt: params.fetchedAt,
    profile: params.profile,
    repositories: params.repositories,
    languageStats: stats,
    undetectedLanguageRepoCount: undetectedCount,
    metrics,
    suggestions,
  };
}
