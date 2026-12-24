"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  APPLICATION_STATUS_OPTIONS,
  APPLICATION_TEXT_LIMITS,
  clearApplicationsState,
  createDefaultApplicationsState,
  formatCalendarDateDisplay,
  getLocalDaysUntilDate,
  getUpcomingDeadlineReminders,
  isValidOptionalHttpUrl,
  loadApplicationsState,
  MAX_APPLICATIONS,
  OPPORTUNITY_TYPE_OPTIONS,
  sanitizeCalendarDate,
  sanitizeHttpUrl,
  saveApplicationsState,
} from "@/lib/applications-storage";
import {
  ApplicationsIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  CheckCircleIcon,
  CloseIcon,
  ExternalLinkIcon,
  InfoIcon,
  PlusIcon,
  ResetIcon,
  ShieldIcon,
  TrashIcon,
} from "@/components/Icons";
import type {
  ApplicationOpportunityFilter,
  ApplicationOpportunityType,
  ApplicationSortBy,
  ApplicationStatus,
  ApplicationStatusFilter,
  ApplicationTrackerState,
  DeadlineUrgency,
  JobApplicationItem,
} from "@/types/applications";

interface ApplicationFormDraft {
  companyName: string;
  roleTitle: string;
  opportunityType: ApplicationOpportunityType;
  status: ApplicationStatus;
  jobPostingUrl: string;
  applicationDate: string;
  deadlineDate: string;
  interviewDate: string;
  recruiterContact: string;
  jobDescription: string;
  interviewNotes: string;
  personalNotes: string;
}

function createEmptyDraft(): ApplicationFormDraft {
  return {
    companyName: "",
    roleTitle: "",
    opportunityType: "internship",
    status: "saved",
    jobPostingUrl: "",
    applicationDate: "",
    deadlineDate: "",
    interviewDate: "",
    recruiterContact: "",
    jobDescription: "",
    interviewNotes: "",
    personalNotes: "",
  };
}

function itemToDraft(item: JobApplicationItem): ApplicationFormDraft {
  return {
    companyName: item.companyName,
    roleTitle: item.roleTitle,
    opportunityType: item.opportunityType,
    status: item.status,
    jobPostingUrl: item.jobPostingUrl,
    applicationDate: item.applicationDate,
    deadlineDate: item.deadlineDate,
    interviewDate: item.interviewDate,
    recruiterContact: item.recruiterContact,
    jobDescription: item.jobDescription,
    interviewNotes: item.interviewNotes,
    personalNotes: item.personalNotes,
  };
}

function createApplicationId(): string {
  return `app-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const STATUS_META: Record<
  ApplicationStatus,
  { label: string; badgeClass: string; summaryCardClass: string }
> = {
  saved: {
    label: "Saved",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-700",
    summaryCardClass: "border-slate-200 bg-slate-50/70 text-slate-900",
  },
  applied: {
    label: "Applied",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
    summaryCardClass: "border-blue-200/80 bg-blue-50/50 text-blue-950",
  },
  assessment: {
    label: "Assessment",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-700",
    summaryCardClass: "border-indigo-200/80 bg-indigo-50/50 text-indigo-950",
  },
  interview: {
    label: "Interview",
    badgeClass: "border-purple-200 bg-purple-50 text-purple-700",
    summaryCardClass: "border-purple-200/80 bg-purple-50/50 text-purple-950",
  },
  offer: {
    label: "Offer",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    summaryCardClass: "border-emerald-200/80 bg-emerald-50/50 text-emerald-950",
  },
  rejected: {
    label: "Rejected",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    summaryCardClass: "border-rose-200/80 bg-rose-50/50 text-rose-950",
  },
};

const TYPE_LABELS: Record<ApplicationOpportunityType, string> = {
  internship: "Internship",
  "full-time": "Full-time",
  other: "Other",
};

function getDeadlineBadgeMeta(
  urgency: DeadlineUrgency,
  daysRemaining: number
): { label: string; badgeClass: string; rowClass: string } {
  if (urgency === "overdue") {
    const overdueDays = Math.abs(daysRemaining);
    return {
      label: `Overdue by ${overdueDays} day${overdueDays === 1 ? "" : "s"}`,
      badgeClass: "border-rose-200 bg-rose-100 text-rose-800",
      rowClass: "border-rose-200 bg-rose-50/70",
    };
  }
  if (urgency === "today") {
    return {
      label: "Due today",
      badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
      rowClass: "border-amber-200 bg-amber-50/80",
    };
  }
  return {
    label: `Due in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}`,
    badgeClass: "border-blue-200 bg-blue-100 text-blue-800",
    rowClass: "border-blue-200/80 bg-blue-50/50",
  };
}

function formatUpdatedTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function ApplicationTrackerClient() {
  const [initialStore] = useState(() => loadApplicationsState());
  const [trackerState, setTrackerState] = useState<ApplicationTrackerState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  // Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ApplicationFormDraft>(() =>
    createEmptyDraft()
  );
  const [formError, setFormError] = useState<string | null>(null);

  // Filter / Search / Sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ApplicationStatusFilter>("all");
  const [typeFilter, setTypeFilter] =
    useState<ApplicationOpportunityFilter>("all");
  const [sortBy, setSortBy] = useState<ApplicationSortBy>("updated-desc");

  // Card UI state
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const persistNext = (
    updater: (prev: ApplicationTrackerState) => ApplicationTrackerState
  ) => {
    const next: ApplicationTrackerState = {
      ...updater(trackerState),
      updatedAt: new Date().toISOString(),
    };
    setTrackerState(next);
    setStorageAvailable(saveApplicationsState(next));
  };

  const showFeedback = (msg: string) => {
    setStatusFeedback(msg);
    window.setTimeout(() => {
      setStatusFeedback((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      saved: 0,
      applied: 0,
      assessment: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };
    for (const app of trackerState.applications) {
      counts[app.status] += 1;
    }
    return counts;
  }, [trackerState.applications]);

  const upcomingDeadlines = useMemo(
    () => getUpcomingDeadlineReminders(trackerState.applications),
    [trackerState.applications]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = trackerState.applications.filter((app) => {
      if (statusFilter !== "all" && app.status !== statusFilter) {
        return false;
      }
      if (typeFilter !== "all" && app.opportunityType !== typeFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const haystack = [
        app.companyName,
        app.roleTitle,
        app.jobDescription,
        app.recruiterContact,
        app.interviewNotes,
        app.personalNotes,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...matched];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "deadline-asc": {
          if (a.deadlineDate && b.deadlineDate) {
            return (
              a.deadlineDate.localeCompare(b.deadlineDate) ||
              a.companyName.localeCompare(b.companyName)
            );
          }
          if (a.deadlineDate) return -1;
          if (b.deadlineDate) return 1;
          return b.updatedAt.localeCompare(a.updatedAt);
        }
        case "applied-desc": {
          if (a.applicationDate && b.applicationDate) {
            return (
              b.applicationDate.localeCompare(a.applicationDate) ||
              b.updatedAt.localeCompare(a.updatedAt)
            );
          }
          if (a.applicationDate) return -1;
          if (b.applicationDate) return 1;
          return b.updatedAt.localeCompare(a.updatedAt);
        }
        case "company-asc":
          return (
            a.companyName.localeCompare(b.companyName) ||
            a.roleTitle.localeCompare(b.roleTitle)
          );
        case "updated-desc":
        default:
          return b.updatedAt.localeCompare(a.updatedAt);
      }
    });

    return sorted;
  }, [trackerState.applications, searchQuery, statusFilter, typeFilter, sortBy]);

  const openNewForm = () => {
    setEditingId(null);
    setDraft(createEmptyDraft());
    setFormError(null);
    setIsFormOpen(true);
    setConfirmClearAll(false);
  };

  const openEditForm = (item: JobApplicationItem) => {
    setEditingId(item.id);
    setDraft(itemToDraft(item));
    setFormError(null);
    setIsFormOpen(true);
    setConfirmDeleteId(null);
    setConfirmClearAll(false);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setDraft(createEmptyDraft());
    setFormError(null);
  };

  const handleSaveApplication = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const companyName = draft.companyName
      .trim()
      .slice(0, APPLICATION_TEXT_LIMITS.companyName);
    const roleTitle = draft.roleTitle
      .trim()
      .slice(0, APPLICATION_TEXT_LIMITS.roleTitle);

    if (!companyName || !roleTitle) {
      setFormError("Please enter both a Company Name and a Job Role / Title.");
      return;
    }

    if (!isValidOptionalHttpUrl(draft.jobPostingUrl)) {
      setFormError(
        "Job posting URL must begin with https:// or http:// (or leave it empty)."
      );
      return;
    }

    if (draft.applicationDate && !sanitizeCalendarDate(draft.applicationDate)) {
      setFormError("Please enter a valid application date (YYYY-MM-DD).");
      return;
    }

    if (draft.deadlineDate && !sanitizeCalendarDate(draft.deadlineDate)) {
      setFormError("Please enter a valid deadline date (YYYY-MM-DD).");
      return;
    }

    if (draft.interviewDate && !sanitizeCalendarDate(draft.interviewDate)) {
      setFormError("Please enter a valid interview date (YYYY-MM-DD).");
      return;
    }

    if (
      !editingId &&
      trackerState.applications.length >= MAX_APPLICATIONS
    ) {
      setFormError(
        `Maximum limit of ${MAX_APPLICATIONS} applications reached. Remove older entries before adding more.`
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const safeUrl = sanitizeHttpUrl(draft.jobPostingUrl);
    const cleanApplicationDate = sanitizeCalendarDate(draft.applicationDate);
    const cleanDeadlineDate = sanitizeCalendarDate(draft.deadlineDate);
    const cleanInterviewDate = sanitizeCalendarDate(draft.interviewDate);

    if (editingId) {
      persistNext((prev) => ({
        ...prev,
        applications: prev.applications.map((item) =>
          item.id === editingId
            ? {
                ...item,
                companyName,
                roleTitle,
                opportunityType: draft.opportunityType,
                status: draft.status,
                jobPostingUrl: safeUrl,
                applicationDate: cleanApplicationDate,
                deadlineDate: cleanDeadlineDate,
                interviewDate: cleanInterviewDate,
                recruiterContact: draft.recruiterContact
                  .trim()
                  .slice(0, APPLICATION_TEXT_LIMITS.recruiterContact),
                jobDescription: draft.jobDescription
                  .trim()
                  .slice(0, APPLICATION_TEXT_LIMITS.jobDescription),
                interviewNotes: draft.interviewNotes
                  .trim()
                  .slice(0, APPLICATION_TEXT_LIMITS.interviewNotes),
                personalNotes: draft.personalNotes
                  .trim()
                  .slice(0, APPLICATION_TEXT_LIMITS.personalNotes),
                updatedAt: nowIso,
              }
            : item
        ),
      }));
      showFeedback(`Updated ${companyName} — ${roleTitle}`);
    } else {
      const newItem: JobApplicationItem = {
        id: createApplicationId(),
        companyName,
        roleTitle,
        opportunityType: draft.opportunityType,
        status: draft.status,
        jobPostingUrl: safeUrl,
        applicationDate: cleanApplicationDate,
        deadlineDate: cleanDeadlineDate,
        interviewDate: cleanInterviewDate,
        recruiterContact: draft.recruiterContact
          .trim()
          .slice(0, APPLICATION_TEXT_LIMITS.recruiterContact),
        jobDescription: draft.jobDescription
          .trim()
          .slice(0, APPLICATION_TEXT_LIMITS.jobDescription),
        interviewNotes: draft.interviewNotes
          .trim()
          .slice(0, APPLICATION_TEXT_LIMITS.interviewNotes),
        personalNotes: draft.personalNotes
          .trim()
          .slice(0, APPLICATION_TEXT_LIMITS.personalNotes),
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      persistNext((prev) => ({
        ...prev,
        applications: [newItem, ...prev.applications],
      }));
      showFeedback(`Added ${companyName} — ${roleTitle}`);
    }

    closeForm();
  };

  const handleQuickStatusChange = (
    id: string,
    nextStatus: ApplicationStatus
  ) => {
    const nowIso = new Date().toISOString();
    persistNext((prev) => ({
      ...prev,
      applications: prev.applications.map((item) =>
        item.id === id
          ? { ...item, status: nextStatus, updatedAt: nowIso }
          : item
      ),
    }));
  };

  const handleConfirmDelete = (id: string) => {
    const removed = trackerState.applications.find((item) => item.id === id);
    persistNext((prev) => ({
      ...prev,
      applications: prev.applications.filter((item) => item.id !== id),
    }));
    setConfirmDeleteId(null);
    if (editingId === id) {
      closeForm();
    }
    if (removed) {
      showFeedback(`Removed ${removed.companyName} — ${removed.roleTitle}`);
    }
  };

  const handleClearAll = () => {
    const cleared = clearApplicationsState();
    setTrackerState(createDefaultApplicationsState());
    setStorageAvailable(cleared);
    setConfirmClearAll(false);
    setConfirmDeleteId(null);
    closeForm();
    showFeedback("Cleared all saved applications");
  };

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setTypeFilter("all");
    setSortBy("updated-desc");
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== "all" ||
    typeFilter !== "all" ||
    sortBy !== "updated-desc";

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700">
              <ApplicationsIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Application Tracker
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Organize your internship and full-time job applications, monitor
                upcoming deadlines, update hiring stages, and keep interview
                notes in one place.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => (isFormOpen && !editingId ? closeForm() : openNewForm())}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-sm"
            >
              <PlusIcon className="h-4 w-4" />
              <span>
                {isFormOpen && !editingId ? "Close Form" : "Add Application"}
              </span>
            </button>

            {trackerState.applications.length > 0 &&
              (!confirmClearAll ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                  <span>Clear All</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="cursor-pointer rounded-xl bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Clear All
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
        </div>

        {/* Privacy Notice */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <p>
            <strong className="font-semibold text-slate-800">
              Local Browser Storage &amp; Privacy:
            </strong>{" "}
            Your applications are saved locally in this browser only. Do not
            store passwords, government IDs, or confidential documents in
            personal notes.
          </p>
        </div>

        {/* Restricted Storage Alert */}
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
              You can manage applications during this session, but changes will
              not persist after reloading this window.
            </p>
          </div>
        )}

        {statusFeedback && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
          >
            <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{statusFeedback}</span>
          </div>
        )}
      </section>

      {/* Summary Cards (Total + 6 Statuses) */}
      <section aria-label="Application counts by status">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <div className="rounded-2xl border border-slate-300/80 bg-white p-4 shadow-xs">
            <p className="text-xs font-semibold text-slate-500">Total</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {trackerState.applications.length}
            </p>
          </div>

          {APPLICATION_STATUS_OPTIONS.map((opt) => {
            const meta = STATUS_META[opt.value];
            return (
              <div
                key={opt.value}
                className={`rounded-2xl border p-4 shadow-xs ${meta.summaryCardClass}`}
              >
                <p className="text-xs font-semibold">{opt.label}</p>
                <p className="mt-1 text-2xl font-bold">
                  {statusCounts[opt.value]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming Deadline Reminders */}
      <section
        aria-labelledby="deadlines-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="deadlines-heading"
              className="text-base font-bold text-slate-900"
            >
              Upcoming Deadline Reminders
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Highlights overdue items and deadlines within the next 7 days
              (excludes Offer and Rejected applications).
            </p>
          </div>
          {upcomingDeadlines.length > 0 && (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              {upcomingDeadlines.length} attention item
              {upcomingDeadlines.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {upcomingDeadlines.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
            No overdue or upcoming deadlines within the next 7 days.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {upcomingDeadlines.map(({ application, urgency, daysRemaining }) => {
              const badge = getDeadlineBadgeMeta(urgency, daysRemaining);
              const statusMeta = STATUS_META[application.status];

              return (
                <li
                  key={application.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${badge.rowClass}`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${badge.badgeClass}`}
                      >
                        {badge.label}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <p className="truncate text-sm font-bold text-slate-900">
                      {application.companyName} — {application.roleTitle}
                    </p>
                    <p className="text-xs text-slate-600">
                      Deadline:{" "}
                      {formatCalendarDateDisplay(application.deadlineDate)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditForm(application)}
                    className="shrink-0 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Add / Edit Application Form */}
      {isFormOpen && (
        <section
          aria-labelledby="application-form-heading"
          className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2
                id="application-form-heading"
                className="text-lg font-bold text-slate-900"
              >
                {editingId ? "Edit Application" : "Add New Application"}
              </h2>
              <p className="text-xs text-slate-500">
                Fields marked with * are required. Saved locally (up to{" "}
                {MAX_APPLICATIONS} applications).
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close application form"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSaveApplication} className="mt-5 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-900"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="app-company"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Company Name *
                </label>
                <input
                  id="app-company"
                  type="text"
                  required
                  maxLength={APPLICATION_TEXT_LIMITS.companyName}
                  value={draft.companyName}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      companyName: e.target.value,
                    }))
                  }
                  placeholder="e.g., Razorpay"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="app-role"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Job Role / Title *
                </label>
                <input
                  id="app-role"
                  type="text"
                  required
                  maxLength={APPLICATION_TEXT_LIMITS.roleTitle}
                  value={draft.roleTitle}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, roleTitle: e.target.value }))
                  }
                  placeholder="e.g., Software Engineer Intern"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="app-type"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Opportunity Type
                </label>
                <select
                  id="app-type"
                  value={draft.opportunityType}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      opportunityType: e.target
                        .value as ApplicationOpportunityType,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {OPPORTUNITY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="app-status"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Current Status
                </label>
                <select
                  id="app-status"
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      status: e.target.value as ApplicationStatus,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  {APPLICATION_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="app-url"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Job Posting URL (HTTP/HTTPS)
                </label>
                <input
                  id="app-url"
                  type="url"
                  maxLength={300}
                  value={draft.jobPostingUrl}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      jobPostingUrl: e.target.value,
                    }))
                  }
                  placeholder="https://careers.example.com/job/123"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="app-applied-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Application Date
                </label>
                <input
                  id="app-applied-date"
                  type="date"
                  value={draft.applicationDate}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      applicationDate: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="app-deadline-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Application Deadline
                </label>
                <input
                  id="app-deadline-date"
                  type="date"
                  value={draft.deadlineDate}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      deadlineDate: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="app-interview-date"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Interview Date
                </label>
                <input
                  id="app-interview-date"
                  type="date"
                  value={draft.interviewDate}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      interviewDate: e.target.value,
                    }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="app-recruiter"
                className="block text-xs font-semibold text-slate-700"
              >
                Recruiter / Contact Info (optional)
              </label>
              <input
                id="app-recruiter"
                type="text"
                maxLength={APPLICATION_TEXT_LIMITS.recruiterContact}
                value={draft.recruiterContact}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    recruiterContact: e.target.value,
                  }))
                }
                placeholder="e.g., Campus Hiring Team / recruiter@company.com"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="app-description"
                className="block text-xs font-semibold text-slate-700"
              >
                Job Description / Key Requirements (optional)
              </label>
              <textarea
                id="app-description"
                rows={3}
                maxLength={APPLICATION_TEXT_LIMITS.jobDescription}
                value={draft.jobDescription}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    jobDescription: e.target.value,
                  }))
                }
                placeholder="Paste key responsibilities, required stack, or eligibility criteria..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="app-interview-notes"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Interview Notes (optional)
                </label>
                <textarea
                  id="app-interview-notes"
                  rows={3}
                  maxLength={APPLICATION_TEXT_LIMITS.interviewNotes}
                  value={draft.interviewNotes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      interviewNotes: e.target.value,
                    }))
                  }
                  placeholder="Round format, DSA topics asked, questions to prepare..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="app-personal-notes"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Personal Notes (optional)
                </label>
                <textarea
                  id="app-personal-notes"
                  rows={3}
                  maxLength={APPLICATION_TEXT_LIMITS.personalNotes}
                  value={draft.personalNotes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      personalNotes: e.target.value,
                    }))
                  }
                  placeholder="Follow-up reminders, tailored resume version used..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={closeForm}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-600 sm:text-sm"
              >
                {editingId ? "Save Changes" : "Save Application"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search, Filter & Sort Toolbar + Application List */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex-1">
              <label
                htmlFor="app-search"
                className="block text-xs font-semibold text-slate-700"
              >
                Search Applications
              </label>
              <input
                id="app-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by company, role, description, or notes..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-auto lg:grid-cols-2">
              <div>
                <label
                  htmlFor="app-filter-type"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Opportunity Type
                </label>
                <select
                  id="app-filter-type"
                  value={typeFilter}
                  onChange={(e) =>
                    setTypeFilter(
                      e.target.value as ApplicationOpportunityFilter
                    )
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value="all">All Types</option>
                  {OPPORTUNITY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="app-sort-by"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Sort By
                </label>
                <select
                  id="app-sort-by"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as ApplicationSortBy)
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                >
                  <option value="updated-desc">Recently Updated</option>
                  <option value="deadline-asc">Soonest Deadline</option>
                  <option value="applied-desc">Latest Application Date</option>
                  <option value="company-asc">Company Name (A–Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter applications by status"
            >
              <button
                type="button"
                onClick={() => setStatusFilter("all")}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === "all"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                All ({trackerState.applications.length})
              </button>
              {APPLICATION_STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === opt.value
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label} ({statusCounts[opt.value]})
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Empty / Filtered List */}
        {trackerState.applications.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <ApplicationsIcon className="mx-auto h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-slate-900">
              No applications tracked yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-600 sm:text-sm">
              Start adding internships or full-time roles you are targeting or
              applying to, along with deadlines and interview notes.
            </p>
            <button
              type="button"
              onClick={openNewForm}
              className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600"
            >
              <PlusIcon className="h-4 w-4" />
              Add Your First Application
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No applications match your current search or filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear Search &amp; Filters
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {filteredApplications.map((app) => {
              const statusMeta = STATUS_META[app.status];
              const isExpanded = Boolean(expandedIds[app.id]);
              const isClosed =
                app.status === "offer" || app.status === "rejected";
              const deadlineDays =
                !isClosed && app.deadlineDate
                  ? getLocalDaysUntilDate(app.deadlineDate)
                  : null;
              const showDeadlineTag =
                deadlineDays !== null && deadlineDays <= 7;
              const deadlineMeta = showDeadlineTag
                ? getDeadlineBadgeMeta(
                    deadlineDays < 0
                      ? "overdue"
                      : deadlineDays === 0
                        ? "today"
                        : "upcoming",
                    deadlineDays
                  )
                : null;

              const hasExpandableDetails = Boolean(
                app.jobDescription || app.interviewNotes || app.personalNotes
              );

              return (
                <article
                  key={app.id}
                  className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-5 transition-colors hover:border-slate-300/90"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {TYPE_LABELS[app.opportunityType]}
                        </span>
                        {deadlineMeta && (
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${deadlineMeta.badgeClass}`}
                          >
                            {deadlineMeta.label}
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                          {app.roleTitle}
                        </h3>
                        <p className="text-sm font-semibold text-slate-700">
                          {app.companyName}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        {app.applicationDate && (
                          <span>
                            <strong className="font-semibold text-slate-700">
                              Applied:
                            </strong>{" "}
                            {formatCalendarDateDisplay(app.applicationDate)}
                          </span>
                        )}
                        {app.deadlineDate && (
                          <span>
                            <strong className="font-semibold text-slate-700">
                              Deadline:
                            </strong>{" "}
                            {formatCalendarDateDisplay(app.deadlineDate)}
                          </span>
                        )}
                        {app.interviewDate && (
                          <span>
                            <strong className="font-semibold text-slate-700">
                              Interview:
                            </strong>{" "}
                            {formatCalendarDateDisplay(app.interviewDate)}
                          </span>
                        )}
                        {app.recruiterContact && (
                          <span>
                            <strong className="font-semibold text-slate-700">
                              Contact:
                            </strong>{" "}
                            {app.recruiterContact}
                          </span>
                        )}
                        <span>
                          Updated {formatUpdatedTimestamp(app.updatedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Card Controls */}
                    <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                      <label className="sr-only" htmlFor={`status-${app.id}`}>
                        Quick status update for {app.companyName}{" "}
                        {app.roleTitle}
                      </label>
                      <select
                        id={`status-${app.id}`}
                        value={app.status}
                        onChange={(e) =>
                          handleQuickStatusChange(
                            app.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      >
                        {APPLICATION_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {app.jobPostingUrl && (
                        <a
                          href={app.jobPostingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:border-blue-300 hover:bg-blue-50"
                        >
                          <span>Job Link</span>
                          <ExternalLinkIcon className="h-3.5 w-3.5" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => openEditForm(app)}
                        className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>

                      {confirmDeleteId !== app.id ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(app.id)}
                          aria-label={`Delete ${app.companyName} ${app.roleTitle}`}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:border-rose-200 hover:bg-rose-50"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(app.id)}
                            className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Confirm Delete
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
                  </div>

                  {hasExpandableDetails && (
                    <div className="mt-3 border-t border-slate-200/70 pt-3">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() => toggleExpanded(app.id)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700"
                      >
                        {isExpanded ? (
                          <ArrowUpIcon className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownIcon className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {isExpanded
                            ? "Hide description & notes"
                            : "Show description & notes"}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                          {app.jobDescription && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                              <p className="text-xs font-bold text-slate-800">
                                Job Description
                              </p>
                              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                                {app.jobDescription}
                              </p>
                            </div>
                          )}

                          {app.interviewNotes && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                              <p className="text-xs font-bold text-slate-800">
                                Interview Notes
                              </p>
                              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                                {app.interviewNotes}
                              </p>
                            </div>
                          )}

                          {app.personalNotes && (
                            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                              <p className="text-xs font-bold text-slate-800">
                                Personal Notes
                              </p>
                              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                                {app.personalNotes}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
