import { NextResponse } from "next/server";
import {
  ApiError,
  GoogleGenAI,
  ThinkingLevel,
  type Content,
} from "@google/genai";

const PRIMARY_MODEL = "gemini-4-hydrogen";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const MAX_BODY_BYTES = 32_768;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_CHARS = 2_000;
const MAX_TOTAL_CHARS = 8_000;
const MAX_OUTPUT_TOKENS = 1_536;
const PRIMARY_TIMEOUT_MS = 20_000;
const FALLBACK_TIMEOUT_MS = 12_000;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
} as const;

type ChatRole = "user" | "assistant";

interface IncomingMessage {
  role: ChatRole;
  content: string;
}

interface SanitizedContext {
  degreeTrack?: string;
  academicStage?: string;
  targetCareerTitle?: string;
  weeklyHours?: number;
  knownSkills: string[];
  completedSkills: string[];
  missingSkills: string[];
  resumeScore: number | null;
  missingResumeSections: string[];
  missingResumeKeywords: string[];
  interviewPracticedCount?: number;
  interviewTotalCount?: number;
}

interface ParsedRequestPayload {
  messages: IncomingMessage[];
  context: SanitizedContext | null;
}

type CopilotErrorCode =
  | "INVALID_CONTENT_TYPE"
  | "PAYLOAD_TOO_LARGE"
  | "INVALID_REQUEST"
  | "RATE_LIMITED"
  | "QUOTA_EXCEEDED"
  | "AI_NOT_CONFIGURED"
  | "AI_AUTH_ERROR"
  | "UPSTREAM_TIMEOUT"
  | "UPSTREAM_UNAVAILABLE"
  | "EMPTY_RESPONSE";

const rateLimitStore = new Map<string, number[]>();

function jsonError(
  status: number,
  code: CopilotErrorCode,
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

function sanitizeShortString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const cleaned = scrubPii(value).replace(/\s+/g, " ").trim().slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeStringList(
  value: unknown,
  maxItems: number,
  maxItemLength: number
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  for (const item of value) {
    const clean = sanitizeShortString(item, maxItemLength);
    if (clean) {
      seen.add(clean);
      if (seen.size >= maxItems) {
        break;
      }
    }
  }
  return Array.from(seen);
}

function sanitizeBoundedInt(
  value: unknown,
  min: number,
  max: number
): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeContext(raw: unknown): SanitizedContext | null {
  if (raw === undefined || raw === null) {
    return null;
  }
  if (!isRecord(raw)) {
    return null;
  }

  const resumeScore =
    raw.resumeScore === null
      ? null
      : (sanitizeBoundedInt(raw.resumeScore, 0, 100) ?? null);

  return {
    degreeTrack: sanitizeShortString(raw.degreeTrack, 60),
    academicStage: sanitizeShortString(raw.academicStage, 60),
    targetCareerTitle: sanitizeShortString(raw.targetCareerTitle, 80),
    weeklyHours: sanitizeBoundedInt(raw.weeklyHours, 0, 40),
    knownSkills: sanitizeStringList(raw.knownSkills, 20, 50),
    completedSkills: sanitizeStringList(raw.completedSkills, 20, 50),
    missingSkills: sanitizeStringList(raw.missingSkills, 20, 50),
    resumeScore,
    missingResumeSections: sanitizeStringList(raw.missingResumeSections, 10, 80),
    missingResumeKeywords: sanitizeStringList(raw.missingResumeKeywords, 15, 50),
    interviewPracticedCount: sanitizeBoundedInt(
      raw.interviewPracticedCount,
      0,
      100
    ),
    interviewTotalCount: sanitizeBoundedInt(raw.interviewTotalCount, 0, 100),
  };
}

function parseCopilotPayload(
  rawBody: unknown
): { ok: true; data: ParsedRequestPayload } | { ok: false; message: string } {
  if (!isRecord(rawBody)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const rawMessages = rawBody.messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return {
      ok: false,
      message: "Provide at least one user message in the conversation.",
    };
  }

  if (rawMessages.length > MAX_MESSAGES) {
    return {
      ok: false,
      message: `Conversation history is limited to ${MAX_MESSAGES} messages per request.`,
    };
  }

  const messages: IncomingMessage[] = [];
  let totalChars = 0;

  for (const item of rawMessages) {
    if (!isRecord(item)) {
      return { ok: false, message: "Each message must be an object." };
    }

    const role = item.role;
    if (role !== "user" && role !== "assistant") {
      return {
        ok: false,
        message: "Message role must be either 'user' or 'assistant'.",
      };
    }

    if (typeof item.content !== "string") {
      return { ok: false, message: "Message content must be a string." };
    }

    const cleaned = scrubPii(item.content).trim();
    if (cleaned.length === 0) {
      return { ok: false, message: "Messages cannot be empty." };
    }

    if (cleaned.length > MAX_MESSAGE_CHARS) {
      return {
        ok: false,
        message: `Each message must be at most ${MAX_MESSAGE_CHARS} characters.`,
      };
    }

    totalChars += cleaned.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return {
        ok: false,
        message: `Total conversation text must not exceed ${MAX_TOTAL_CHARS} characters.`,
      };
    }

    messages.push({ role, content: cleaned });
  }

  if (messages[messages.length - 1].role !== "user") {
    return {
      ok: false,
      message: "The latest message in the conversation must be from the user.",
    };
  }

  return {
    ok: true,
    data: {
      messages,
      context: sanitizeContext(rawBody.context),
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

function buildSystemInstruction(context: SanitizedContext | null): string {
  const lines: string[] = [
    "You are JobReady AI Copilot, a practical, encouraging career mentor for B.Tech, BSc Computer Science, and fresh graduate students.",
    "Help students with career paths, skill gap study plans, beginner-friendly project ideas, resume bullet improvements, and technical/HR interview preparation.",
    "Guidelines:",
    "- Give clear, structured, actionable advice tailored to entry-level tech roles.",
    "- Keep responses concise and well-organized using short paragraphs or bullet lists.",
    "- Be honest when information is missing; never invent fake job offers, certifications, or guaranteed placement outcomes.",
    "- Never ask for sensitive personal information such as phone numbers, home addresses, government IDs, or passwords.",
  ];

  if (context) {
    const contextLines: string[] = [];
    if (context.degreeTrack) {
      contextLines.push(`Student track: ${context.degreeTrack}`);
    }
    if (context.academicStage) {
      contextLines.push(`Academic stage: ${context.academicStage}`);
    }
    if (context.targetCareerTitle) {
      contextLines.push(`Target career role: ${context.targetCareerTitle}`);
    }
    if (context.weeklyHours !== undefined && context.weeklyHours > 0) {
      contextLines.push(`Weekly study goal: ${context.weeklyHours} hours/week`);
    }
    if (context.knownSkills.length > 0) {
      contextLines.push(`Known skills: ${context.knownSkills.join(", ")}`);
    }
    if (context.completedSkills.length > 0) {
      contextLines.push(
        `Completed checklist skills: ${context.completedSkills.join(", ")}`
      );
    }
    if (context.missingSkills.length > 0) {
      contextLines.push(
        `Missing target-role skills: ${context.missingSkills.join(", ")}`
      );
    }
    if (context.resumeScore !== null) {
      contextLines.push(
        `Rule-based resume check score: ${context.resumeScore}/100`
      );
    }
    if (context.missingResumeSections.length > 0) {
      contextLines.push(
        `Missing resume sections: ${context.missingResumeSections.join(", ")}`
      );
    }
    if (context.missingResumeKeywords.length > 0) {
      contextLines.push(
        `Missing role keywords in resume: ${context.missingResumeKeywords.join(", ")}`
      );
    }
    if (
      context.interviewPracticedCount !== undefined &&
      context.interviewTotalCount !== undefined &&
      context.interviewTotalCount > 0
    ) {
      contextLines.push(
        `Interview questions practiced: ${context.interviewPracticedCount}/${context.interviewTotalCount}`
      );
    }

    if (contextLines.length > 0) {
      lines.push(
        "Non-identifying student workspace summary (use when relevant):",
        ...contextLines
      );
    }
  }

  return lines.join("\n");
}

function toGeminiContents(messages: IncomingMessage[]): Content[] {
  return messages.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));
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

async function generateWithModel(params: {
  ai: GoogleGenAI;
  model: typeof PRIMARY_MODEL | typeof FALLBACK_MODEL;
  contents: Content[];
  systemInstruction: string;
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
      contents: params.contents,
      config: {
        systemInstruction: params.systemInstruction,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.7,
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

  const validated = parseCopilotPayload(parsedJson);
  if (!validated.ok) {
    return jsonError(400, "INVALID_REQUEST", validated.message);
  }

  const clientKey = getClientIdentifier(request);
  const rateCheck = checkRateLimit(clientKey);
  if (!rateCheck.allowed) {
    return jsonError(
      429,
      "RATE_LIMITED",
      "You are sending messages too quickly for the free AI tier. Please wait a moment before trying again.",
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
      "AI Copilot is not configured on the server yet. Your workspace tools remain fully available."
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: PRIMARY_TIMEOUT_MS,
      retryOptions: { attempts: 1 },
    },
  });

  const systemInstruction = buildSystemInstruction(validated.data.context);
  const contents = toGeminiContents(validated.data.messages);

  let modelUsed: typeof PRIMARY_MODEL | typeof FALLBACK_MODEL = PRIMARY_MODEL;
  let fallbackUsed = false;
  let response;

  try {
    response = await generateWithModel({
      ai,
      model: PRIMARY_MODEL,
      contents,
      systemInstruction,
      timeoutMs: PRIMARY_TIMEOUT_MS,
      requestSignal: request.signal,
    });
  } catch (primaryError) {
    if (shouldFallbackFromPrimary(primaryError, request.signal)) {
      try {
        modelUsed = FALLBACK_MODEL;
        fallbackUsed = true;
        response = await generateWithModel({
          ai,
          model: FALLBACK_MODEL,
          contents,
          systemInstruction,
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
      "Your prompt could not be answered due to safety guidelines. Please rephrase your career question."
    );
  }

  const replyText = response.text?.trim() ?? "";
  if (!replyText) {
    return jsonError(
      502,
      "EMPTY_RESPONSE",
      "The AI model returned an empty response. Please try asking again.",
      { retryable: true }
    );
  }

  const finishReason = response.candidates?.[0]?.finishReason ?? "STOP";

  return NextResponse.json(
    {
      reply: replyText,
      modelUsed,
      fallbackUsed,
      finishReason,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

function handleUpstreamError(error: unknown): NextResponse {
  if (isAbortError(error)) {
    console.error("[copilot-api] upstream timeout");
    return jsonError(
      504,
      "UPSTREAM_TIMEOUT",
      "The AI response took too long. Please try again with a shorter question.",
      { retryable: true }
    );
  }

  const status = extractApiStatus(error);
  console.error("[copilot-api] upstream error", { status: status ?? "unknown" });

  if (status === 429) {
    return jsonError(
      429,
      "QUOTA_EXCEEDED",
      "The free AI quota has been reached for now. Please wait a minute or try again later—your local workspace tools still work offline.",
      { retryable: true, retryAfterSeconds: 60 }
    );
  }

  if (status === 401 || status === 403) {
    return jsonError(
      503,
      "AI_AUTH_ERROR",
      "AI Copilot is currently unavailable due to a server credential issue.",
      { retryable: false }
    );
  }

  if (status === 400) {
    return jsonError(
      400,
      "INVALID_REQUEST",
      "The AI request could not be processed. Please shorten or rephrase your message.",
      { retryable: false }
    );
  }

  if (status === 500 || status === 502 || status === 503 || status === 504) {
    return jsonError(
      503,
      "UPSTREAM_UNAVAILABLE",
      "The free AI service is temporarily busy. Please try again in a few moments.",
      { retryable: true }
    );
  }

  return jsonError(
    503,
    "UPSTREAM_UNAVAILABLE",
    "Unable to reach the free AI service right now. Please try again shortly.",
    { retryable: true }
  );
}
