"use client";

import { useState } from "react";
import {
  INTERVIEW_CATEGORIES,
  PRACTICE_INTERVIEW_QUESTIONS,
} from "@/data/career-data";
import { CheckCircleIcon, InfoIcon, InterviewIcon } from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type { InterviewCategory } from "@/types/workspace";

type StatusFilter = "all" | "not-practiced" | "needs-review" | "confident";

export function InterviewPrepClient() {
  const { state, recordInterviewPractice, saveInterviewNote } = useWorkspace();

  const [selectedCategory, setSelectedCategory] = useState<
    "All" | InterviewCategory
  >("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const practicedSet = new Set(state.interviews.practicedIds);
  const confidentCount = Object.values(state.interviews.confidenceById).filter(
    (status) => status === "confident"
  ).length;
  const reviewCount = Object.values(state.interviews.confidenceById).filter(
    (status) => status === "needs-review"
  ).length;

  const filteredQuestions = PRACTICE_INTERVIEW_QUESTIONS.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const confidence = state.interviews.confidenceById[item.id];
    const isPracticed = practicedSet.has(item.id);

    let matchesStatus = true;
    if (statusFilter === "not-practiced") {
      matchesStatus = !isPracticed;
    } else if (statusFilter === "needs-review") {
      matchesStatus = confidence === "needs-review";
    } else if (statusFilter === "confident") {
      matchesStatus = confidence === "confident";
    }

    return matchesCategory && matchesStatus;
  });

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
              <InterviewIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Interview Preparation
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Practice categorized technical and HR questions, reveal
                structured guidance, and save your own short answer notes in
                this browser.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Practice Material Only · Sample Questions
          </span>
        </div>

        {/* Summary Counters */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
            <p className="text-xs font-medium text-slate-500">
              Total Practiced
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {practicedSet.size} / {PRACTICE_INTERVIEW_QUESTIONS.length}
            </p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
            <p className="text-xs font-medium text-blue-700">Marked Confident</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {confidentCount}
            </p>
          </div>
          <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-3.5">
            <p className="text-xs font-medium text-purple-700">Needs Review</p>
            <p className="mt-1 text-xl font-bold text-slate-900">
              {reviewCount}
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === "All"
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              All Categories
            </button>
            {INTERVIEW_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  selectedCategory === category
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="interview-status-filter"
              className="text-xs font-semibold text-slate-600"
            >
              Status:
            </label>
            <select
              id="interview-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All Questions</option>
              <option value="not-practiced">Not Practiced Yet</option>
              <option value="needs-review">Needs Review</option>
              <option value="confident">Confident</option>
            </select>
          </div>
        </div>
      </section>

      {/* Question Cards */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No practice questions match those filters.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Switch back to &ldquo;All Questions&rdquo; or pick another category.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((item) => {
            const isRevealed = Boolean(revealedIds[item.id]);
            const confidence = state.interviews.confidenceById[item.id];
            const noteValue = state.interviews.notesById[item.id] ?? "";

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {item.category}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {item.difficulty}
                    </span>
                  </div>

                  {confidence && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        confidence === "confident"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-purple-50 text-purple-700"
                      }`}
                    >
                      <CheckCircleIcon className="h-3.5 w-3.5" />
                      {confidence === "confident"
                        ? "Confident"
                        : "Needs Review"}
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900 sm:text-lg">
                  {item.question}
                </h2>
                <p className="mt-1.5 text-xs text-slate-500">
                  <strong>Why interviewers ask this:</strong> {item.whyAsked}
                </p>

                {/* Personal Practice Notes */}
                <div className="mt-4">
                  <label
                    htmlFor={`note-${item.id}`}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Your Practice Notes (Optional, saved locally)
                  </label>
                  <textarea
                    id={`note-${item.id}`}
                    rows={2}
                    maxLength={1000}
                    value={noteValue}
                    onChange={(e) => saveInterviewNote(item.id, e.target.value)}
                    placeholder="Jot down bullet points you want to mention..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
                  />
                </div>

                {/* Action Controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    aria-expanded={isRevealed}
                    onClick={() => toggleReveal(item.id)}
                    className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {isRevealed
                      ? "Hide Guidance & Sample Outline"
                      : "Reveal Guidance & Sample Outline"}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        recordInterviewPractice(
                          item.id,
                          "needs-review",
                          noteValue
                        )
                      }
                      className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        confidence === "needs-review"
                          ? "border-purple-600 bg-purple-600 text-white"
                          : "border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100"
                      }`}
                    >
                      Needs Review
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        recordInterviewPractice(item.id, "confident", noteValue)
                      }
                      className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                        confidence === "confident"
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100"
                      }`}
                    >
                      Mark Confident
                    </button>
                  </div>
                </div>

                {/* Revealed Answer Guidance */}
                {isRevealed && (
                  <div className="mt-4 space-y-3 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
                        Key Points to Cover
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {item.suggestedPoints.map((point) => (
                          <li key={point}>• {point}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border-t border-blue-100 pt-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-purple-800">
                        Sample Answer Outline
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-700 sm:text-sm">
                        {item.sampleOutline}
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
