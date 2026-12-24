"use client";

import { useRef, useState, type FormEvent } from "react";
import { isValidOptionalHttpUrl } from "@/lib/portfolio-storage";
import {
  analyzeJobPostingForScamSigns,
  SCAM_SOURCE_OPTIONS,
  SCAM_TEXT_LIMITS,
} from "@/lib/scam-detector";
import {
  clearScamDetectorHistory,
  createDefaultScamDetectorHistory,
  loadScamDetectorHistory,
  MAX_SCAM_HISTORY_ITEMS,
  saveScamDetectorHistory,
} from "@/lib/scam-detector-storage";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  InfoIcon,
  ResetIcon,
  ScamDetectorIcon,
  ShieldIcon,
  TrashIcon,
} from "@/components/Icons";
import type {
  ScamAnalysisResult,
  ScamDetectorHistoryState,
  ScamDetectorInput,
  ScamOpportunitySource,
  ScamRiskLevel,
  ScamWarningSeverity,
} from "@/types/scam-detector";

function createEmptyInput(): ScamDetectorInput {
  return {
    jobTitle: "",
    companyName: "",
    recruiterName: "",
    recruiterEmail: "",
    recruiterPhone: "",
    description: "",
    jobPostingUrl: "",
    salaryDetails: "",
    paymentRequestDetails: "",
    source: "",
  };
}

const RISK_META: Record<
  ScamRiskLevel,
  { bannerClass: string; badgeClass: string }
> = {
  high: {
    bannerClass: "border-rose-200 bg-rose-50/70",
    badgeClass: "border-rose-300 bg-rose-100 text-rose-900",
  },
  medium: {
    bannerClass: "border-amber-200 bg-amber-50/70",
    badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
  },
  low: {
    bannerClass: "border-slate-200 bg-slate-50/80",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-800",
  },
};

const SEVERITY_META: Record<
  ScamWarningSeverity,
  { label: string; badgeClass: string; cardClass: string }
> = {
  critical: {
    label: "Critical",
    badgeClass: "border-rose-200 bg-rose-100 text-rose-900",
    cardClass: "border-rose-200/80 bg-rose-50/40",
  },
  warning: {
    label: "Warning",
    badgeClass: "border-amber-200 bg-amber-100 text-amber-900",
    cardClass: "border-amber-200/80 bg-amber-50/40",
  },
  caution: {
    label: "Caution",
    badgeClass: "border-blue-200 bg-blue-100 text-blue-900",
    cardClass: "border-blue-200/80 bg-blue-50/30",
  },
};

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function JobScamDetectorClient() {
  const [initialStore] = useState(() => loadScamDetectorHistory());
  const [historyState, setHistoryState] = useState<ScamDetectorHistoryState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  const [formInput, setFormInput] = useState<ScamDetectorInput>(() =>
    createEmptyInput()
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<ScamAnalysisResult | null>(
    () => initialStore.state.items[0] ?? null
  );

  const [expandedWarningIds, setExpandedWarningIds] = useState<
    Record<string, boolean>
  >({});
  const [verificationExpanded, setVerificationExpanded] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const resultsSectionRef = useRef<HTMLElement | null>(null);

  const persistHistory = (items: ScamAnalysisResult[]) => {
    const bounded = items.slice(0, MAX_SCAM_HISTORY_ITEMS);
    const next: ScamDetectorHistoryState = {
      items: bounded,
      updatedAt: new Date().toISOString(),
    };
    setHistoryState(next);
    setStorageAvailable(saveScamDetectorHistory(next));
  };

  const handleAnalyze = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const description = formInput.description.trim();
    if (!description) {
      setFormError(
        "Please paste or enter the job description or recruiter message to analyze."
      );
      return;
    }

    if (!isValidOptionalHttpUrl(formInput.jobPostingUrl)) {
      setFormError(
        "Job posting URL must start with https:// or http:// (or leave it empty)."
      );
      return;
    }

    const result = analyzeJobPostingForScamSigns(formInput);

    // Pre-expand critical/warning explanations for immediate clarity
    const initialExpanded: Record<string, boolean> = {};
    for (const warning of result.warnings) {
      initialExpanded[warning.id] = true;
    }
    setExpandedWarningIds(initialExpanded);
    setActiveResult(result);
    persistHistory([result, ...historyState.items]);

    window.setTimeout(() => {
      resultsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }, 50);
  };

  const handleResetForm = () => {
    setFormInput(createEmptyInput());
    setFormError(null);
  };

  const handleRevisitHistoryItem = (item: ScamAnalysisResult) => {
    setActiveResult(item);
    setFormInput({ ...item.inputSnapshot });
    setFormError(null);
    const nextExpanded: Record<string, boolean> = {};
    for (const warning of item.warnings) {
      nextExpanded[warning.id] = true;
    }
    setExpandedWarningIds(nextExpanded);
    resultsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  };

  const handleDeleteHistoryItem = (id: string) => {
    const remaining = historyState.items.filter((item) => item.id !== id);
    persistHistory(remaining);
    setConfirmDeleteId(null);
    if (activeResult?.id === id) {
      setActiveResult(remaining[0] ?? null);
    }
  };

  const handleClearAllHistory = () => {
    const cleared = clearScamDetectorHistory();
    setHistoryState(createDefaultScamDetectorHistory());
    setStorageAvailable(cleared);
    setActiveResult(null);
    setConfirmDeleteId(null);
    setConfirmClearAll(false);
  };

  const toggleWarningExpand = (id: string) => {
    setExpandedWarningIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Privacy / Limitations Notice */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
              <ScamDetectorIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Job Scam Detector
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Inspect suspicious job or internship postings locally for common
                warning signs such as upfront fees, requests for OTPs or
                passwords, unrealistic guarantees, and deceptive links.
              </p>
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <ShieldIcon className="h-3.5 w-3.5" />
            100% Local Rules · No External Calls
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                Warning Signals Only:
              </strong>{" "}
              This deterministic checker highlights red flags to help you
              verify opportunities. It never certifies a posting as legitimate
              or definitively proves fraud.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700">
            <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
            <p>
              <strong className="font-semibold text-slate-900">
                Privacy &amp; Scrubbing Notice:
              </strong>{" "}
              Do not paste personal passwords, OTPs, PINs, CVVs, or confidential
              personal information. Obvious secret patterns are automatically
              redacted before local history is saved (`jobready_scam_detector_v1`).
            </p>
          </div>
        </div>

        {!storageAvailable && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 sm:text-sm"
          >
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>
              <span className="font-semibold">
                Browser storage (`localStorage`) is unavailable:
              </span>{" "}
              Scam checks run normally during this session, but analysis history
              will not persist after reloading.
            </p>
          </div>
        )}
      </section>

      {/* Job Posting / Message Input Form */}
      <section
        aria-labelledby="scam-form-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="scam-form-heading"
              className="text-base font-bold text-slate-900 sm:text-lg"
            >
              Analyze a Job Posting or Recruiter Message
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Only the posting/message text is required. Your own personal
              contact details are never needed.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <ResetIcon className="h-3.5 w-3.5" />
            <span>Clear Form</span>
          </button>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-900"
            >
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="scam-job-title"
                className="block text-xs font-semibold text-slate-700"
              >
                Job Title (optional)
              </label>
              <input
                id="scam-job-title"
                type="text"
                maxLength={SCAM_TEXT_LIMITS.jobTitle}
                value={formInput.jobTitle}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    jobTitle: e.target.value,
                  }))
                }
                placeholder="e.g., Software Engineer Intern"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="scam-company"
                className="block text-xs font-semibold text-slate-700"
              >
                Company Name (optional)
              </label>
              <input
                id="scam-company"
                type="text"
                maxLength={SCAM_TEXT_LIMITS.companyName}
                value={formInput.companyName}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    companyName: e.target.value,
                  }))
                }
                placeholder="e.g., Example Technologies"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="scam-source"
                className="block text-xs font-semibold text-slate-700"
              >
                Where Opportunity Was Found (optional)
              </label>
              <select
                id="scam-source"
                value={formInput.source}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    source: e.target.value as ScamOpportunitySource,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {SCAM_SOURCE_OPTIONS.map((opt) => (
                  <option key={opt.value || "none"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="scam-recruiter-name"
                className="block text-xs font-semibold text-slate-700"
              >
                Recruiter Name (optional)
              </label>
              <input
                id="scam-recruiter-name"
                type="text"
                maxLength={SCAM_TEXT_LIMITS.recruiterName}
                value={formInput.recruiterName}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    recruiterName: e.target.value,
                  }))
                }
                placeholder="e.g., HR Representative"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="scam-recruiter-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Recruiter Email (optional)
              </label>
              <input
                id="scam-recruiter-email"
                type="email"
                maxLength={SCAM_TEXT_LIMITS.recruiterEmail}
                value={formInput.recruiterEmail}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    recruiterEmail: e.target.value,
                  }))
                }
                placeholder="e.g., hr@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="scam-recruiter-phone"
                className="block text-xs font-semibold text-slate-700"
              >
                Recruiter Phone Number (optional)
              </label>
              <input
                id="scam-recruiter-phone"
                type="text"
                maxLength={SCAM_TEXT_LIMITS.recruiterPhone}
                value={formInput.recruiterPhone}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    recruiterPhone: e.target.value,
                  }))
                }
                placeholder="Optional phone/handle from posting"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="scam-description"
                className="block text-xs font-semibold text-slate-700"
              >
                Job Description / Recruiter Message *
              </label>
              <span className="text-[11px] text-slate-500">
                {formInput.description.length} / {SCAM_TEXT_LIMITS.description}
              </span>
            </div>
            <textarea
              id="scam-description"
              required
              rows={5}
              maxLength={SCAM_TEXT_LIMITS.description}
              value={formInput.description}
              onChange={(e) =>
                setFormInput((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Paste the job posting text, email, or WhatsApp/Telegram message here (remove any private personal info first)..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="scam-url"
                className="block text-xs font-semibold text-slate-700"
              >
                Job Posting URL (HTTP/HTTPS, optional)
              </label>
              <input
                id="scam-url"
                type="url"
                maxLength={300}
                value={formInput.jobPostingUrl}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    jobPostingUrl: e.target.value,
                  }))
                }
                placeholder="https://example.com/careers/role"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="scam-salary"
                className="block text-xs font-semibold text-slate-700"
              >
                Salary or Stipend Details (optional)
              </label>
              <input
                id="scam-salary"
                type="text"
                maxLength={SCAM_TEXT_LIMITS.salaryDetails}
                value={formInput.salaryDetails}
                onChange={(e) =>
                  setFormInput((prev) => ({
                    ...prev,
                    salaryDetails: e.target.value,
                  }))
                }
                placeholder="e.g., ₹25,000/month internship stipend"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="scam-payment"
              className="block text-xs font-semibold text-slate-700"
            >
              Any Payment or Fee Request Details (optional)
            </label>
            <input
              id="scam-payment"
              type="text"
              maxLength={SCAM_TEXT_LIMITS.paymentRequestDetails}
              value={formInput.paymentRequestDetails}
              onChange={(e) =>
                setFormInput((prev) => ({
                  ...prev,
                  paymentRequestDetails: e.target.value,
                }))
              }
              placeholder="e.g., Asked for ₹999 registration fee or laptop security deposit (leave empty if none)"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={formInput.description.trim().length === 0}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <ScamDetectorIcon className="h-4 w-4" />
              <span>Analyze Posting for Warning Signs</span>
            </button>
          </div>
        </form>
      </section>

      {/* Detection Results */}
      {activeResult && (
        <section
          ref={resultsSectionRef}
          aria-labelledby="scam-result-heading"
          className="space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7"
        >
          {/* Risk Summary Banner */}
          <div
            className={`rounded-2xl border p-5 ${RISK_META[activeResult.riskLevel].bannerClass}`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${RISK_META[activeResult.riskLevel].badgeClass}`}
                  >
                    {activeResult.riskLabel}
                  </span>
                  <span className="text-xs font-medium text-slate-600">
                    Analyzed {formatDateTime(activeResult.analyzedAt)}
                  </span>
                  {activeResult.inputSnapshot.jobPostingUrl && (
                    <a
                      href={activeResult.inputSnapshot.jobPostingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                    >
                      <span>Open Submitted URL</span>
                      <ExternalLinkIcon className="h-3 w-3" />
                    </a>
                  )}
                </div>

                <h2
                  id="scam-result-heading"
                  className="text-lg font-bold text-slate-900 sm:text-xl"
                >
                  {activeResult.inputSnapshot.jobTitle || "Job Posting Analysis"}
                  {activeResult.inputSnapshot.companyName
                    ? ` · ${activeResult.inputSnapshot.companyName}`
                    : ""}
                </h2>
                <p className="text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {activeResult.summaryText}
                </p>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-3 sm:min-w-[240px]">
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Total Warnings
                  </p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {activeResult.totalWarnings}
                  </p>
                </div>
                <div className="rounded-xl border border-rose-200 bg-white px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-700">
                    Critical Signs
                  </p>
                  <p className="mt-1 text-2xl font-bold text-rose-900">
                    {activeResult.criticalWarningsCount}
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 border-t border-slate-200/70 pt-3 text-xs leading-relaxed text-slate-700">
              <strong className="font-semibold text-slate-900">
                Detection Limitations:
              </strong>{" "}
              {activeResult.limitationsNote}
            </p>
          </div>

          {/* Warnings Grouped by Category */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              Detected Warning Signs by Category
            </h3>

            {activeResult.categorySummaries.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-xs leading-relaxed text-slate-600 sm:text-sm">
                No warning rules matched the submitted text. Remember that{" "}
                <strong>Low Risk does not mean verified safe</strong>—scammers
                can copy genuine job descriptions word-for-word, so always
                confirm opportunities independently on the employer&apos;s
                official website.
              </div>
            ) : (
              <div className="space-y-4">
                {activeResult.categorySummaries.map((group) => (
                  <div
                    key={group.category}
                    className="rounded-2xl border border-slate-200 bg-slate-50/40 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 pb-2.5">
                      <h4 className="text-sm font-bold text-slate-900">
                        {group.label}
                      </h4>
                      <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {group.warnings.length} signal
                        {group.warnings.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <ul className="mt-3 space-y-2.5">
                      {group.warnings.map((warning) => {
                        const sevMeta = SEVERITY_META[warning.severity];
                        const isExpanded = Boolean(
                          expandedWarningIds[warning.id]
                        );

                        return (
                          <li
                            key={warning.id}
                            className={`rounded-xl border p-3.5 ${sevMeta.cardClass}`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${sevMeta.badgeClass}`}
                                >
                                  {sevMeta.label}
                                </span>
                                <span className="text-sm font-bold text-slate-900">
                                  {warning.title}
                                </span>
                              </div>

                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() => toggleWarningExpand(warning.id)}
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-slate-700 hover:text-blue-700"
                              >
                                {isExpanded ? (
                                  <ArrowUpIcon className="h-3.5 w-3.5" />
                                ) : (
                                  <ArrowDownIcon className="h-3.5 w-3.5" />
                                )}
                                <span>
                                  {isExpanded ? "Hide details" : "Show details"}
                                </span>
                              </button>
                            </div>

                            {isExpanded && (
                              <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700">
                                <p>{warning.explanation}</p>
                                {warning.matchedSnippet && (
                                  <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-700">
                                    <span className="font-sans font-semibold text-slate-500">
                                      Matched excerpt:{" "}
                                    </span>
                                    {warning.matchedSnippet}
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Verification & Safety Steps */}
          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40">
            <button
              type="button"
              aria-expanded={verificationExpanded}
              onClick={() => setVerificationExpanded((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-4 text-left"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                  Recommended Verification &amp; Student Safety Steps
                </h3>
                <p className="text-xs text-slate-600">
                  Practical steps before replying, clicking links, or sharing
                  documents.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-800">
                {verificationExpanded ? "Hide" : "Show"}
              </span>
            </button>

            {verificationExpanded && (
              <ul className="space-y-2 border-t border-blue-200/70 px-5 py-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
                {activeResult.verificationSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Analysis History */}
      <section
        aria-labelledby="scam-history-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2
              id="scam-history-heading"
              className="text-base font-bold text-slate-900"
            >
              Recent Local Analyses ({historyState.items.length} /{" "}
              {MAX_SCAM_HISTORY_ITEMS})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Saved locally with sensitive secret patterns redacted. Revisit or
              remove past checks anytime.
            </p>
          </div>

          {historyState.items.length > 0 &&
            (!confirmClearAll ? (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <ResetIcon className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClearAllHistory}
                  className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Clear History
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            ))}
        </div>

        {historyState.items.length === 0 ? (
          <p className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
            No saved scam checks yet. Run an analysis above to inspect warning
            signs and store a scrubbed summary locally.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {historyState.items.map((item) => {
              const isSelected = activeResult?.id === item.id;
              const riskStyle = RISK_META[item.riskLevel];
              const title = item.inputSnapshot.jobTitle || "Untitled Posting";
              const company = item.inputSnapshot.companyName;

              return (
                <li
                  key={item.id}
                  className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${
                    isSelected
                      ? "border-blue-300 bg-blue-50/30"
                      : "border-slate-200/80 bg-slate-50/50"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${riskStyle.badgeClass}`}
                      >
                        {item.riskLabel}
                      </span>
                      <span className="text-xs text-slate-500">
                        {item.totalWarnings} warning
                        {item.totalWarnings === 1 ? "" : "s"} ·{" "}
                        {formatDateTime(item.analyzedAt)}
                      </span>
                    </div>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {title}
                      {company ? ` · ${company}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRevisitHistoryItem(item)}
                      className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-blue-300 hover:bg-blue-50"
                    >
                      {isSelected ? "Viewing" : "View Result"}
                    </button>

                    {confirmDeleteId !== item.id ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete analysis for ${title}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteHistoryItem(item.id)}
                          className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
