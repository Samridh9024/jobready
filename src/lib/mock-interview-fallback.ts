import type {
  MockInterviewEvaluation,
  MockInterviewQuestion,
} from "@/types/mock-interview";

export const LOCAL_RUBRIC_SOURCE_LABEL = "Local Rubric Check — Not AI";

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

function containsKeyword(normalizedText: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i");
  return pattern.test(normalizedText);
}

/**
 * Deterministic, offline rubric check used only when Gemini AI is unavailable.
 * Never claims to be AI feedback and always exposes LOCAL_RUBRIC_SOURCE_LABEL.
 */
export function evaluateMockAnswerLocally(params: {
  question: MockInterviewQuestion;
  answer: string;
  fallbackReason?: string;
}): MockInterviewEvaluation {
  const trimmed = params.answer.trim();
  const normalized = trimmed.toLowerCase();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const sentenceCount = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;

  const matchedKeywords = params.question.rubricKeywords.filter((kw) =>
    containsKeyword(normalized, kw)
  );
  const keywordRatio =
    params.question.rubricKeywords.length > 0
      ? matchedKeywords.length / params.question.rubricKeywords.length
      : 0;

  const hasReasoningCue =
    /\b(because|therefore|so that|for example|e\.g\.|such as|tradeoff|however|since|which means)\b/i.test(
      trimmed
    );
  const hasStarCue =
    /\b(situation|task|action|result|learned|outcome|fixed|built|team)\b/i.test(
      trimmed
    );

  // Correctness (heuristic keyword coverage; explicitly labeled non-semantic)
  let correctnessScore = 1;
  if (wordCount >= 8) {
    if (keywordRatio >= 0.6) {
      correctnessScore = 5;
    } else if (keywordRatio >= 0.4) {
      correctnessScore = 4;
    } else if (keywordRatio >= 0.22) {
      correctnessScore = 3;
    } else if (keywordRatio > 0) {
      correctnessScore = 2;
    }
  }

  // Clarity (length, sentence separation, explanation cues)
  let clarityScore = 1;
  if (wordCount >= 45 && sentenceCount >= 2 && hasReasoningCue) {
    clarityScore = 5;
  } else if (wordCount >= 30 && sentenceCount >= 2) {
    clarityScore = 4;
  } else if (wordCount >= 18) {
    clarityScore = 3;
  } else if (wordCount >= 8) {
    clarityScore = 2;
  }

  // Completeness (concept coverage + practical example/STAR cues)
  let completenessScore = 1;
  const completenessSignal =
    keywordRatio +
    (wordCount >= 35 ? 0.2 : wordCount >= 20 ? 0.1 : 0) +
    (params.question.category === "HR & Behavioral"
      ? hasStarCue
        ? 0.2
        : 0
      : hasReasoningCue
        ? 0.15
        : 0);

  if (wordCount >= 12) {
    if (completenessSignal >= 0.75) {
      completenessScore = 5;
    } else if (completenessSignal >= 0.55) {
      completenessScore = 4;
    } else if (completenessSignal >= 0.35) {
      completenessScore = 3;
    } else {
      completenessScore = 2;
    }
  }

  const strengths: string[] = [];
  if (matchedKeywords.length > 0) {
    strengths.push(
      `Referenced relevant terms (${matchedKeywords.slice(0, 4).join(", ")}).`
    );
  }
  if (wordCount >= 30 && sentenceCount >= 2) {
    strengths.push(
      "Provided a multi-sentence explanation with reasonable detail."
    );
  }
  if (hasReasoningCue) {
    strengths.push(
      "Included reasoning or example phrasing to explain why the approach works."
    );
  }
  if (strengths.length === 0) {
    strengths.push(
      "Submitted an initial response; expand with concrete technical terms or an example."
    );
  }

  const missingConcepts = params.question.expectedConcepts
    .filter((concept) => {
      const conceptWords = concept
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length >= 4);
      const matches = conceptWords.filter((w) =>
        containsKeyword(normalized, w)
      );
      return matches.length === 0;
    })
    .slice(0, 4);

  const overallScore = Number(
    ((correctnessScore + clarityScore + completenessScore) / 3).toFixed(1)
  );

  return {
    source: "local-rubric",
    sourceLabel: LOCAL_RUBRIC_SOURCE_LABEL,
    ...(params.fallbackReason ? { fallbackReason: params.fallbackReason } : {}),
    correctness: {
      score: correctnessScore,
      label: scoreToLabel(correctnessScore),
      comment: `Local keyword rubric matched ${matchedKeywords.length} of ${params.question.rubricKeywords.length} expected topic terms (offline check, not semantic AI grading).`,
    },
    clarity: {
      score: clarityScore,
      label: scoreToLabel(clarityScore),
      comment:
        wordCount < 15
          ? `Answer is very short (${wordCount} words). Aim for 2–4 clear sentences explaining your reasoning.`
          : `Written in ${wordCount} words across ${Math.max(1, sentenceCount)} sentence(s)${hasReasoningCue ? " with clear reasoning connectors" : ""}.`,
    },
    completeness: {
      score: completenessScore,
      label: scoreToLabel(completenessScore),
      comment:
        missingConcepts.length === 0
          ? "Touched on all main rubric concept areas."
          : `${missingConcepts.length} expected concept area(s) were not clearly detected by the local keyword check.`,
    },
    overallScore,
    strengths,
    missingConcepts,
    improvementTip: `Compare your answer with the ideal outline: ${params.question.idealOutline}`,
    followUpQuestion: params.question.defaultFollowUp,
  };
}
