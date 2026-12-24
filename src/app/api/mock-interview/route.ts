import { NextResponse } from "next/server";
import {
  ApiError,
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Schema,
} from "@google/genai";
import {
  getQuestionById,
  getRoleMeta,
  MOCK_INTERVIEW_ROLES,
} from "@/data/mock-interview-data";
import type {
  EvaluationDimension,
  MockInterviewEvaluation,
  MockInterviewQuestion,
  MockInterviewRoleId,
} from "@/types/mock-interview";

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const MAX_BODY_BYTES = 16_384;
const MAX_ANSWER_CHARS = 2_000;
const MAX_OUTPUT_TOKENS = 1_024;
const PRIMARY_TIMEOUT_MS = 20_000;
const FALLBACK_TIMEOUT_MS = 12_000;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
} as const;

const VALID_ROLE_IDS = new Set<string>(MOCK_INTERVIEW_ROLES.map((r) => r.id));
const VALID_DEGREE_TRACKS = new Set([
  "B.Tech",
  "BSc Computer Science",
  "Fresh Graduate",
]);
const VALID_ACADEMIC_STAGES = new Set([
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Graduated",
]);

type MockInterviewErrorCode =
  | "INVALID_CONTENT_TYPE"
  | "PAYLOAD_TOO_LARGE"
  | "INVALID_REQUEST"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  | "AI_NOT_CONFIGURED"
  | "AI_AUTH_ERROR"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_UNAVAILABLE"
  | "INVALID_AI_OUTPUT";

interface ParsedMockInterviewRequest {
  roleId: MockInterviewRoleId;
  question: MockInterviewQuestion;
  answer: string;
  degreeTrack?: string;
  academicStage?: string;
}

const rateLimitStore = new Map<string, number[]>();

const DIMENSION_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    score: {
      type: Type.INTEGER,
      description: "Score from 1 (Needs Work) to 5 (Strong).",
    },
    comment: {
      type: Type.STRING,
      description: "One concise, constructive sentence explaining this rating.",
    },
  },
  required: ["score", "comment"],
};

const EVALUATION_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    correctness: DIMENSION_SCHEMA,
    clarity: DIMENSION_SCHEMA,
    completeness: DIMENSION_SCHEMA,
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "1 to 3 specific strengths observed in the student's answer.",
    },
    missingConcepts: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "0 to 4 key concepts missed or worth expanding on.",
    },
    improvementTip: {
      type: Type.STRING,
      description: "One practical tip to improve the answer for real interviews.",
    },
    followUpQuestion: {
      type: Type.STRING,
      description:
        "One short, natural interviewer follow-up question tailored to what the student wrote.",
    },
  },
  required: [
    "correctness",
    "clarity",
    "completeness",
    "strengths",
    "missingConcepts",
    "improvementTip",
    "followUpQuestion",
  ],
};

function jsonError(
  status: number,
  code: MockInterviewErrorCode,
  message: string,
  options?: { retryable?: boolean; retryAfterSeconds?: number }
): NextResponse {
  const headers: Record<string, string> = { ...NO_STORE_HEADERS };
  if (options?.retryAfterSeconds !== undefined) {
    headers["Retry-After"] = String(options.retryAfterSeconds);
  }

  return NextResponse.json(
    {
      error: {
        code,
        message,
        retryable: options?.retryable ?? false,
        ...(options?.retryAfterSeconds !== undefined
          ? { retryAfterSeconds: options.retryAfterSeconds }
          : {}),
      },
    },
    { status, headers }
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Redacts obvious email addresses and phone numbers before sending text upstream.
 */
function scrubPii(text: string): string {
  return text
    .replace(
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      "[redacted-email]"
    )
    .replace(/(?:\+?\d[\d\s\-().]{8,}\d)/g, "[redacted-phone]");
}

function scoreToLabel(score: number): string {
  switch (score) {
    case 5:
      return "Strong";
    case 4:
      return "Good";
    case 3:
      return "Developing";
    case 2:
      return "Basic";
    default:
      return "Needs Work";
  }
}

function parseMockInterviewRequest(
  rawBody: unknown
):
  | { ok: true; data: ParsedMockInterviewRequest }
  | { ok: false; message: string } {
  if (!isRecord(rawBody)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  if (rawBody.turnType !== undefined && rawBody.turnType !== "main") {
    return {
      ok: false,
      message:
        "Follow-up answer grading is not enabled in this stage; only main interview questions are evaluated.",
    };
  }

  if (typeof rawBody.roleId !== "string" || !VALID_ROLE_IDS.has(rawBody.roleId)) {
    return { ok: false, message: "A valid target career roleId is required." };
  }
  const roleId = rawBody.roleId as MockInterviewRoleId;

  if (typeof rawBody.questionId !== "string") {
    return { ok: false, message: "A valid questionId is required." };
  }
  const question = getQuestionById(rawBody.questionId.trim());
  if (!question) {
    return { ok: false, message: "Unknown mock interview questionId." };
  }

  if (question.roleId !== "hr-behavioral" && question.roleId !== roleId) {
    return {
      ok: false,
      message: "Selected question does not belong to the requested role.",
    };
  }

  if (typeof rawBody.answer !== "string") {
    return { ok: false, message: "Answer must be a string." };
  }

  const cleanedAnswer = scrubPii(rawBody.answer).trim();
  if (cleanedAnswer.length === 0) {
    return { ok: false, message: "Please write an answer before submitting." };
  }
  if (cleanedAnswer.length > MAX_ANSWER_CHARS) {
    return {
      ok: false,
      message: `Answer must be at most ${MAX_ANSWER_CHARS} characters.`,
    };
  }

  const degreeTrack =
    typeof rawBody.degreeTrack === "string" &&
    VALID_DEGREE_TRACKS.has(rawBody.degreeTrack)
      ? rawBody.degreeTrack
      : undefined;

  const academicStage =
    typeof rawBody.academicStage === "string" &&
    VALID_ACADEMIC_STAGES.has(rawBody.academicStage)
      ? rawBody.academicStage
      : undefined;

  return {
    ok: true,
    data: {
      roleId,
      question,
      answer: cleanedAnswer,
      degreeTrack,
      academicStage,
    },
  };
}

function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first.slice(0, 64);
    }
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp.slice(0, 64);
  }
  return "local";
}

function checkRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (rateLimitStore.size > 100) {
    for (const [key, timestamps] of rateLimitStore.entries()) {
      const active = timestamps.filter((ts) => ts > windowStart);
      if (active.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, active);
      }
    }
  }

  const recent = (rateLimitStore.get(clientKey) ?? []).filter(
    (ts) => ts > windowStart
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterMs = Math.max(1_000, oldest + RATE_LIMIT_WINDOW_MS - now);
    rateLimitStore.set(clientKey, recent);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1_000),
    };
  }

  recent.push(now);
  rateLimitStore.set(clientKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function buildEvaluationPrompt(payload: ParsedMockInterviewRequest): {
  systemInstruction: string;
  userPrompt: string;
} {
  const roleMeta = getRoleMeta(payload.roleId);
  const learnerParts: string[] = [];
  if (payload.degreeTrack) {
    learnerParts.push(payload.degreeTrack);
  }
  if (payload.academicStage) {
    learnerParts.push(payload.academicStage);
  }

  const systemInstruction = [
    "You are an encouraging, fair technical and HR interviewer evaluating an entry-level candidate for JobReady.",
    `Target Role: ${roleMeta.title} (${roleMeta.focusSummary})`,
    ...(learnerParts.length > 0
      ? [`Candidate Background: ${learnerParts.join(" · ")}`]
      : []),
    "Evaluate the candidate's answer strictly against the interview question and expected concepts.",
    "Scoring scale (integer 1-5): 1 = Needs Work, 2 = Basic, 3 = Developing, 4 = Good, 5 = Strong.",
    "Be honest if the answer is incomplete, off-topic, or too brief. Never invent fake credentials or praise empty answers.",
    "Return JSON matching the provided schema.",
  ].join("\n");

  const userPrompt = [
    `Category: ${payload.question.category} (${payload.question.difficulty})`,
    `Interview Question: ${payload.question.question}`,
    `Expected Key Concepts:\n- ${payload.question.expectedConcepts.join("\n- ")}`,
    `Candidate Answer:\n${payload.answer}`,
  ].join("\n\n");

  return { systemInstruction, userPrompt };
}

function parseDimension(raw: unknown): EvaluationDimension | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (typeof raw.score !== "number" || !Number.isFinite(raw.score)) {
    return null;
  }
  if (typeof raw.comment !== "string" || raw.comment.trim().length === 0) {
    return null;
  }
  const score = Math.max(1, Math.min(5, Math.round(raw.score)));
  return {
    score,
    label: scoreToLabel(score),
    comment: raw.comment.trim().slice(0, 400),
  };
}

function sanitizeStringList(
  raw: unknown,
  maxItems: number,
  maxLen: number
): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: string[] = [];
  for (const item of raw) {
    if (typeof item === "string" && item.trim().length > 0) {
      items.push(item.trim().slice(0, maxLen));
      if (items.length >= maxItems) {
        break;
      }
    }
  }
  return items;
}

function parseAiEvaluationJson(
  rawText: string,
  modelUsed: typeof PRIMARY_MODEL | typeof FALLBACK_MODEL,
  fallbackUsed: boolean
): MockInterviewEvaluation | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return null;
  }

  if (!isRecord(parsed)) {
    return null;
  }

  const correctness = parseDimension(parsed.correctness);
  const clarity = parseDimension(parsed.clarity);
  const completeness = parseDimension(parsed.completeness);
  const improvementTip =
    typeof parsed.improvementTip === "string"
      ? parsed.improvementTip.trim().slice(0, 500)
      : "";

  if (!correctness || !clarity || !completeness || !improvementTip) {
    return null;
  }

  const strengths = sanitizeStringList(parsed.strengths, 4, 220);
  const missingConcepts = sanitizeStringList(parsed.missingConcepts, 5, 220);
  const followUpQuestion =
    typeof parsed.followUpQuestion === "string" &&
    parsed.followUpQuestion.trim().length > 0
      ? parsed.followUpQuestion.trim().slice(0, 300)
      : null;

  const overallScore = Number(
    ((correctness.score + clarity.score + completeness.score) / 3).toFixed(1)
  );

  return {
    source: "gemini",
    sourceLabel: "AI Evaluation (Gemini Free Tier)",
    modelUsed,
    fallbackUsed,
    correctness,
    clarity,
    completeness,
    overallScore,
    strengths:
      strengths.length > 0
        ? strengths
        : ["Provided a direct response to the interview prompt."],
    missingConcepts,
    improvementTip,
    followUpQuestion,
  };
}

function isAbortError(error: unknown): boolean {
  if (error instanceof Error && error.name === "AbortError") {
    return true;
  }
  return isRecord(error) && error.name === "AbortError";
}

function extractApiStatus(error: unknown): number | null {
  if (error instanceof ApiError && Number.isFinite(error.status)) {
    return error.status;
  }
  if (isRecord(error) && typeof error.status === "number") {
    return error.status;
  }
  return null;
}

function isTemporaryAvailabilityError(error: unknown): boolean {
  const status = extractApiStatus(error);
  if (status !== null) {
    return status === 500 || status === 502 || status === 503 || status === 504;
  }
  if (error instanceof Error) {
    const msg = error.message.toUpperCase();
    return (
      msg.includes("UNAVAILABLE") ||
      msg.includes("SERVICE UNAVAILABLE") ||
      msg.includes("OVERLOADED")
    );
  }
  return false;
}

function shouldFallbackFromPrimary(
  error: unknown,
  requestSignal: AbortSignal
): boolean {
  if (requestSignal.aborted) {
    return false;
  }

  const status = extractApiStatus(error);
  if (
    status === 429 ||
    status === 401 ||
    status === 403 ||
    status === 400 ||
    status === 404
  ) {
    return false;
  }

  return isAbortError(error) || isTemporaryAvailabilityError(error);
}

async function evaluateWithModel(params: {
  ai: GoogleGenAI;
  model: typeof PRIMARY_MODEL | typeof FALLBACK_MODEL;
  systemInstruction: string;
  userPrompt: string;
  timeoutMs: number;
  requestSignal: AbortSignal;
}) {
  const controller = new AbortController();
  const onClientAbort = () => controller.abort();

  if (params.requestSignal.aborted) {
    controller.abort();
  } else {
    params.requestSignal.addEventListener("abort", onClientAbort, {
      once: true,
    });
  }

  const timeoutId = setTimeout(() => controller.abort(), params.timeoutMs);

  try {
    return await params.ai.models.generateContent({
      model: params.model,
      contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
      config: {
        systemInstruction: params.systemInstruction,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.4,
        responseMimeType: "application/json",
        responseSchema: EVALUATION_RESPONSE_SCHEMA,
        abortSignal: controller.signal,
        httpOptions: {
          timeout: params.timeoutMs,
          retryOptions: { attempts: 1 },
        },
        ...(params.model === PRIMARY_MODEL
          ? {
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
            }
          : {}),
      },
    });
  } finally {
    clearTimeout(timeoutId);
    params.requestSignal.removeEventListener("abort", onClientAbort);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonError(
      415,
      "INVALID_CONTENT_TYPE",
      "Content-Type must be application/json."
    );
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > MAX_BODY_BYTES) {
      return jsonError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Request payload is too large."
      );
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "Unable to read the request body."
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return jsonError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Request payload is too large."
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return jsonError(400, "INVALID_REQUEST", "Request body is not valid JSON.");
  }

  const validated = parseMockInterviewRequest(parsedJson);
  if (!validated.ok) {
    return jsonError(400, "INVALID_REQUEST", validated.message);
  }

  const clientKey = getClientIdentifier(request);
  const rateCheck = checkRateLimit(clientKey);
  if (!rateCheck.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      "Requests are arriving too quickly for the free AI tier. Please wait before retrying or use the offline Local Rubric Check.",
      {
        retryable: true,
        retryAfterSeconds: rateCheck.retryAfterSeconds,
      }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return jsonError(
      503,
      "AI_NOT_CONFIGURED",
      "Gemini AI evaluation is not configured on the server. You can still use the offline Local Rubric Check."
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: PRIMARY_TIMEOUT_MS,
      retryOptions: { attempts: 1 },
    },
  });

  const { systemInstruction, userPrompt } = buildEvaluationPrompt(
    validated.data
  );

  let modelUsed: typeof PRIMARY_MODEL | typeof FALLBACK_MODEL = PRIMARY_MODEL;
  let fallbackUsed = false;
  let response;

  try {
    response = await evaluateWithModel({
      ai,
      model: PRIMARY_MODEL,
      systemInstruction,
      userPrompt,
      timeoutMs: PRIMARY_TIMEOUT_MS,
      requestSignal: request.signal,
    });
  } catch (primaryError) {
    if (shouldFallbackFromPrimary(primaryError, request.signal)) {
      try {
        modelUsed = FALLBACK_MODEL;
        fallbackUsed = true;
        response = await evaluateWithModel({
          ai,
          model: FALLBACK_MODEL,
          systemInstruction,
          userPrompt,
          timeoutMs: FALLBACK_TIMEOUT_MS,
          requestSignal: request.signal,
        });
      } catch (fallbackError) {
        return handleUpstreamError(fallbackError);
      }
    } else {
      return handleUpstreamError(primaryError);
    }
  }

  if (response.promptFeedback?.blockReason) {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "Your answer could not be evaluated due to safety guidelines. Please revise and try again."
    );
  }

  const rawReply = response.text?.trim() ?? "";
  if (!rawReply) {
    return jsonError(
      502,
      "INVALID_AI_OUTPUT",
      "Gemini returned an empty evaluation. Please retry or use the offline Local Rubric Check.",
      { retryable: true }
    );
  }

  const evaluation = parseAiEvaluationJson(rawReply, modelUsed, fallbackUsed);
  if (!evaluation) {
    return jsonError(
      502,
      "INVALID_AI_OUTPUT",
      "Gemini returned an unexpected evaluation format. Please retry or use the offline Local Rubric Check.",
      { retryable: true }
    );
  }

  return NextResponse.json(
    { evaluation },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

function handleUpstreamError(error: unknown): NextResponse {
  if (isAbortError(error)) {
    console.error("[mock-interview-api] upstream timeout");
    return jsonError(
      504,
      "UPSTREAM_TIMEOUT",
      "Gemini evaluation timed out. You can retry or switch to the offline Local Rubric Check.",
      { retryable: true }
    );
  }

  const status = extractApiStatus(error);
  console.error("[mock-interview-api] upstream error", {
    status: status ?? "unknown",
  });

  if (status === 429) {
    return jsonError(
      429,
      "QUOTA_EXCEEDED",
      "Gemini free-tier quota is temporarily exhausted. Please wait before retrying or use the offline Local Rubric Check.",
      { retryable: true, retryAfterSeconds: 60 }
    );
  }

  if (status === 401 || status === 403) {
    return jsonError(
      503,
      "AI_AUTH_ERROR",
      "AI evaluation is unavailable due to a server credential issue. Use the offline Local Rubric Check instead.",
      { retryable: false }
    );
  }

  if (status === 400) {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "The evaluation request could not be processed. Please shorten or revise your answer.",
      { retryable: false }
    );
  }

  return jsonError(
    503,
    "UPSTREAM_UNAVAILABLE",
    "Gemini AI is temporarily unavailable. You can retry shortly or use the offline Local Rubric Check.",
    { retryable: true }
  );
}
