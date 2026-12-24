export interface GitHubPublicProfile {
  login: string;
  name: string;
  bio: string;
  avatarUrl: string;
  htmlUrl: string;
  blogUrl: string;
  location: string;
  company: string;
  publicReposCount: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface GitHubPublicRepo {
  id: number;
  name: string;
  htmlUrl: string;
  description: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  topics: string[];
  licenseName: string | null;
  homepageUrl: string;
  isFork: boolean;
  updatedAt: string;
  pushedAt: string;
}

export interface GitHubLanguageStat {
  language: string;
  repoCount: number;
  percentage: number;
}

export interface GitHubImprovementTip {
  id: string;
  severity: "high" | "medium" | "info";
  title: string;
  detail: string;
}

export interface GitHubSummaryMetrics {
  analyzedRepoCount: number;
  originalRepoCount: number;
  forkedRepoCount: number;
  reposWithDescriptionCount: number;
  reposWithHomepageCount: number;
  reposWithTopicsCount: number;
  reposWithLicenseCount: number;
  totalStarsAcrossAnalyzed: number;
}

export interface GitHubAnalysisResult {
  username: string;
  scopeLabel: string;
  fetchedAt: string;
  profile: GitHubPublicProfile;
  repositories: GitHubPublicRepo[];
  languageStats: GitHubLanguageStat[];
  undetectedLanguageRepoCount: number;
  metrics: GitHubSummaryMetrics;
  suggestions: GitHubImprovementTip[];
}

export interface GitHubRateLimitMeta {
  remaining: number | null;
  limit: number | null;
  resetAt: string | null;
}

export interface GitHubAnalyzerStorageState {
  lastUsername: string;
  analysis: GitHubAnalysisResult | null;
  savedAt: string | null;
}
