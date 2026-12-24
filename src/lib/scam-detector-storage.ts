import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import {
  SCAM_CATEGORY_LABELS,
  SCAM_LIMITATIONS_NOTE,
  SCAM_TEXT_LIMITS,
  SCAM_VERIFICATION_STEPS,
  scrubScamInputSnapshot,
  scrubSensitiveData,
} from "@/lib/scam-detector";
import type {
  ScamAnalysisResult,
  ScamCategorySummary,
  ScamDetectorHistoryState,
  ScamDetectorInput,
  ScamOpportunitySource,
  ScamRiskLevel,
  ScamWarningCategoryId,
  ScamWarningItem,
  ScamWarningSeverity,
} from "@/types/scam-detector";

export const SCAM_DETECTOR_STORAGE_KEY = "jobready_scam_detector_v1";
export const MAX_SCAM_HISTORY_ITEMS = 20;

const VALID_SOURCES = new Set<ScamOpportunitySource>([
  "",
  "linkedin",
  "company-website",
  "job-portal",
  "whatsapp",
  "telegram",
  "email",
  "other",
]);

const VALID_RISK_LEVELS = new Set<ScamRiskLevel>(["high", "medium", "low"]);

const VALID_CATEGORIES = new Set<ScamWarningCategoryId>([
  "payment-fees",
  "unrealistic-promises",
  "sensitive-info",
  "suspicious-communication",
  "job-description",
  "suspicious-links",
]);

const VALID_SEVERITIES = new Set<ScamWarningSeverity>([
  "critical",
  "warning",
  "caution",
]);

export function createDefaultScamDetectorHistory(): ScamDetectorHistoryState {
  return {
    items: [],
    updatedAt: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function sanitizeText(value: unknown, maxLen: number): string {
  return typeof value === "string"
    ? scrubSensitiveData(value.trim()).slice(0, maxLen)
    : "";
}

function sanitizeTimestamp(value: unknown, fallbackIso: string): string {
  if (typeof value !== "string") {
    return fallbackIso;
  }
  const trimmed = value.trim().slice(0, 40);
  if (!trimmed || Number.isNaN(Date.parse(trimmed))) {
    return fallbackIso;
  }
  return trimmed;
}

function sanitizeInputSnapshot(raw: unknown): ScamDetectorInput | null {
  if (!isRecord(raw)) {
    return null;
  }
  const description = sanitizeText(
    raw.description,
    SCAM_TEXT_LIMITS.description
  );
  if (!description) {
    return null;
  }

  const source: ScamOpportunitySource = VALID_SOURCES.has(
    raw.source as ScamOpportunitySource
  )
    ? (raw.source as ScamOpportunitySource)
    : "";

  return scrubScamInputSnapshot({
    jobTitle: sanitizeText(raw.jobTitle, SCAM_TEXT_LIMITS.jobTitle),
    companyName: sanitizeText(raw.companyName, SCAM_TEXT_LIMITS.companyName),
    recruiterName: sanitizeText(
      raw.recruiterName,
      SCAM_TEXT_LIMITS.recruiterName
    ),
    recruiterEmail: sanitizeText(
      raw.recruiterEmail,
      SCAM_TEXT_LIMITS.recruiterEmail
    ),
    recruiterPhone: sanitizeText(
      raw.recruiterPhone,
      SCAM_TEXT_LIMITS.recruiterPhone
    ),
    description,
    jobPostingUrl: sanitizeHttpUrl(raw.jobPostingUrl),
    salaryDetails: sanitizeText(
      raw.salaryDetails,
      SCAM_TEXT_LIMITS.salaryDetails
    ),
    paymentRequestDetails: sanitizeText(
      raw.paymentRequestDetails,
      SCAM_TEXT_LIMITS.paymentRequestDetails
    ),
    source,
  });
}

function sanitizeWarnings(raw: unknown): ScamWarningItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: ScamWarningItem[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) {
      continue;
    }
    const id = sanitizeText(entry.id, 60);
    const title = sanitizeText(entry.title, 160);
    const explanation = sanitizeText(entry.explanation, 600);
    const category = VALID_CATEGORIES.has(
      entry.category as ScamWarningCategoryId
    )
      ? (entry.category as ScamWarningCategoryId)
      : "job-description";
    const severity = VALID_SEVERITIES.has(
      entry.severity as ScamWarningSeverity
    )
      ? (entry.severity as ScamWarningSeverity)
      : "caution";

    if (!id || !title || !explanation) {
      continue;
    }

    items.push({
      id,
      category,
      categoryLabel: SCAM_CATEGORY_LABELS[category],
      severity,
      title,
      explanation,
      matchedSnippet: sanitizeText(
        entry.matchedSnippet,
        SCAM_TEXT_LIMITS.snippet
      ),
    });

    if (items.length >= 30) {
      break;
    }
  }
  return items;
}

function sanitizeResult(
  raw: unknown,
  seenIds: Set<string>,
  fallbackIso: string
): ScamAnalysisResult | null {
  if (!isRecord(raw)) {
    return null;
  }

  const id = sanitizeText(raw.id, 80);
  const inputSnapshot = sanitizeInputSnapshot(raw.inputSnapshot);
  if (!id || seenIds.has(id) || !inputSnapshot) {
    return null;
  }
  seenIds.add(id);

  const warnings = sanitizeWarnings(raw.warnings);
  const criticalWarningsCount = warnings.filter(
    (w) => w.severity === "critical"
  ).length;

  const riskLevel: ScamRiskLevel = VALID_RISK_LEVELS.has(
    raw.riskLevel as ScamRiskLevel
  )
    ? (raw.riskLevel as ScamRiskLevel)
    : criticalWarningsCount >= 1
      ? "high"
      : warnings.length >= 2
        ? "medium"
        : "low";

  const riskLabel: ScamAnalysisResult["riskLabel"] =
    riskLevel === "high"
      ? "High Risk"
      : riskLevel === "medium"
        ? "Medium Risk"
        : "Low Risk";

  const groupedMap = new Map<ScamWarningCategoryId, ScamWarningItem[]>();
  for (const warning of warnings) {
    const bucket = groupedMap.get(warning.category) ?? [];
    bucket.push(warning);
    groupedMap.set(warning.category, bucket);
  }
  const categorySummaries: ScamCategorySummary[] = Array.from(
    groupedMap.entries()
  ).map(([category, groupWarnings]) => ({
    category,
    label: SCAM_CATEGORY_LABELS[category],
    warnings: groupWarnings,
  }));

  return {
    id,
    analyzedAt: sanitizeTimestamp(raw.analyzedAt, fallbackIso),
    riskLevel,
    riskLabel,
    summaryText:
      sanitizeText(raw.summaryText, 400) ||
      "Saved local rule-based analysis snapshot.",
    totalWarnings: warnings.length,
    criticalWarningsCount,
    warnings,
    categorySummaries,
    verificationSteps: [...SCAM_VERIFICATION_STEPS],
    limitationsNote: SCAM_LIMITATIONS_NOTE,
    inputSnapshot,
  };
}

/**
 * Safely loads bounded, validated Job Scam Detector history from localStorage.
 */
export function loadScamDetectorHistory(): {
  state: ScamDetectorHistoryState;
  storageAvailable: boolean;
} {
  const fallback = createDefaultScamDetectorHistory();

  if (typeof window === "undefined") {
    return { state: fallback, storageAvailable: true };
  }

  try {
    const raw = window.localStorage.getItem(SCAM_DETECTOR_STORAGE_KEY);
    if (!raw) {
      return { state: fallback, storageAvailable: true };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !Array.isArray(parsed.items)) {
      return { state: fallback, storageAvailable: true };
    }

    const seenIds = new Set<string>();
    const fallbackIso = new Date().toISOString();
    const items: ScamAnalysisResult[] = [];

    for (const entry of parsed.items) {
      const clean = sanitizeResult(entry, seenIds, fallbackIso);
      if (clean) {
        items.push(clean);
      }
      if (items.length >= MAX_SCAM_HISTORY_ITEMS) {
        break;
      }
    }

    return {
      state: {
        items,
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
 * Persists bounded, scrubbed scam-detector history separately under jobready_scam_detector_v1.
 */
export function saveScamDetectorHistory(
  state: ScamDetectorHistoryState
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    const seenIds = new Set<string>();
    const fallbackIso = new Date().toISOString();
    const sanitizedItems: ScamAnalysisResult[] = [];

    for (const entry of state.items.slice(0, MAX_SCAM_HISTORY_ITEMS)) {
      const clean = sanitizeResult(entry, seenIds, fallbackIso);
      if (clean) {
        sanitizedItems.push(clean);
      }
    }

    const bounded: ScamDetectorHistoryState = {
      items: sanitizedItems,
      updatedAt: state.updatedAt,
    };

    window.localStorage.setItem(
      SCAM_DETECTOR_STORAGE_KEY,
      JSON.stringify(bounded)
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears all saved Job Scam Detector history from localStorage.
 */
export function clearScamDetectorHistory(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.removeItem(SCAM_DETECTOR_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
