"use client";

import { useState } from "react";
import { InfoIcon, SparklesIcon } from "@/components/Icons";
import type { MockInterviewEvaluation } from "@/types/mock-interview";

interface MockInterviewEvaluationCardProps {
  evaluation: MockInterviewEvaluation;
  idealOutline?: string;
  allowFollowUpReflection?: boolean;
}

function getScoreBadgeClass(score: number): string {
  if (score >= 4) {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (score === 3) {
    return "border-blue-200 bg-blue-50 text-blue-800";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

export function MockInterviewEvaluationCard({
  evaluation,
  idealOutline,
  allowFollowUpReflection = false,
}: MockInterviewEvaluationCardProps) {
  const [showOutline, setShowOutline] = useState(false);
  const [reflectionDraft, setReflectionDraft] = useState("");

  const isGemini = evaluation.source === "gemini";
  const dimensions = [
    { key: "Correctness", data: evaluation.correctness },
    { key: "Clarity", data: evaluation.clarity },
    { key: "Completeness", data: evaluation.completeness },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Source & Overall Score Header */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
          isGemini
            ? "border-blue-200 bg-blue-50/60"
            : "border-amber-200 bg-amber-50/80"
        }`}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isGemini
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white"
                  : "border border-amber-300 bg-amber-100 text-amber-950"
              }`}
            >
              {isGemini ? (
                <SparklesIcon className="h-3.5 w-3.5" />
              ) : (
                <InfoIcon className="h-3.5 w-3.5" />
              )}
              {evaluation.sourceLabel}
            </span>

            {isGemini && evaluation.modelUsed && (
              <span className="rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-800">
                {evaluation.fallbackUsed
                  ? `Fallback: ${evaluation.modelUsed}`
                  : evaluation.modelUsed}
              </span>
            )}
          </div>

          {!isGemini && evaluation.fallbackReason && (
            <p className="text-xs leading-relaxed text-amber-900">
              {evaluation.fallbackReason}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2 text-right">
          <p className="text-[11px] font-semibold text-slate-500">
            Overall Score
          </p>
          <p className="text-lg font-bold text-slate-900">
            {evaluation.overallScore.toFixed(1)} / 5.0
          </p>
        </div>
      </div>

      {/* Three Dimension Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {dimensions.map(({ key, data }) => (
          <div
            key={key}
            className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                {key}
              </p>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${getScoreBadgeClass(
                  data.score
                )}`}
              >
                {data.score}/5 · {data.label}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {data.comment}
            </p>
          </div>
        ))}
      </div>

      {/* Strengths & Missing Concepts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            Strengths
          </p>
          {evaluation.strengths.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {evaluation.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-600">
              Keep building out your explanation with concrete examples.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-purple-100 bg-purple-50/40 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-purple-900">
            Missing Concepts to Cover
          </p>
          {evaluation.missingConcepts.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 sm:text-sm">
              {evaluation.missingConcepts.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-xs text-slate-700 sm:text-sm">
              No major concept gaps detected for this question.
            </p>
          )}
        </div>
      </div>

      {/* Improvement Tip */}
      {evaluation.improvementTip && (
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Improvement Tip
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
            {evaluation.improvementTip}
          </p>
        </div>
      )}

      {/* Optional Follow-Up Question (No Extra Gemini Call) */}
      {evaluation.followUpQuestion && (
        <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-900">
              Optional Follow-Up Question
            </p>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              Self-Reflection Only · No Extra AI Call
            </span>
          </div>
          <p className="mt-2 text-xs font-semibold leading-relaxed text-slate-900 sm:text-sm">
            {evaluation.followUpQuestion}
          </p>

          {allowFollowUpReflection && (
            <div className="mt-3">
              <label
                htmlFor="followup-reflection"
                className="block text-[11px] font-semibold text-slate-600"
              >
                Optional Practice Scratchpad (stays in this view only—not
                submitted to Gemini)
              </label>
              <textarea
                id="followup-reflection"
                rows={2}
                maxLength={600}
                value={reflectionDraft}
                onChange={(e) => setReflectionDraft(e.target.value)}
                placeholder="Rehearse how you would answer this follow-up out loud..."
                className="mt-1 w-full rounded-xl border border-blue-200/80 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>
          )}
        </div>
      )}

      {/* Reference Ideal Outline Toggle */}
      {idealOutline && (
        <div>
          <button
            type="button"
            aria-expanded={showOutline}
            onClick={() => setShowOutline((prev) => !prev)}
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            {showOutline ? "Hide Sample Answer Outline" : "View Sample Answer Outline"}
          </button>
          {showOutline && (
            <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
              <strong className="font-semibold text-slate-900">
                Sample Outline:
              </strong>{" "}
              {idealOutline}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
