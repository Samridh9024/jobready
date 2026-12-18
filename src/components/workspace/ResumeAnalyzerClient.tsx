"use client";

import { useState } from "react";
import { SAMPLE_CAREER_PATHS, SAMPLE_STUDENT_RESUME } from "@/data/career-data";
import { analyzeResumeText } from "@/lib/resume-analyzer";
import { CheckCircleIcon, InfoIcon, ResumeIcon } from "@/components/Icons";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type { ResumeAnalysisResult } from "@/types/workspace";

export function ResumeAnalyzerClient() {
  const { state, saveResumeAnalysis, updateResumeDraft } = useWorkspace();

  const [resumeText, setResumeText] = useState(state.resume.resumeText);
  const [targetRoleId, setTargetRoleId] = useState(
    state.resume.targetRoleId || state.profile.targetCareerId || "fullstack-developer"
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysisResult | null>(() => {
    if (state.resume.resumeText.trim().length >= 30 && state.resume.lastScore !== null) {
      return analyzeResumeText(
        state.resume.resumeText,
        state.resume.targetRoleId || "fullstack-developer"
      );
    }
    return null;
  });

  const handleAnalyze = () => {
    const trimmed = resumeText.trim();
    if (trimmed.length < 30) {
      setErrorMessage(
        "Please paste at least a short resume summary or project section (30+ characters) before running the check."
      );
      setAnalysis(null);
      return;
    }

    setErrorMessage(null);
    const result = analyzeResumeText(trimmed, targetRoleId);
    setAnalysis(result);
    saveResumeAnalysis(trimmed, targetRoleId, result.score);
  };

  const handleLoadSample = () => {
    setErrorMessage(null);
    setResumeText(SAMPLE_STUDENT_RESUME);
    updateResumeDraft(SAMPLE_STUDENT_RESUME, targetRoleId);
    const result = analyzeResumeText(SAMPLE_STUDENT_RESUME, targetRoleId);
    setAnalysis(result);
    saveResumeAnalysis(SAMPLE_STUDENT_RESUME, targetRoleId, result.score);
  };

  const handleClear = () => {
    setErrorMessage(null);
    setResumeText("");
    setAnalysis(null);
    updateResumeDraft("", targetRoleId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
              <ResumeIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Resume Analyzer
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Paste your resume text below to check for key sections, technical
                skills, action verbs, and measurable project outcomes.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <InfoIcon className="h-3.5 w-3.5" />
            Transparent Rule-Based Check (No AI)
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Input Column */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="resume-role-select"
              className="text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Target Role for Keyword Check
            </label>
          </div>

          <select
            id="resume-role-select"
            value={targetRoleId}
            onChange={(e) => {
              setTargetRoleId(e.target.value);
              updateResumeDraft(resumeText, e.target.value);
            }}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          >
            {SAMPLE_CAREER_PATHS.map((career) => (
              <option key={career.id} value={career.id}>
                {career.title}
              </option>
            ))}
          </select>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="resume-textarea"
              className="text-sm font-semibold text-slate-900"
            >
              Resume Text
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="cursor-pointer rounded-lg border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 transition-colors hover:bg-purple-100"
              >
                Load Sample Student Resume
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Clear
              </button>
            </div>
          </div>

          <textarea
            id="resume-textarea"
            rows={13}
            value={resumeText}
            onChange={(e) => {
              setResumeText(e.target.value);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            placeholder="Paste your resume sections here (Education, Skills, Projects, Experience, GitHub/Portfolio links)..."
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/40 p-3.5 font-mono text-xs leading-relaxed text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 sm:text-sm"
          />

          <p className="mt-2 text-xs text-slate-500">
            Tip: Avoid pasting private phone numbers or home addresses; your
            draft is stored only in this browser.
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              className="cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Analyze Resume
            </button>
            <span className="text-xs text-slate-500">
              {resumeText.trim()
                ? `${resumeText.trim().split(/\s+/).filter(Boolean).length} words`
                : "0 words"}
            </span>
          </div>
        </section>

        {/* Results Column */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-6">
          {!analysis ? (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
              <ResumeIcon className="h-10 w-10 text-slate-300" />
              <h2 className="mt-3 text-base font-bold text-slate-800">
                No Resume Checked Yet
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500 sm:text-sm">
                Paste your resume text on the left or click{" "}
                <strong>Load Sample Student Resume</strong> to see a transparent
                100-point breakdown.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Score Header */}
              <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50/80 to-purple-50/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Rule-Based Score Breakdown
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-slate-900">
                      {analysis.score}{" "}
                      <span className="text-base font-semibold text-slate-500">
                        / 100
                      </span>
                    </p>
                  </div>
                  <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs">
                    {analysis.wordCount} words checked
                  </span>
                </div>

                <div
                  className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white"
                  role="progressbar"
                  aria-valuenow={analysis.score}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Resume score ${analysis.score} out of 100`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600"
                    style={{ width: `${analysis.score}%` }}
                  />
                </div>
              </div>

              {/* How the Score Was Calculated */}
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  How This Score Was Calculated
                </h2>
                <div className="mt-3 space-y-3">
                  {analysis.criteria.map((criterion) => (
                    <div
                      key={criterion.id}
                      className="rounded-xl border border-slate-200/80 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-slate-900">{criterion.label}</span>
                        <span className="text-blue-700">
                          {criterion.earned} / {criterion.max} pts
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {criterion.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Sections & Keywords */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Missing Section Cues
                  </h3>
                  {analysis.missingSections.length === 0 ? (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-blue-700">
                      <CheckCircleIcon className="h-4 w-4" />
                      All 6 core sections detected.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1 text-xs text-slate-600">
                      {analysis.missingSections.map((sec) => (
                        <li key={sec}>• {sec}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Detected Skills ({analysis.detectedSkills.length})
                  </h3>
                  {analysis.detectedSkills.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">
                      No common tech skill keywords detected yet.
                    </p>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {analysis.detectedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Actionable Improvements */}
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Suggested Improvements
                </h2>
                {analysis.improvements.length === 0 ? (
                  <p className="mt-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs font-medium text-blue-900">
                    Strong structure! Every rule-based check passed. Review your
                    bullets manually for grammar and project accuracy before
                    sending.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {analysis.improvements.map((tip) => (
                      <li
                        key={tip}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5 text-xs leading-relaxed text-slate-700"
                      >
                        {tip}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
