import type {
  PortfolioAchievement,
  PortfolioData,
  PortfolioEducation,
  PortfolioProject,
  PortfolioTheme,
} from "@/types/portfolio";

export const PORTFOLIO_STORAGE_KEY = "jobready_portfolio_v1";

const VALID_THEMES = new Set<PortfolioTheme>([
  "classic-blue",
  "minimal-slate",
  "emerald-tech",
]);

const MAX_PROJECTS = 15;
const MAX_EDUCATION = 10;
const MAX_ACHIEVEMENTS = 15;
const MAX_SKILLS = 40;

/**
 * Validates URLs strictly, allowing only HTTP and HTTPS protocols.
 * Returns "" for empty, malformed, or unsafe URLs (e.g., javascript: or data:).
 */
export function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== "string") {
    return "";
  }
  const trimmed = raw.trim().slice(0, 300);
  if (!trimmed) {
    return "";
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function isValidOptionalHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return true;
  }
  return sanitizeHttpUrl(trimmed) !== "";
}

export function createDefaultPortfolioState(): PortfolioData {
  return {
    theme: "classic-blue",
    profile: {
      fullName: "",
      headline: "",
      location: "",
      availability: "",
      bio: "",
    },
    links: {
      email: "",
      githubUrl: "",
      linkedinUrl: "",
      websiteUrl: "",
    },
    skills: [],
    projects: [],
    education: [],
    achievements: [],
    updatedAt: null,
  };
}

export function createSamplePortfolioState(): PortfolioData {
  return {
    theme: "classic-blue",
    profile: {
      fullName: "Aarav Sharma",
      headline: "Final-Year B.Tech CS Student · Aspiring Full-Stack Developer",
      location: "Bengaluru, India",
      availability: "Open to 2027 Entry-Level Roles & Internships",
      bio: "Computer Science undergraduate focused on building accessible web applications, clean REST APIs, and practical student utilities using TypeScript, React, Next.js, and SQL.",
    },
    links: {
      email: "aarav.sharma@example.com",
      githubUrl: "https://github.com/sample-student",
      linkedinUrl: "https://www.linkedin.com/in/sample-student",
      websiteUrl: "",
    },
    skills: [
      "TypeScript",
      "JavaScript",
      "React / Next.js",
      "Node.js",
      "REST APIs",
      "SQL & Databases",
      "Tailwind CSS",
      "Git & GitHub",
    ],
    projects: [
      {
        id: "proj-sample-1",
        title: "Student Placement Prep Tracker",
        roleOrTag: "Full-Stack Web App",
        summary:
          "Responsive study checklist and resume feedback web app built to help classmates organize placement milestones.",
        techStack: ["Next.js", "TypeScript", "Tailwind CSS", "localStorage"],
        highlights: [
          "Built modular React state management with strict client-side validation.",
          "Added printable progress summaries and accessible keyboard navigation.",
        ],
        repoUrl: "https://github.com/sample-student/placement-prep-tracker",
        liveUrl: "",
      },
      {
        id: "proj-sample-2",
        title: "Campus Library Search Utility",
        roleOrTag: "Backend & SQL Project",
        summary:
          "Searchable book catalog API supporting multi-filter queries, pagination, and indexed lookups across 1,200 sample records.",
        techStack: ["Node.js", "PostgreSQL", "REST APIs"],
        highlights: [
          "Designed normalized tables and targeted indexes to speed up title/author filtering.",
          "Added structured 400/404 validation responses and basic unit tests.",
        ],
        repoUrl: "https://github.com/sample-student/campus-library-api",
        liveUrl: "",
      },
    ],
    education: [
      {
        id: "edu-sample-1",
        institution: "Sample Institute of Technology",
        degree: "B.Tech in Computer Science & Engineering",
        period: "2023 – 2027",
        focus: "Data Structures, DBMS, Operating Systems, Web Engineering",
      },
    ],
    achievements: [
      {
        id: "ach-sample-1",
        title: "Smart Campus Hackathon Finalist",
        issuer: "College Tech Fest",
        year: "2026",
        description:
          "Led frontend UI and API integration for a 3-member team building a student timetable helper.",
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeText(value: unknown, maxLen: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLen) : "";
}

function sanitizeEmail(value: unknown): string {
  const cleaned = sanitizeText(value, 120);
  if (!cleaned) {
    return "";
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? cleaned : "";
}

function sanitizeStringArray(
  value: unknown,
  maxItems: number,
  maxItemLen: number
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item === "string") {
      const clean = item.trim().slice(0, maxItemLen);
      if (clean) {
        seen.add(clean);
        if (seen.size >= maxItems) {
          break;
        }
      }
    }
  }
  return Array.from(seen);
}

function sanitizeProjects(value: unknown): PortfolioProject[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: PortfolioProject[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) {
      continue;
    }
    const id = sanitizeText(raw.id, 60);
    const title = sanitizeText(raw.title, 100);
    if (!id || !title) {
      continue;
    }
    items.push({
      id,
      title,
      roleOrTag: sanitizeText(raw.roleOrTag, 60),
      summary: sanitizeText(raw.summary, 600),
      techStack: sanitizeStringArray(raw.techStack, 12, 40),
      highlights: sanitizeStringArray(raw.highlights, 6, 240),
      repoUrl: sanitizeHttpUrl(raw.repoUrl),
      liveUrl: sanitizeHttpUrl(raw.liveUrl),
    });
    if (items.length >= MAX_PROJECTS) {
      break;
    }
  }
  return items;
}

function sanitizeEducation(value: unknown): PortfolioEducation[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: PortfolioEducation[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) {
      continue;
    }
    const id = sanitizeText(raw.id, 60);
    const institution = sanitizeText(raw.institution, 120);
    const degree = sanitizeText(raw.degree, 120);
    if (!id || (!institution && !degree)) {
      continue;
    }
    items.push({
      id,
      institution,
      degree,
      period: sanitizeText(raw.period, 40),
      focus: sanitizeText(raw.focus, 240),
    });
    if (items.length >= MAX_EDUCATION) {
      break;
    }
  }
  return items;
}

function sanitizeAchievements(value: unknown): PortfolioAchievement[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const items: PortfolioAchievement[] = [];
  for (const raw of value) {
    if (!isRecord(raw)) {
      continue;
    }
    const id = sanitizeText(raw.id, 60);
    const title = sanitizeText(raw.title, 120);
    if (!id || !title) {
      continue;
    }
    items.push({
      id,
      title,
      issuer: sanitizeText(raw.issuer, 100),
      year: sanitizeText(raw.year, 20),
      description: sanitizeText(raw.description, 320),
    });
    if (items.length >= MAX_ACHIEVEMENTS) {
      break;
    }
  }
  return items;
}

/**
 * Safely loads and validates student portfolio data from localStorage.
 */
export function loadPortfolioState(): {
  state: PortfolioData;
  storageAvailable: boolean;
} {
  const fallback = createDefaultPortfolioState();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return { state: fallback, storageAvailable: true };
    }

    const rawProfile = isRecord(parsed.profile) ? parsed.profile : {};
    const rawLinks = isRecord(parsed.links) ? parsed.links : {};
    const theme =
      typeof parsed.theme === "string" &&
      VALID_THEMES.has(parsed.theme as PortfolioTheme)
        ? (parsed.theme as PortfolioTheme)
        : "classic-blue";

    return {
      state: {
        theme,
        profile: {
          fullName: sanitizeText(rawProfile.fullName, 80),
          headline: sanitizeText(rawProfile.headline, 140),
          location: sanitizeText(rawProfile.location, 80),
          availability: sanitizeText(rawProfile.availability, 100),
          bio: sanitizeText(rawProfile.bio, 800),
        },
        links: {
          email: sanitizeEmail(rawLinks.email),
          githubUrl: sanitizeHttpUrl(rawLinks.githubUrl),
          linkedinUrl: sanitizeHttpUrl(rawLinks.linkedinUrl),
          websiteUrl: sanitizeHttpUrl(rawLinks.websiteUrl),
        },
        skills: sanitizeStringArray(parsed.skills, MAX_SKILLS, 50),
        projects: sanitizeProjects(parsed.projects),
        education: sanitizeEducation(parsed.education),
        achievements: sanitizeAchievements(parsed.achievements),
        updatedAt:
          typeof parsed.updatedAt === "string"
            ? parsed.updatedAt.slice(0, 40)
            : null,
      },
      storageAvailable: true,
    };
  } catch {
    return { state: fallback, storageAvailable: false };
  }
}

/**
 * Persists student portfolio data strictly under jobready_portfolio_v1.
 */
export function savePortfolioState(state: PortfolioData): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears saved student portfolio data from localStorage.
 */
export function clearPortfolioState(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(PORTFOLIO_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
