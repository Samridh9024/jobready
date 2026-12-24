import { NextResponse } from "next/server";
import {
  buildGitHubAnalysisResult,
  parseGitHubUsername,
} from "@/lib/github-analyzer";
import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type {
  GitHubAnalysisResult,
  GitHubPublicProfile,
  GitHubPublicRepo,
  GitHubRateLimitMeta,
} from "@/types/github";

const MAX_BODY_BYTES = 4_096;
const GITHUB_TIMEOUT_MS = 10_000;
const SERVER_CACHE_TTL_MS = 10 * 60 * 1_000;
const MAX_SERVER_CACHE_ENTRIES = 50;

const CLIENT_WINDOW_MS = 60_000;
const CLIENT_MAX_UNCACHED_REQUESTS = 6;

const GITHUB_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "JobReady-Student-Workspace",
} as const;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
} as const;

interface CachedAnalysisEntry {
  analysis: GitHubAnalysisResult;
  rateLimit: GitHubRateLimitMeta;
  expiresAtMs: number;
}

type GitHubApiErrorCode =
  | "INVALID_CONTENT_TYPE"
  | "PAYLOAD_TOO_LARGE"
  | "INVALID_REQUEST"
  | "INVALID_USERNAME"
  | "USER_NOT_FOUND"
  | "GITHUB_RATE_LIMITED"
  | "CLIENT_RATE_LIMITED"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_ERROR";

const profileCache = new Map<string, CachedAnalysisEntry>();
const clientRateStore = new Map<string, number[]>();
let githubRateLimitedUntilMs = 0;

function jsonError(
  status: number,
  code: GitHubApiErrorCode,
  message: string,
  options?: {
    retryAfterSeconds?: number;
    resetAt?: string | null;
  }
): NextResponse {
  const headers: Record<string, string> = { ...NO_STORE_HEADERS };
  if (options?.retryAfterSeconds !== undefined) {
    headers["Retry-After"] = String(options.retryAfterSeconds);
  }

  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(options?.retryAfterSeconds !== undefined
          ? { retryAfterSeconds: options.retryAfterSeconds }
          : {}),
        ...(options?.resetAt ? { resetAt: options.resetAt } : {}),
      },
    },
    { status, headers }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first.slice(0, 64);
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }
  return "local";
}

function checkClientRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowStart = now - CLIENT_WINDOW_MS;

  if (clientRateStore.size > 100) {
    for (const [key, timestamps] of clientRateStore.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        clientRateStore.delete(key);
      } else {
        clientRateStore.set(key, active);
      }
    }
  }

  const recent = (clientRateStore.get(clientKey) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recent.length >= CLIENT_MAX_UNCACHED_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterMs = Math.max(1_000, oldest + CLIENT_WINDOW_MS - now);
    clientRateStore.set(clientKey, recent);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1_000),
    };
  }

  recent.push(now);
  clientRateStore.set(clientKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function parseGitHubRateHeaders(headers: Headers): GitHubRateLimitMeta {
  const remHeader = headers.get("x-ratelimit-remaining");
  const limHeader = headers.get("x-ratelimit-limit");
  const resetHeader = headers.get("x-ratelimit-reset");

  const remaining =
    remHeader !== null && Number.isFinite(Number(remHeader))
      ? Math.max(0, Math.round(Number(remHeader)))
      : null;

  const limit =
    limHeader !== null && Number.isFinite(Number(limHeader))
      ? Math.max(0, Math.round(Number(limHeader)))
      : null;

  let resetAt: string | null = null;
  if (resetHeader !== null && Number.isFinite(Number(resetHeader))) {
    const epochMs = Number(resetHeader) * 1000;
    if (epochMs > 0) {
      resetAt = new Date(epochMs).toISOString();
    }
  }

  return { remaining, limit, resetAt };
}

function computeResetInfo(headers: Headers): {
  resetEpochMs: number;
  resetAtIso: string;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const resetHeader = headers.get("x-ratelimit-reset");
  const retryHeader = headers.get("retry-after");

  let resetEpochMs = now + 60_000;
  if (resetHeader !== null && Number.isFinite(Number(resetHeader))) {
    const parsedMs = Number(resetHeader) * 1000;
    if (parsedMs > now) {
      resetEpochMs = parsedMs;
    }
  } else if (retryHeader !== null && Number.isFinite(Number(retryHeader))) {
    resetEpochMs = now + Math.max(1, Number(retryHeader)) * 1000;
  }

  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((resetEpochMs - now) / 1_000)
  );

  return {
    resetEpochMs,
    resetAtIso: new Date(resetEpochMs).toISOString(),
    retryAfterSeconds,
  };
}

async function fetchFromGitHub(
  url: string,
  requestSignal: AbortSignal
): Promise<globalThis.Response> {
  const controller = new AbortController();
  const onClientAbort = () => controller.abort();

  if (requestSignal.aborted) {
    controller.abort();
  } else {
    requestSignal.addEventListener("abort", onClientAbort, { once: true });
  }

  const timeoutId = setTimeout(() => controller.abort(), GITHUB_TIMEOUT_MS);

  try {
    return await fetch(url, {
      method: "GET",
      headers: GITHUB_HEADERS,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timeoutId);
    requestSignal.removeEventListener("abort", onClientAbort);
  }
}

function mapGitHubProfile(raw: unknown): GitHubPublicProfile | null {
  if (!isRecord(raw) || typeof raw.login !== "string") {
    return null;
  }

  const htmlUrl = sanitizeHttpUrl(raw.html_url);
  if (!htmlUrl) {
    return null;
  }

  return {
    login: raw.login.slice(0, 50),
    name: typeof raw.name === "string" ? raw.name.slice(0, 100) : "",
    bio: typeof raw.bio === "string" ? raw.bio.slice(0, 400) : "",
    avatarUrl: sanitizeHttpUrl(raw.avatar_url),
    htmlUrl,
    blogUrl: sanitizeHttpUrl(raw.blog),
    location: typeof raw.location === "string" ? raw.location.slice(0, 100) : "",
    company: typeof raw.company === "string" ? raw.company.slice(0, 100) : "",
    publicReposCount:
      typeof raw.public_repos === "number" && Number.isFinite(raw.public_repos)
        ? Math.max(0, Math.round(raw.public_repos))
        : 0,
    followers:
      typeof raw.followers === "number" && Number.isFinite(raw.followers)
        ? Math.max(0, Math.round(raw.followers))
        : 0,
    following:
      typeof raw.following === "number" && Number.isFinite(raw.following)
        ? Math.max(0, Math.round(raw.following))
        : 0,
    createdAt:
      typeof raw.created_at === "string" ? raw.created_at.slice(0, 40) : "",
  };
}

function mapGitHubRepos(raw: unknown): GitHubPublicRepo[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const repos: GitHubPublicRepo[] = [];
  for (const item of raw) {
    if (!isRecord(item)) {
      continue;
    }
    if (item.private === true) {
      continue;
    }
    const id =
      typeof item.id === "number" && Number.isFinite(item.id)
        ? Math.round(item.id)
        : 0;
    const name = typeof item.name === "string" ? item.name.slice(0, 120) : "";
    const htmlUrl = sanitizeHttpUrl(item.html_url);

    if (!id || !name || !htmlUrl) {
      continue;
    }

    const topics = Array.isArray(item.topics)
      ? item.topics
          .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
          .map((t) => t.trim().slice(0, 40))
          .slice(0, 10)
      : [];

    const licenseObj = isRecord(item.license) ? item.license : null;
    const licenseName =
      licenseObj &&
      typeof licenseObj.spdx_id === "string" &&
      licenseObj.spdx_id !== "NOASSERTION"
        ? licenseObj.spdx_id.slice(0, 60)
        : licenseObj && typeof licenseObj.name === "string"
          ? licenseObj.name.slice(0, 60)
          : null;

    repos.push({
      id,
      name,
      htmlUrl,
      description:
        typeof item.description === "string"
          ? item.description.slice(0, 400)
          : "",
      language:
        typeof item.language === "string" && item.language.trim()
          ? item.language.trim().slice(0, 50)
          : null,
      stargazersCount:
        typeof item.stargazers_count === "number" &&
        Number.isFinite(item.stargazers_count)
          ? Math.max(0, Math.round(item.stargazers_count))
          : 0,
      forksCount:
        typeof item.forks_count === "number" && Number.isFinite(item.forks_count)
          ? Math.max(0, Math.round(item.forks_count))
          : 0,
      topics,
      licenseName,
      homepageUrl: sanitizeHttpUrl(item.homepage),
      isFork: item.fork === true,
      updatedAt:
        typeof item.updated_at === "string" ? item.updated_at.slice(0, 40) : "",
      pushedAt:
        typeof item.pushed_at === "string" ? item.pushed_at.slice(0, 40) : "",
    });

    if (repos.length >= 30) {
      break;
    }
  }

  return repos;
}

function storeServerCache(
  cacheKey: string,
  entry: CachedAnalysisEntry
): void {
  if (profileCache.size >= MAX_SERVER_CACHE_ENTRIES) {
    const oldestKey = profileCache.keys().next().value;
    if (oldestKey) {
      profileCache.delete(oldestKey);
    }
  }
  profileCache.set(cacheKey, entry);
}

export async function POST(request: Request): Promise<NextResponse> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonError(
      415,
      "INVALID_CONTENT_TYPE",
      "Content-Type must be application/json."
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      return jsonError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Request payload is too large."
      );
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonError(400, "INVALID_REQUEST", "Unable to read request body.");
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return jsonError(413, "PAYLOAD_TOO_LARGE", "Request payload is too large.");
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawText);
  } catch {
    return jsonError(400, "INVALID_REQUEST", "Request body must be valid JSON.");
  }

  if (!isRecord(parsedBody) || typeof parsedBody.username !== "string") {
    return jsonError(
      400,
      "INVALID_USERNAME",
      "Provide a GitHub username or https://github.com/<username> profile link."
    );
  }

  const username = parseGitHubUsername(parsedBody.username);
  if (!username) {
    return jsonError(
      400,
      "INVALID_USERNAME",
      "Enter a valid GitHub username (1–39 letters, numbers, or single hyphens) or a https://github.com/<username> URL."
    );
  }

  const cacheKey = username.toLowerCase();
  const now = Date.now();
  const cachedEntry = profileCache.get(cacheKey);
  if (cachedEntry && cachedEntry.expiresAtMs > now) {
    return NextResponse.json(
      {
        analysis: cachedEntry.analysis,
        cached: true,
        rateLimit: cachedEntry.rateLimit,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  if (githubRateLimitedUntilMs > now) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((githubRateLimitedUntilMs - now) / 1_000)
    );
    return jsonError(
      429,
      "GITHUB_RATE_LIMITED",
      "GitHub's public API rate limit was reached. Please wait until the reset time before fetching fresh data.",
      {
        retryAfterSeconds,
        resetAt: new Date(githubRateLimitedUntilMs).toISOString(),
      }
    );
  }

  const clientKey = getClientIdentifier(request);
  const clientRateCheck = checkClientRateLimit(clientKey);
  if (!clientRateCheck.allowed) {
    return jsonError(
      429,
      "CLIENT_RATE_LIMITED",
      "Too many GitHub lookups in a short time. Please wait a moment before analyzing another profile.",
      {
        retryAfterSeconds: clientRateCheck.retryAfterSeconds,
      }
    );
  }

  // Strictly fixed GitHub public REST URLs constructed from validated username.
  const encodedUsername = encodeURIComponent(username);
  const profileUrl = `https://api.github.com/users/${encodedUsername}`;
  const reposUrl = `https://api.github.com/users/${encodedUsername}/repos?sort=updated&per_page=30&type=owner`;

  try {
    // Request 1: Public user profile
    const profileRes = await fetchFromGitHub(profileUrl, request.signal);
    const profileRateMeta = parseGitHubRateHeaders(profileRes.headers);

    if (profileRes.status === 404) {
      return jsonError(
        404,
        "USER_NOT_FOUND",
        `GitHub user "${username}" was not found. Check the spelling and try again.`
      );
    }

    if (
      profileRes.status === 403 ||
      profileRes.status === 429 ||
      (profileRes.ok && profileRateMeta.remaining === 0)
    ) {
      const resetInfo = computeResetInfo(profileRes.headers);
      githubRateLimitedUntilMs = resetInfo.resetEpochMs;
      return jsonError(
        429,
        "GITHUB_RATE_LIMITED",
        "GitHub's unauthenticated public API limit has been reached. Please wait until the reset time shown below.",
        {
          retryAfterSeconds: resetInfo.retryAfterSeconds,
          resetAt: resetInfo.resetAtIso,
        }
      );
    }

    if (!profileRes.ok) {
      console.error("[github-api] profile upstream error", {
        status: profileRes.status,
      });
      return jsonError(
        502,
        "UPSTREAM_ERROR",
        "GitHub returned an unexpected response while loading the public profile."
      );
    }

    const rawProfile: unknown = await profileRes.json();
    const profile = mapGitHubProfile(rawProfile);
    if (!profile) {
      return jsonError(
        502,
        "UPSTREAM_ERROR",
        "GitHub returned an unexpected profile payload."
      );
    }

    // Request 2 (Serial): Up to 30 public owned repositories
    const reposRes = await fetchFromGitHub(reposUrl, request.signal);
    const reposRateMeta = parseGitHubRateHeaders(reposRes.headers);

    if (reposRes.status === 403 || reposRes.status === 429) {
      const resetInfo = computeResetInfo(reposRes.headers);
      githubRateLimitedUntilMs = resetInfo.resetEpochMs;
      return jsonError(
        429,
        "GITHUB_RATE_LIMITED",
        "GitHub's unauthenticated public API limit was reached while loading repositories. Please wait until the reset time.",
        {
          retryAfterSeconds: resetInfo.retryAfterSeconds,
          resetAt: resetInfo.resetAtIso,
        }
      );
    }

    if (!reposRes.ok) {
      console.error("[github-api] repos upstream error", {
        status: reposRes.status,
      });
      return jsonError(
        502,
        "UPSTREAM_ERROR",
        "GitHub returned an unexpected response while loading public repositories."
      );
    }

    const rawRepos: unknown = await reposRes.json();
    const repositories = mapGitHubRepos(rawRepos);

    const analysis = buildGitHubAnalysisResult({
      username: profile.login,
      fetchedAt: new Date().toISOString(),
      profile,
      repositories,
    });

    if (reposRateMeta.remaining === 0 && reposRateMeta.resetAt) {
      const resetMs = Date.parse(reposRateMeta.resetAt);
      if (Number.isFinite(resetMs) && resetMs > Date.now()) {
        githubRateLimitedUntilMs = resetMs;
      }
    }

    storeServerCache(cacheKey, {
      analysis,
      rateLimit: reposRateMeta,
      expiresAtMs: Date.now() + SERVER_CACHE_TTL_MS,
    });

    return NextResponse.json(
      {
        analysis,
        cached: false,
        rateLimit: reposRateMeta,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return jsonError(
        504,
        "UPSTREAM_TIMEOUT",
        "GitHub took too long to respond. Please try again in a moment."
      );
    }

    console.error("[github-api] network error");
    return jsonError(
      502,
      "UPSTREAM_ERROR",
      "Unable to reach GitHub's public API right now."
    );
  }
}
