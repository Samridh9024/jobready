"use client";

import { useMemo, useState } from "react";
import { CODING_PROBLEMS, CODING_TOPICS } from "@/data/coding-data";
import {
  clearCodingPracticeState,
  createDefaultCodingPracticeState,
  loadCodingPracticeState,
  saveCodingPracticeState,
} from "@/lib/coding-storage";
import {
  CheckCircleIcon,
  CodeIcon,
  InfoIcon,
  ResetIcon,
} from "@/components/Icons";
import type {
  CodingDifficulty,
  CodingPracticeState,
  CodingProblemStatus,
  CodingTopic,
} from "@/types/coding";

type TopicFilter = "All" | CodingTopic;
type DifficultyFilter = "All" | CodingDifficulty;
type StatusFilter = "All" | CodingProblemStatus;

const MAX_NOTE_CHARS = 1_000;

function getDifficultyBadgeClass(difficulty: CodingDifficulty): string {
  return difficulty === "Easy"
    ? "border-blue-200 bg-blue-50 text-blue-800"
    : "border-purple-200 bg-purple-50 text-purple-800";
}

function getStatusBadgeClass(status: CodingProblemStatus): string {
  switch (status) {
    case "solved":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "needs-review":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "not-started":
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

function getStatusLabel(status: CodingProblemStatus): string {
  switch (status) {
    case "solved":
      return "Solved";
    case "needs-review":
      return "Needs Review";
    case "not-started":
      return "Not Started";
  }
}

export function CodingPracticeClient() {
  const [initialStore] = useState(() => loadCodingPracticeState());
  const [practiceState, setPracticeState] = useState<CodingPracticeState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  const [selectedTopic, setSelectedTopic] = useState<TopicFilter>("All");
  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [confirmReset, setConfirmReset] = useState(false);

  const persistNextState = (
    updater: (prev: CodingPracticeState) => CodingPracticeState
  ) => {
    const next = updater(practiceState);
    setPracticeState(next);
    setStorageAvailable(saveCodingPracticeState(next));
  };

  const getProblemStatus = (id: string): CodingProblemStatus => {
    return practiceState.statusById[id] ?? "not-started";
  };

  const handleSetStatus = (id: string, nextStatus: CodingProblemStatus) => {
    persistNextState((prev) => {
      const nextStatusMap = { ...prev.statusById };
      if (nextStatus === "not-started") {
        delete nextStatusMap[id];
      } else {
        nextStatusMap[id] = nextStatus;
      }

      return {
        ...prev,
        statusById: nextStatusMap,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleNoteChange = (id: string, value: string) => {
    const bounded = value.slice(0, MAX_NOTE_CHARS);
    persistNextState((prev) => {
      const nextNotes = { ...prev.notesById };
      if (bounded.length === 0) {
        delete nextNotes[id];
      } else {
        nextNotes[id] = bounded;
      }

      return {
        ...prev,
        notesById: nextNotes,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleResetProgress = () => {
    const cleared = clearCodingPracticeState();
    setPracticeState(createDefaultCodingPracticeState());
    setStorageAvailable(cleared);
    setConfirmReset(false);
  };

  const toggleGuidance = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const stats = useMemo(() => {
    let solvedCount = 0;
    let reviewCount = 0;
    const solvedByTopic: Record<CodingTopic, number> = {
      "Arrays & Strings": 0,
      "Hashing & Frequency Maps": 0,
      "Two Pointers & Sliding Window": 0,
      "Stack & Queue": 0,
      "Searching & Sorting": 0,
      "Recursion & Linked Lists": 0,
      "Trees Basics": 0,
    };

    for (const problem of CODING_PROBLEMS) {
      const status = practiceState.statusById[problem.id] ?? "not-started";
      if (status === "solved") {
        solvedCount += 1;
        solvedByTopic[problem.topic] += 1;
      } else if (status === "needs-review") {
        reviewCount += 1;
      }
    }

    const totalCount = CODING_PROBLEMS.length;
    const notStartedCount = totalCount - solvedCount - reviewCount;
    const solvedPercent = Math.round((solvedCount / totalCount) * 100);

    return {
      totalCount,
      solvedCount,
      reviewCount,
      notStartedCount,
      solvedPercent,
      solvedByTopic,
    };
  }, [practiceState.statusById]);

  const filteredProblems = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();

    return CODING_PROBLEMS.filter((problem) => {
      if (selectedTopic !== "All" && problem.topic !== selectedTopic) {
        return false;
      }
      if (
        difficultyFilter !== "All" &&
        problem.difficulty !== difficultyFilter
      ) {
        return false;
      }
      const status = practiceState.statusById[problem.id] ?? "not-started";
      if (statusFilter !== "All" && status !== statusFilter) {
        return false;
      }
      if (normalizedSearch.length > 0) {
        const haystack =
          `${problem.title} ${problem.topic} ${problem.pattern} ${problem.statement}`.toLowerCase();
        if (!haystack.includes(normalizedSearch)) {
          return false;
        }
      }
      return true;
    });
  }, [
    difficultyFilter,
    practiceState.statusById,
    searchQuery,
    selectedTopic,
    statusFilter,
  ]);

  const hasSavedProgress =
    Object.keys(practiceState.statusById).length > 0 ||
    Object.keys(practiceState.notesById).length > 0;

  return (
    <div className="space-y-6">
      {/* Header & Summary Progress */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <CodeIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Coding Practice (DSA Tracker)
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Work through 35 placement-focused DSA problems across 7 core
                topics. Track your status, reveal step-by-step hints and target
                complexities, and save personal approach notes locally.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Offline Progress Tracker · No Code Runner
          </span>
        </div>

        {/* Summary Metrics */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
            <p className="text-xs font-medium text-emerald-800">Solved</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {stats.solvedCount} / {stats.totalCount}
            </p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-3.5">
            <p className="text-xs font-medium text-amber-800">Needs Review</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {stats.reviewCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-600">Not Started</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {stats.notStartedCount}
            </p>
          </div>
        </div>

        {/* Progress Bar + Reset */}
        <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
            <span className="text-slate-700">
              Overall DSA Sheet Completion
            </span>
            <span className="text-blue-700">{stats.solvedPercent}% Solved</span>
          </div>

          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white"
            role="progressbar"
            aria-valuenow={stats.solvedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`DSA practice completion ${stats.solvedPercent} percent`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${stats.solvedPercent}%` }}
            />
          </div>

          {hasSavedProgress && (
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200/70 pt-3">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-white hover:text-slate-800"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                  Reset DSA Progress
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-600">
                    Clear all DSA statuses &amp; notes?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    className="cursor-pointer rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {!storageAvailable && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
        >
          Browser storage (`localStorage`) appears restricted in this window.
          You can still browse hints and track problems in this session, though
          changes may not persist after reloading.
        </div>
      )}

      {/* Search & Filters */}
      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTopic("All")}
            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedTopic === "All"
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            All Topics ({stats.totalCount})
          </button>

          {CODING_TOPICS.map((topic) => {
            const topicSolved = stats.solvedByTopic[topic];
            const isSelected = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {topic}{" "}
                <span
                  className={isSelected ? "text-blue-100" : "text-slate-400"}
                >
                  ({topicSolved}/5)
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label htmlFor="coding-search" className="sr-only">
              Search DSA problems
            </label>
            <input
              id="coding-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem title, pattern, or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
            />
          </div>

          <div className="flex items-center gap-2 sm:col-span-3">
            <label
              htmlFor="coding-difficulty-filter"
              className="shrink-0 text-xs font-semibold text-slate-600"
            >
              Difficulty:
            </label>
            <select
              id="coding-difficulty-filter"
              value={difficultyFilter}
              onChange={(e) =>
                setDifficultyFilter(e.target.value as DifficultyFilter)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
            </select>
          </div>

          <div className="flex items-center gap-2 sm:col-span-3">
            <label
              htmlFor="coding-status-filter"
              className="shrink-0 text-xs font-semibold text-slate-600"
            >
              Status:
            </label>
            <select
              id="coding-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="All">All</option>
              <option value="not-started">Not Started</option>
              <option value="needs-review">Needs Review</option>
              <option value="solved">Solved</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Showing{" "}
          <strong className="font-semibold text-slate-800">
            {filteredProblems.length}
          </strong>{" "}
          of {stats.totalCount} problems
        </p>
      </section>

      {/* Problem List */}
      {filteredProblems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No DSA problems match your current search or filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic("All");
              setDifficultyFilter("All");
              setStatusFilter("All");
              setSearchQuery("");
            }}
            className="mt-3 cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProblems.map((problem) => {
            const status = getProblemStatus(problem.id);
            const isExpanded = Boolean(expandedIds[problem.id]);
            const noteValue = practiceState.notesById[problem.id] ?? "";

            return (
              <article
                key={problem.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
              >
                {/* Badges Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {problem.topic}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getDifficultyBadgeClass(
                        problem.difficulty
                      )}`}
                    >
                      {problem.difficulty}
                    </span>
                    <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      Pattern: {problem.pattern}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClass(
                      status
                    )}`}
                  >
                    {status === "solved" && (
                      <CheckCircleIcon className="h-3.5 w-3.5" />
                    )}
                    {getStatusLabel(status)}
                  </span>
                </div>

                {/* Problem Title & Statement */}
                <h2 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">
                  {problem.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                  {problem.statement}
                </p>

                {/* Example Input / Output */}
                <div className="mt-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 font-mono text-xs text-slate-800">
                  <p>
                    <strong className="font-semibold text-slate-900">
                      Input:
                    </strong>{" "}
                    {problem.exampleInput}
                  </p>
                  <p className="mt-1">
                    <strong className="font-semibold text-slate-900">
                      Output:
                    </strong>{" "}
                    {problem.exampleOutput}
                  </p>
                  {problem.exampleExplanation && (
                    <p className="mt-1.5 font-sans text-[11px] text-slate-500">
                      {problem.exampleExplanation}
                    </p>
                  )}
                </div>

                {/* Personal Approach Notes */}
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`coding-note-${problem.id}`}
                      className="text-xs font-semibold text-slate-700"
                    >
                      Your Approach &amp; Edge-Case Notes (Auto-saved locally)
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {noteValue.length} / {MAX_NOTE_CHARS}
                    </span>
                  </div>
                  <textarea
                    id={`coding-note-${problem.id}`}
                    rows={2}
                    maxLength={MAX_NOTE_CHARS}
                    value={noteValue}
                    onChange={(e) =>
                      handleNoteChange(problem.id, e.target.value)
                    }
                    placeholder="Write down your logic, edge cases, or language notes..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                  />
                </div>

                {/* Actions Row */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => toggleGuidance(problem.id)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {isExpanded
                      ? "Hide Hint & Complexity Guide"
                      : "Show Hint & Complexity Guide"}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSetStatus(problem.id, "not-started")}
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        status === "not-started"
                          ? "border-slate-700 bg-slate-800 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      Not Started
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSetStatus(problem.id, "needs-review")
                      }
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        status === "needs-review"
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      }`}
                    >
                      Needs Review
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetStatus(problem.id, "solved")}
                      className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        status === "solved"
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      Solved
                    </button>
                  </div>
                </div>

                {/* Expandable Learning Guidance */}
                {isExpanded && (
                  <div className="mt-4 space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
                        Step-by-Step Hint
                      </p>
                      <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {problem.hintSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="grid grid-cols-1 gap-2 border-t border-blue-100 pt-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-blue-100 bg-white px-3 py-2">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Target Time Complexity
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-bold text-slate-900">
                          {problem.timeComplexity}
                        </p>
                      </div>
                      <div className="rounded-lg border border-blue-100 bg-white px-3 py-2">
                        <p className="text-[11px] font-semibold text-slate-500">
                          Target Space Complexity
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-bold text-slate-900">
                          {problem.spaceComplexity}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-blue-100 pt-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-purple-800">
                        Key Takeaway
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {problem.keyTakeaway}
                      </p>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
