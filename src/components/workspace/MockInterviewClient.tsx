"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getQuestionById,
  getRoleMeta,
  MOCK_INTERVIEW_ROLES,
  selectMockInterviewQuestions,
  type MockDifficultyPreference,
} from "@/data/mock-interview-data";
import { evaluateMockAnswerLocally } from "@/lib/mock-interview-fallback";
import {
  clearMockInterviewState,
  createDefaultMockInterviewState,
  loadMockInterviewState,
  saveMockInterviewState,
} from "@/lib/mock-interview-storage";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  InfoIcon,
  MockInterviewIcon,
  ResetIcon,
  ShieldIcon,
  SparklesIcon,
  TrashIcon,
} from "@/components/Icons";
import { MockInterviewEvaluationCard } from "@/components/workspace/MockInterviewEvaluationCard";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import type {
  MockInterviewEvaluation,
  MockInterviewRoleId,
  MockInterviewSession,
  MockInterviewStorageState,
  MockInterviewTurn,
} from "@/types/mock-interview";

const MAX_ANSWER_CHARS = 2_000;

interface ApiEvalResponse {
  evaluation?: MockInterviewEvaluation;
  error?: {
    code?: string;
    message?: string;
    retryable?: boolean;
    retryAfterSeconds?: number;
  };
}

interface SubmissionErrorBanner {
  message: string;
  isQuota: boolean;
  retryable: boolean;
}

function createSessionId(): string {
  return `mi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function computeAverageScore(turns: readonly MockInterviewTurn[]): number {
  if (turns.length === 0) {
    return 0;
  }
  const sum = turns.reduce(
    (acc, turn) => acc + turn.evaluation.overallScore,
    0
  );
  return Number((sum / turns.length).toFixed(1));
}

function isValidRoleId(id: string): id is MockInterviewRoleId {
  return MOCK_INTERVIEW_ROLES.some((role) => role.id === id);
}

export function MockInterviewClient() {
  const { state: workspaceState } = useWorkspace();

  const [initialStore] = useState(() => loadMockInterviewState());
  const [storageState, setStorageState] = useState<MockInterviewStorageState>(
    initialStore.state
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  // Setup preferences
  const defaultRoleId: MockInterviewRoleId = isValidRoleId(
    workspaceState.profile.targetCareerId
  )
    ? workspaceState.profile.targetCareerId
    : "fullstack-developer";

  const [selectedRoleId, setSelectedRoleId] =
    useState<MockInterviewRoleId>(defaultRoleId);
  const [selectedCount, setSelectedCount] = useState<3 | 5>(3);
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<MockDifficultyPreference>("Mixed");

  // Active turn & review state
  const [answerDraft, setAnswerDraft] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] =
    useState<SubmissionErrorBanner | null>(null);
  const [retryableLocalTurn, setRetryableLocalTurn] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [reviewSessionId, setReviewSessionId] = useState<string | null>(null);
  const [confirmExitSession, setConfirmExitSession] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (cooldownSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const persistState = (next: MockInterviewStorageState) => {
    setStorageState(next);
    setStorageAvailable(saveMockInterviewState(next));
  };

  const activeSession = storageState.activeSession;
  const reviewSession = useMemo(() => {
    if (!reviewSessionId) {
      return null;
    }
    return (
      storageState.history.find((session) => session.id === reviewSessionId) ??
      null
    );
  }, [reviewSessionId, storageState.history]);

  const handleStartSession = () => {
    const roleMeta = getRoleMeta(selectedRoleId);
    const chosenQuestions = selectMockInterviewQuestions(
      selectedRoleId,
      selectedCount,
      selectedDifficulty
    );

    const newSession: MockInterviewSession = {
      id: createSessionId(),
      roleId: selectedRoleId,
      roleTitle: roleMeta.title,
      questionCount: chosenQuestions.length,
      status: "in-progress",
      questionIds: chosenQuestions.map((q) => q.id),
      currentIndex: 0,
      turns: [],
      startedAt: new Date().toISOString(),
      completedAt: null,
    };

    setAnswerDraft("");
    setSubmissionError(null);
    setRetryableLocalTurn(false);
    setReviewSessionId(null);
    setConfirmExitSession(false);

    persistState({
      ...storageState,
      activeSession: newSession,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleSubmitAnswer = async (
    answerOverride?: string,
    isRetry = false
  ) => {
    if (!activeSession || isSubmitting) {
      return;
    }

    const questionId = activeSession.questionIds[activeSession.currentIndex];
    const question = questionId ? getQuestionById(questionId) : undefined;
    if (!question) {
      return;
    }

    const rawAnswer = (answerOverride ?? answerDraft).trim();
    if (!rawAnswer) {
      setSubmissionError({
        message: "Please write an answer before submitting.",
        isQuota: false,
        retryable: false,
      });
      return;
    }

    if (rawAnswer.length > MAX_ANSWER_CHARS) {
      setSubmissionError({
        message: `Please keep your answer within ${MAX_ANSWER_CHARS} characters.`,
        isQuota: false,
        retryable: false,
      });
      return;
    }

    if (isRetry && cooldownSeconds > 0) {
      return;
    }

    setSubmissionError(null);
    setIsSubmitting(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const saveTurnEvaluation = (evaluation: MockInterviewEvaluation) => {
      const turn: MockInterviewTurn = {
        questionId: question.id,
        questionText: question.question,
        category: question.category,
        difficulty: question.difficulty,
        answerText: rawAnswer,
        submittedAt: new Date().toISOString(),
        evaluation,
      };

      const updatedTurns = [...activeSession.turns];
      updatedTurns[activeSession.currentIndex] = turn;

      const nextSession: MockInterviewSession = {
        ...activeSession,
        turns: updatedTurns,
      };

      persistState({
        ...storageState,
        activeSession: nextSession,
        updatedAt: new Date().toISOString(),
      });
    };

    try {
      const response = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          roleId: activeSession.roleId,
          questionId: question.id,
          answer: rawAnswer,
          turnType: "main",
          ...(workspaceState.profile.degreeTrack
            ? { degreeTrack: workspaceState.profile.degreeTrack }
            : {}),
          ...(workspaceState.profile.academicStage
            ? { academicStage: workspaceState.profile.academicStage }
            : {}),
        }),
      });

      const payload = (await response
        .json()
        .catch(() => null)) as ApiEvalResponse | null;

      if (response.ok && payload?.evaluation) {
        setRetryableLocalTurn(false);
        setSubmissionError(null);
        saveTurnEvaluation(payload.evaluation);
        return;
      }

      const code = payload?.error?.code ?? `HTTP_${response.status}`;
      const errorMessage =
        payload?.error?.message ??
        "Unable to get Gemini AI evaluation right now.";

      // Do not fall back on 400 validation errors — let the student revise input.
      if (response.status === 400 && code === "INVALID_REQUEST") {
        setSubmissionError({
          message: errorMessage,
          isQuota: false,
          retryable: false,
        });
        return;
      }

      const isQuota =
        response.status === 429 ||
        code === "QUOTA_EXCEEDED" ||
        code === "RATE_LIMITED";

      const retryAfter =
        typeof payload?.error?.retryAfterSeconds === "number" &&
        payload.error.retryAfterSeconds > 0
          ? Math.ceil(payload.error.retryAfterSeconds)
          : isQuota
            ? 60
            : 0;

      if (retryAfter > 0) {
        setCooldownSeconds(retryAfter);
      }

      const retryable = payload?.error?.retryable ?? response.status >= 500;
      const fallbackReason = isQuota
        ? "Gemini free-tier quota or rate limit was reached. Evaluated offline using Local Rubric Check — Not AI."
        : `${errorMessage} Evaluated offline using Local Rubric Check — Not AI.`;

      const localEval = evaluateMockAnswerLocally({
        question,
        answer: rawAnswer,
        fallbackReason,
      });

      setRetryableLocalTurn(retryable);
      setSubmissionError({
        message: errorMessage,
        isQuota,
        retryable,
      });
      saveTurnEvaluation(localEval);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      const localEval = evaluateMockAnswerLocally({
        question,
        answer: rawAnswer,
        fallbackReason:
          "Network error reaching Gemini API. Evaluated offline using Local Rubric Check — Not AI.",
      });

      setRetryableLocalTurn(true);
      setSubmissionError({
        message:
          "Could not reach the Gemini evaluation API. Switched to offline Local Rubric Check — Not AI.",
        isQuota: false,
        retryable: true,
      });
      saveTurnEvaluation(localEval);
    } finally {
      abortControllerRef.current = null;
      setIsSubmitting(false);
    }
  };

  const handleAdvanceOrFinish = () => {
    if (!activeSession) {
      return;
    }

    const nextIndex = activeSession.currentIndex + 1;
    setAnswerDraft("");
    setSubmissionError(null);
    setRetryableLocalTurn(false);

    if (nextIndex < activeSession.questionIds.length) {
      persistState({
        ...storageState,
        activeSession: {
          ...activeSession,
          currentIndex: nextIndex,
        },
        updatedAt: new Date().toISOString(),
      });
      return;
    }

    const completedSession: MockInterviewSession = {
      ...activeSession,
      status: "completed",
      currentIndex: activeSession.questionIds.length,
      completedAt: new Date().toISOString(),
    };

    const nextHistory = [completedSession, ...storageState.history].slice(
      0,
      15
    );
    persistState({
      activeSession: null,
      history: nextHistory,
      updatedAt: new Date().toISOString(),
    });
    setReviewSessionId(completedSession.id);
  };

  const handleExitActiveSession = () => {
    abortControllerRef.current?.abort();
    setConfirmExitSession(false);
    setAnswerDraft("");
    setSubmissionError(null);
    setRetryableLocalTurn(false);

    persistState({
      ...storageState,
      activeSession: null,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleClearHistory = () => {
    const cleared = clearMockInterviewState();
    setStorageState(createDefaultMockInterviewState());
    setStorageAvailable(cleared);
    setReviewSessionId(null);
    setConfirmClearHistory(false);
  };

  // VIEW 1: Past / Completed Session Summary & Review
  if (reviewSession) {
    const avgScore = computeAverageScore(reviewSession.turns);
    const geminiTurns = reviewSession.turns.filter(
      (t) => t.evaluation.source === "gemini"
    ).length;
    const localTurns = reviewSession.turns.length - geminiTurns;

    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={() => setReviewSessionId(null)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                Back to Setup &amp; History
              </button>
              <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                Mock Interview Summary
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {reviewSession.roleTitle} · Completed{" "}
                {reviewSession.completedAt
                  ? formatDateTime(reviewSession.completedAt)
                  : formatDateTime(reviewSession.startedAt)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedRoleId(reviewSession.roleId);
                setReviewSessionId(null);
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:brightness-105 sm:text-sm"
            >
              Start Another Session
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
              <p className="text-xs font-medium text-blue-800">
                Average Score
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {avgScore.toFixed(1)} / 5.0
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="text-xs font-medium text-slate-600">
                Questions Answered
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {reviewSession.turns.length} / {reviewSession.questionCount}
              </p>
            </div>
            <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-3.5">
              <p className="text-xs font-medium text-purple-800">
                Evaluation Sources
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {geminiTurns} AI · {localTurns} Local Rubric
              </p>
            </div>
          </div>
        </section>

        {/* Per-Question Answer & Feedback Review */}
        <div className="space-y-5">
          {reviewSession.turns.map((turn, idx) => {
            const qMeta = getQuestionById(turn.questionId);
            return (
              <article
                key={`${turn.questionId}-${idx}`}
                className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Question {idx + 1}
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                      {turn.category}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {turn.difficulty}
                    </span>
                  </div>
                </div>

                <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                  {turn.questionText}
                </h2>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your Submitted Answer
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-800 sm:text-sm">
                    {turn.answerText}
                  </p>
                </div>

                <MockInterviewEvaluationCard
                  evaluation={turn.evaluation}
                  idealOutline={qMeta?.idealOutline}
                />
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // VIEW 2: Active One-Question-at-a-Time Session
  if (activeSession) {
    const currentIndex = activeSession.currentIndex;
    const currentQuestionId = activeSession.questionIds[currentIndex];
    const currentQuestion = currentQuestionId
      ? getQuestionById(currentQuestionId)
      : undefined;
    const currentTurn = activeSession.turns[currentIndex];
    const progressPercent = Math.round(
      ((currentIndex + (currentTurn ? 1 : 0)) / activeSession.questionCount) *
        100
    );

    if (!currentQuestion) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">
            Could not load this mock interview question.
          </p>
          <button
            type="button"
            onClick={handleExitActiveSession}
            className="mt-3 cursor-pointer rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Return to Setup
          </button>
        </div>
      );
    }

    const isLastQuestion = currentIndex + 1 >= activeSession.questionIds.length;

    return (
      <div className="space-y-6">
        {/* Session Header & Progress */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {activeSession.roleTitle}
              </p>
              <h1 className="mt-1 text-lg font-bold text-slate-900 sm:text-xl">
                Question {currentIndex + 1} of {activeSession.questionCount}
              </h1>
            </div>

            {!confirmExitSession ? (
              <button
                type="button"
                onClick={() =>
                  activeSession.turns.length === 0
                    ? handleExitActiveSession()
                    : setConfirmExitSession(true)
                }
                disabled={isSubmitting}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Exit Session
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Discard in-progress session?
                </span>
                <button
                  type="button"
                  onClick={handleExitActiveSession}
                  className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Confirm Exit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmExitSession(false)}
                  className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Keep Practicing
                </button>
              </div>
            )}
          </div>

          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Mock interview progress ${progressPercent} percent`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </section>

        {!storageAvailable && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
          >
            Browser storage (`localStorage`) is restricted. This session runs
            normally now, though progress will not persist after reloading.
          </div>
        )}

        {/* Active Question Card */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {currentQuestion.category}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              {currentQuestion.difficulty}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
            {currentQuestion.question}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
            <strong>Why interviewers ask this:</strong> {currentQuestion.whyAsked}
          </p>

          {/* Answer Input OR Submitted Evaluation */}
          {!currentTurn ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSubmitAnswer();
              }}
              className="mt-5 space-y-4 border-t border-slate-100 pt-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="mock-answer-input"
                    className="text-xs font-semibold text-slate-700 sm:text-sm"
                  >
                    Your Answer
                  </label>
                  <span className="text-[11px] text-slate-400">
                    {answerDraft.length} / {MAX_ANSWER_CHARS}
                  </span>
                </div>
                <textarea
                  id="mock-answer-input"
                  rows={6}
                  maxLength={MAX_ANSWER_CHARS}
                  value={answerDraft}
                  onChange={(e) => setAnswerDraft(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Write your answer clearly as if speaking to an interviewer (include reasoning, edge cases, or a short example)..."
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:opacity-60"
                />
              </div>

              <p className="flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
                <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>
                  Only your answer text and question ID are sent to Gemini Free
                  Tier for grading (never your name, email, phone, or resume).
                  Do not paste personal contact info or passwords.
                </span>
              </p>

              {submissionError && !isSubmitting && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900 sm:text-sm"
                >
                  {submissionError.message}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Uses 1 Gemini request per submitted answer (falls back
                  offline if unavailable).
                </span>

                <button
                  type="submit"
                  disabled={isSubmitting || answerDraft.trim().length === 0}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <SparklesIcon className="h-4 w-4" />
                  {isSubmitting
                    ? "Evaluating Answer..."
                    : "Submit for AI Feedback"}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-5 space-y-5 border-t border-slate-100 pt-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Your Submitted Answer
                </p>
                <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-800 sm:text-sm">
                  {currentTurn.answerText}
                </p>
              </div>

              {submissionError && (
                <div
                  role="alert"
                  className={`rounded-xl border px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                    submissionError.isQuota
                      ? "border-amber-200 bg-amber-50 text-amber-950"
                      : "border-slate-200 bg-slate-50 text-slate-800"
                  }`}
                >
                  <strong className="font-semibold">
                    {submissionError.isQuota
                      ? "Gemini Free-Tier Quota Reached:"
                      : "Gemini Unavailable:"}
                  </strong>{" "}
                  {submissionError.message}
                </div>
              )}

              <MockInterviewEvaluationCard
                key={`${currentQuestion.id}-${currentTurn.submittedAt}-${currentTurn.evaluation.source}`}
                evaluation={currentTurn.evaluation}
                idealOutline={currentQuestion.idealOutline}
                allowFollowUpReflection={true}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                {currentTurn.evaluation.source === "local-rubric" &&
                retryableLocalTurn ? (
                  <button
                    type="button"
                    disabled={isSubmitting || cooldownSeconds > 0}
                    onClick={() =>
                      void handleSubmitAnswer(currentTurn.answerText, true)
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ResetIcon className="h-3.5 w-3.5" />
                    {isSubmitting
                      ? "Retrying Gemini..."
                      : cooldownSeconds > 0
                        ? `Retry with Gemini in ${cooldownSeconds}s`
                        : "Retry with Gemini"}
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircleIcon className="h-4 w-4" />
                    Progress saved locally
                  </span>
                )}

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleAdvanceOrFinish}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-50 sm:text-sm"
                >
                  {isLastQuestion ? "Finish & View Summary" : "Next Question"}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  // VIEW 3: Session Setup + Past Interview History
  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-100 bg-purple-50 text-purple-600">
              <MockInterviewIcon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Mock Interviews
              </h1>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                Practice role-specific technical and HR interviews one question
                at a time. Receive structured feedback on correctness, clarity,
                and completeness using Gemini Free Tier—with an honest offline
                Local Rubric Check fallback if quota is unavailable.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
            <SparklesIcon className="h-3.5 w-3.5" />
            ₹0 Free Tier + Offline Fallback
          </span>
        </div>

        <p className="mt-4 flex items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>
            <strong className="font-semibold text-slate-800">
              Privacy &amp; Free Tier Notice:
            </strong>{" "}
            Google may review and use Gemini Free Tier prompts and replies to
            improve products. JobReady never sends your name, email, phone, or
            raw resume here—avoid typing sensitive personal info in answers.
            Sessions save locally in this browser only.
          </span>
        </p>
      </section>

      {!storageAvailable && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900 sm:text-sm"
        >
          Browser storage (`localStorage`) appears restricted in this window.
          You can still complete mock interviews, though history may not persist
          after reloading.
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Session Setup Form */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">
            Start a Role-Based Mock Interview
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Choose your target career role, session length, and difficulty mix.
          </p>

          <div className="mt-5 space-y-5">
            {/* Role Selector */}
            <div>
              <label
                htmlFor="mock-role-select"
                className="block text-xs font-semibold text-slate-700"
              >
                1. Target Career Role
              </label>
              <select
                id="mock-role-select"
                value={selectedRoleId}
                onChange={(e) =>
                  setSelectedRoleId(e.target.value as MockInterviewRoleId)
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                {MOCK_INTERVIEW_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.title}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-slate-500">
                {getRoleMeta(selectedRoleId).focusSummary}
              </p>
            </div>

            {/* Session Length */}
            <div>
              <p className="text-xs font-semibold text-slate-700">
                2. Session Length
              </p>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {([3, 5] as const).map((count) => {
                  const active = selectedCount === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCount(count)}
                      className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                        active
                          ? "border-blue-600 bg-blue-50/70 text-blue-950"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <p className="text-sm font-bold">{count} Questions</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {count === 3
                          ? "2 role technical + 1 HR (light on free quota)"
                          : "Full practice mix including HR"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Difficulty Mix */}
            <div>
              <p className="text-xs font-semibold text-slate-700">
                3. Difficulty Focus
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["Mixed", "Beginner", "Intermediate"] as const).map(
                  (diff) => {
                    const active = selectedDifficulty === diff;
                    return (
                      <button
                        key={diff}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {diff}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleStartSession}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all hover:brightness-105 sm:w-auto"
              >
                Start Mock Interview
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Past Interview History */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Past Interview History ({storageState.history.length})
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Review past answers, AI evaluations, and local rubric checks.
              </p>
            </div>

            {storageState.history.length > 0 &&
              (!confirmClearHistory ? (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  Clear
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearHistory(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>

          {storageState.history.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <InfoIcon className="mx-auto h-7 w-7 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No completed mock interviews yet
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Start your first 3- or 5-question session on the left to save
                scores, feedback, and improvement notes here.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {storageState.history.map((session) => {
                const avg = computeAverageScore(session.turns);
                const aiCount = session.turns.filter(
                  (t) => t.evaluation.source === "gemini"
                ).length;
                const localCount = session.turns.length - aiCount;

                return (
                  <li
                    key={session.id}
                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {session.roleTitle}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {session.completedAt
                            ? formatDateTime(session.completedAt)
                            : formatDateTime(session.startedAt)}{" "}
                          · {session.turns.length} questions
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow-2xs">
                        {avg.toFixed(1)}/5
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                      <span className="text-[11px] text-slate-500">
                        {aiCount} AI · {localCount} Local Rubric
                      </span>
                      <button
                        type="button"
                        onClick={() => setReviewSessionId(session.id)}
                        className="cursor-pointer rounded-lg border border-blue-200 bg-white px-3 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-50"
                      >
                        Review Session
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
