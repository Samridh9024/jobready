"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  PRACTICE_INTERVIEW_QUESTIONS,
  SAMPLE_CAREER_PATHS,
} from "@/data/career-data";
import { analyzeResumeText } from "@/lib/resume-analyzer";
import {
  clearCopilotHistory,
  loadCopilotHistory,
  saveCopilotHistory,
  type CopilotMessage,
} from "@/lib/copilot-storage";
import {
  CheckIcon,
  CompressIcon,
  CopyIcon,
  ExpandIcon,
  ResetIcon,
  SendIcon,
  ShieldIcon,
  SparklesIcon,
  TrashIcon,
} from "@/components/Icons";
import { CopilotMessageContent } from "@/components/workspace/CopilotMessageContent";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";

const MAX_MESSAGE_CHARS = 2_000;
const MAX_API_MESSAGES = 12;
const MAX_API_TOTAL_CHARS = 7_500;

interface SuggestedPrompt {
  category: string;
  title: string;
  prompt: string;
}

const SUGGESTED_PROMPTS: readonly SuggestedPrompt[] = [
  {
    category: "Career Guidance",
    title: "Compare starter tech roles",
    prompt:
      "Compare Junior Full-Stack Developer vs Backend Developer for a B.Tech / BSc CS student, and suggest which is better to target first.",
  },
  {
    category: "Resume Improvement",
    title: "Strengthen project bullets",
    prompt:
      "Give me 3 strong, action-oriented resume bullet examples for a student web project without exaggerating metrics.",
  },
  {
    category: "Skill Gaps",
    title: "Plan a 4-week study roadmap",
    prompt:
      "Build a realistic 4-week study plan (6 hours/week) to close beginner gaps in TypeScript, REST APIs, and SQL.",
  },
  {
    category: "Projects",
    title: "Get portfolio project ideas",
    prompt:
      "Suggest 2 portfolio-ready beginner-to-intermediate software project ideas with key features I can explain in placement interviews.",
  },
  {
    category: "Interview Prep",
    title: "Practice a mock question",
    prompt:
      "Ask me one entry-level technical interview question and explain what a clear, structured answer should cover.",
  },
];

interface CopilotErrorState {
  code: string;
  message: string;
  isQuota: boolean;
  retryable: boolean;
}

interface CopilotApiSuccess {
  reply: string;
  modelUsed?: string;
  fallbackUsed?: boolean;
}

interface CopilotApiFailure {
  error?: {
    code?: string;
    message?: string;
    retryable?: boolean;
    retryAfterSeconds?: number;
  };
}

function createMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildRequestMessages(
  history: CopilotMessage[],
  latestUserText: string
): { role: "user" | "assistant"; content: string }[] {
  const result: { role: "user" | "assistant"; content: string }[] = [
    { role: "user", content: latestUserText },
  ];
  let totalChars = latestUserText.length;

  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (result.length >= MAX_API_MESSAGES) {
      break;
    }
    const item = history[i];
    const trimmed = item.content.slice(0, MAX_MESSAGE_CHARS).trim();
    if (!trimmed) {
      continue;
    }
    if (totalChars + trimmed.length > MAX_API_TOTAL_CHARS) {
      break;
    }
    result.unshift({ role: item.role, content: trimmed });
    totalChars += trimmed.length;
  }

  return result;
}

export function CopilotClient() {
  const { state } = useWorkspace();

  const [initialStore] = useState(() => loadCopilotHistory());
  const [messages, setMessages] = useState<CopilotMessage[]>(
    initialStore.messages
  );
  const [storageAvailable, setStorageAvailable] = useState<boolean>(
    initialStore.storageAvailable
  );

  // Privacy-first default: workspace context sharing starts OFF.
  const [includeContext, setIncludeContext] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<CopilotErrorState | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isLoading, pendingPrompt, errorState]);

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
    if (!isFullScreen) {
      return;
    }
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullScreen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullScreen]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const buildSanitizedContext = useCallback(() => {
    if (!includeContext) {
      return undefined;
    }

    const activeCareerId =
      state.profile.targetCareerId ||
      state.skillGap.targetCareerId ||
      state.resume.targetRoleId ||
      SAMPLE_CAREER_PATHS[0].id;

    const activeCareer =
      SAMPLE_CAREER_PATHS.find((career) => career.id === activeCareerId) ??
      SAMPLE_CAREER_PATHS[0];

    const readySkills = new Set([
      ...state.skillGap.knownSkills,
      ...state.skillGap.completedSkills,
    ]);
    const missingSkills = activeCareer.coreSkills
      .map((skill) => skill.name)
      .filter((name) => !readySkills.has(name));

    let missingResumeSections: string[] = [];
    let missingResumeKeywords: string[] = [];
    if (state.resume.resumeText.trim().length >= 30) {
      const analysis = analyzeResumeText(
        state.resume.resumeText,
        state.resume.targetRoleId || activeCareer.id
      );
      missingResumeSections = analysis.missingSections;
      missingResumeKeywords = analysis.missingRoleKeywords;
    }

    return {
      degreeTrack: state.profile.degreeTrack || undefined,
      academicStage: state.profile.academicStage || undefined,
      targetCareerTitle: activeCareer.title,
      weeklyHours: state.profile.weeklyHours,
      knownSkills: state.skillGap.knownSkills,
      completedSkills: state.skillGap.completedSkills,
      missingSkills,
      resumeScore: state.resume.lastScore,
      missingResumeSections,
      missingResumeKeywords,
      interviewPracticedCount: state.interviews.practicedIds.length,
      interviewTotalCount: PRACTICE_INTERVIEW_QUESTIONS.length,
    };
  }, [includeContext, state]);

  const submitPrompt = useCallback(
    async (rawText: string, clearComposer: boolean) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading || cooldownSeconds > 0) {
        return;
      }

      if (trimmed.length > MAX_MESSAGE_CHARS) {
        setErrorState({
          code: "INVALID_REQUEST",
          message: `Please keep each message under ${MAX_MESSAGE_CHARS} characters.`,
          isQuota: false,
          retryable: false,
        });
        return;
      }

      if (clearComposer) {
        setDraft("");
      }

      setConfirmClear(false);
      setErrorState(null);
      setPendingPrompt(trimmed);
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch("/api/copilot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: buildRequestMessages(messages, trimmed),
            context: buildSanitizedContext(),
          }),
        });

        const payload = (await response
          .json()
          .catch(() => null)) as (CopilotApiSuccess & CopilotApiFailure) | null;

        if (!response.ok || !payload || typeof payload.reply !== "string") {
          const code = payload?.error?.code ?? `HTTP_${response.status}`;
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

          setErrorState({
            code,
            message:
              payload?.error?.message ??
              (isQuota
                ? "Gemini's free-tier quota is temporarily exhausted. Please wait before trying again."
                : "Unable to get a response from AI Copilot right now. No fake reply was generated."),
            isQuota,
            retryable: payload?.error?.retryable ?? response.status >= 500,
          });
          return;
        }

        const now = new Date().toISOString();
        const userEntry: CopilotMessage = {
          id: createMessageId(),
          role: "user",
          content: trimmed,
          createdAt: now,
        };
        const assistantEntry: CopilotMessage = {
          id: createMessageId(),
          role: "assistant",
          content: payload.reply,
          createdAt: now,
          modelUsed: payload.modelUsed,
          fallbackUsed: payload.fallbackUsed,
        };

        const nextMessages = [...messages, userEntry, assistantEntry];
        setMessages(nextMessages);
        setStorageAvailable(saveCopilotHistory(nextMessages));
        setPendingPrompt(null);
        setErrorState(null);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          setDraft((prev) => prev || trimmed);
          setPendingPrompt(null);
          return;
        }

        setErrorState({
          code: "NETWORK_ERROR",
          message:
            "Could not reach the JobReady Copilot API. Check your connection and retry.",
          isQuota: false,
          retryable: true,
        });
      } finally {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    },
    [buildSanitizedContext, cooldownSeconds, isLoading, messages]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(draft, true);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleClearConversation = () => {
    abortControllerRef.current?.abort();
    setMessages([]);
    setPendingPrompt(null);
    setErrorState(null);
    setConfirmClear(false);
    setStorageAvailable(clearCopilotHistory());
  };

  const handleEditPending = () => {
    if (pendingPrompt) {
      setDraft(pendingPrompt);
    }
    setPendingPrompt(null);
    setErrorState(null);
    textareaRef.current?.focus();
  };

  const canSend =
    draft.trim().length > 0 && !isLoading && cooldownSeconds === 0;
  const hasConversation =
    messages.length > 0 || pendingPrompt !== null || errorState !== null;

  return (
    <section
      aria-label="JobReady AI Copilot"
      className={
        isFullScreen
          ? "fixed inset-0 z-50 flex flex-col bg-slate-50 p-3 sm:p-5"
          : "flex h-[calc(100dvh-8.5rem)] min-h-[540px] flex-col lg:h-[calc(100dvh-9rem)]"
      }
    >
      <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        {/* Top Copilot Header */}
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-xs">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  AI Copilot
                </h1>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
                  Gemini Free Tier
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Career guidance, resume feedback, skill plans &amp; interview prep
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Optional Workspace Context Toggle (OFF by default) */}
            <button
              type="button"
              role="switch"
              aria-checked={includeContext}
              onClick={() => setIncludeContext((prev) => !prev)}
              title="Off by default. When enabled, shares your non-identifying target role, skills, resume score, and interview progress."
              className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                includeContext
                  ? "border-blue-200 bg-blue-50 text-blue-800"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span
                aria-hidden="true"
                className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                  includeContext ? "bg-blue-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full bg-white transition-transform ${
                    includeContext ? "translate-x-3" : "translate-x-0"
                  }`}
                />
              </span>
              <span>Workspace Context: {includeContext ? "On" : "Off"}</span>
            </button>

            {/* Full-screen distraction-free toggle */}
            <button
              type="button"
              onClick={() => setIsFullScreen((prev) => !prev)}
              aria-label={
                isFullScreen
                  ? "Exit distraction-free full screen"
                  : "Enter distraction-free full screen"
              }
              title={isFullScreen ? "Exit Full Screen (Esc)" : "Full Screen"}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {isFullScreen ? (
                <>
                  <CompressIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Exit Full Screen</span>
                </>
              ) : (
                <>
                  <ExpandIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Full Screen</span>
                </>
              )}
            </button>

            {/* Clear Conversation Control */}
            {hasConversation &&
              (!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  disabled={isLoading}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearConversation}
                    className="cursor-pointer rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="cursor-pointer rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              ))}
          </div>
        </header>

        {/* Free-Tier Privacy Notice */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/90 px-4 py-2 text-[11px] leading-relaxed text-slate-600 sm:px-6">
          <p className="flex items-start gap-2 sm:items-center">
            <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 sm:mt-0" />
            <span>
              <strong className="font-semibold text-slate-800">
                Free Tier Privacy:
              </strong>{" "}
              Google may review and use Gemini Free Tier prompts and replies to
              improve products. Avoid pasting phone numbers, addresses, IDs, or
              passwords. History stays in this browser only.
            </span>
          </p>
          {includeContext && (
            <span className="rounded-md bg-blue-100/80 px-2 py-0.5 text-[10px] font-semibold text-blue-800">
              Sharing non-PII role, skills &amp; scores
            </span>
          )}
        </div>

        {!storageAvailable && (
          <div
            role="alert"
            className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-6"
          >
            Browser storage (`localStorage`) is unavailable in this window. Your
            chat works for this session, though history will not persist after
            reloading.
          </div>
        )}

        {/* Scrollable Conversation Thread */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {messages.length === 0 && !pendingPrompt && !errorState ? (
            <div className="mx-auto flex max-w-3xl flex-col items-center py-4 sm:py-8">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-600">
                <SparklesIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-center text-lg font-bold text-slate-900 sm:text-xl">
                Ask JobReady AI Copilot anything about your career prep
              </h2>
              <p className="mt-1.5 max-w-xl text-center text-xs leading-relaxed text-slate-600 sm:text-sm">
                Start with a prompt below or ask your own question. You can
                optionally turn on{" "}
                <strong className="font-semibold text-slate-800">
                  Workspace Context
                </strong>{" "}
                above to tailor advice to your saved career track and skills.
              </p>

              <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                {SUGGESTED_PROMPTS.map((item, idx) => (
                  <button
                    key={item.category}
                    type="button"
                    disabled={isLoading || cooldownSeconds > 0}
                    onClick={() => void submitPrompt(item.prompt, false)}
                    className={`group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60 ${
                      idx === SUGGESTED_PROMPTS.length - 1 ? "sm:col-span-2" : ""
                    }`}
                  >
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 group-hover:bg-blue-100 group-hover:text-blue-800">
                      {item.category}
                    </span>
                    <p className="mt-2 text-sm font-bold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.prompt}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-5">
              {messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-sm leading-relaxed text-white shadow-xs sm:max-w-[78%]">
                      <p className="whitespace-pre-wrap break-words">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3">
                    <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white sm:inline-flex">
                      <SparklesIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-slate-200/90 bg-slate-50/70 p-4 shadow-xs">
                      <CopilotMessageContent content={msg.content} />
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5">
                        <span className="text-[11px] text-slate-400">
                          {msg.modelUsed
                            ? msg.fallbackUsed
                              ? `Fallback: ${msg.modelUsed}`
                              : msg.modelUsed
                            : "Gemini Free Tier"}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.content)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <CopyIcon className="h-3.5 w-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* Pending User Message (while loading or if failed) */}
              {pendingPrompt && (
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 px-4 py-3 text-sm leading-relaxed text-white shadow-xs sm:max-w-[78%]">
                    <p className="whitespace-pre-wrap break-words">
                      {pendingPrompt}
                    </p>
                  </div>
                </div>
              )}

              {/* Loading Indicator */}
              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-3"
                >
                  <span className="mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white sm:inline-flex">
                    <SparklesIcon className="h-4 w-4" />
                  </span>
                  <div className="flex flex-1 items-center justify-between gap-3 rounded-2xl rounded-tl-md border border-slate-200/90 bg-slate-50/70 px-4 py-3.5">
                    <div className="flex items-center gap-2.5 text-xs font-medium text-slate-600 sm:text-sm">
                      <span className="flex items-center gap-1" aria-hidden="true">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-purple-600" />
                      </span>
                      <span>Thinking with Gemini...</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => abortControllerRef.current?.abort()}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Stop
                    </button>
                  </div>
                </div>
              )}

              {/* Error / Quota-Limit Banner (Never fabricates AI replies) */}
              {errorState && !isLoading && (
                <div
                  role="alert"
                  className={`rounded-2xl border p-4 ${
                    errorState.isQuota
                      ? "border-amber-200 bg-amber-50/90 text-amber-950"
                      : "border-red-200 bg-red-50/90 text-red-950"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider">
                        {errorState.isQuota
                          ? "Free-Tier Quota / Rate Limit Reached"
                          : "AI Copilot Request Failed"}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                        {errorState.message}
                      </p>
                      {errorState.isQuota && (
                        <p className="mt-1.5 text-xs text-amber-800">
                          Your Resume Analyzer, Career Path Finder, Skill Gap
                          Analyzer, and Interview Prep tools continue to work
                          offline at ₹0 cost.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {errorState.retryable && pendingPrompt && (
                      <button
                        type="button"
                        disabled={cooldownSeconds > 0}
                        onClick={() => void submitPrompt(pendingPrompt, false)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <ResetIcon className="h-3.5 w-3.5" />
                        {cooldownSeconds > 0
                          ? `Retry in ${cooldownSeconds}s`
                          : "Retry Request"}
                      </button>
                    )}

                    {pendingPrompt && (
                      <button
                        type="button"
                        onClick={handleEditPending}
                        className="cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Edit Message
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div ref={threadEndRef} />
            </div>
          )}
        </div>

        {/* Sticky Message Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submitPrompt(draft, true);
          }}
          className="shrink-0 border-t border-slate-200/90 bg-white p-3 sm:p-4"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-end gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-2 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-600/15">
              <label htmlFor="copilot-input" className="sr-only">
                Ask JobReady AI Copilot
              </label>
              <textarea
                ref={textareaRef}
                id="copilot-input"
                rows={2}
                maxLength={MAX_MESSAGE_CHARS}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder="Ask a career, resume, skill-gap, project, or interview question..."
                className="max-h-36 min-h-[44px] flex-1 resize-y bg-transparent px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 text-xs font-semibold text-white shadow-xs transition-all hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
              >
                <SendIcon className="h-4 w-4" />
                <span>Send</span>
              </button>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
              <span>
                Press <kbd className="font-mono text-slate-500">Enter</kbd> to
                send, <kbd className="font-mono text-slate-500">Shift+Enter</kbd>{" "}
                for a new line
              </span>
              <span>
                {draft.length} / {MAX_MESSAGE_CHARS}
              </span>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
