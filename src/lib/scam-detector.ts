import { sanitizeHttpUrl } from "@/lib/portfolio-storage";
import type {
  ScamAnalysisResult,
  ScamCategorySummary,
  ScamDetectorInput,
  ScamOpportunitySource,
  ScamRiskLevel,
  ScamWarningCategoryId,
  ScamWarningItem,
} from "@/types/scam-detector";

export const SCAM_TEXT_LIMITS = {
  jobTitle: 140,
  companyName: 140,
  recruiterName: 120,
  recruiterEmail: 160,
  recruiterPhone: 40,
  description: 5_000,
  salaryDetails: 240,
  paymentRequestDetails: 600,
  snippet: 140,
} as const;

export const SCAM_SOURCE_OPTIONS: readonly {
  value: ScamOpportunitySource;
  label: string;
}[] = [
  { value: "", label: "Select source (optional)" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "company-website", label: "Company Website" },
  { value: "job-portal", label: "Job Portal (Naukri, Indeed, Internshala, etc.)" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "telegram", label: "Telegram" },
  { value: "email", label: "Email" },
  { value: "other", label: "Other" },
];

export const SCAM_CATEGORY_ORDER: readonly ScamWarningCategoryId[] = [
  "payment-fees",
  "sensitive-info",
  "unrealistic-promises",
  "suspicious-links",
  "suspicious-communication",
  "job-description",
];

export const SCAM_CATEGORY_LABELS: Record<ScamWarningCategoryId, string> = {
  "payment-fees": "Payment & Fee Requests",
  "unrealistic-promises": "Unrealistic Promises",
  "sensitive-info": "Sensitive Information Requests",
  "suspicious-communication": "Suspicious Communication",
  "job-description": "Suspicious Job Description Patterns",
  "suspicious-links": "Suspicious Links",
};

export const SCAM_LIMITATIONS_NOTE =
  "This tool uses local, deterministic text rules only. It does not perform background checks, domain ownership lookups, or live verification, and cannot guarantee that any posting is fraudulent or safe. Low Risk never means verified safe.";

export const SCAM_VERIFICATION_STEPS: readonly string[] = [
  "Never pay money (registration, training, interview, or security deposit fees) to guarantee a job, internship, or interview.",
  "Never share OTPs, banking PINs, passwords, card CVV numbers, or sensitive financial logins during recruitment.",
  "Verify the opportunity independently through the company's official careers website located via a trusted search engine—not via links inside unsolicited messages.",
  "Contact the company through independently verified official contact details if a message claims to be from an established employer.",
  "Do not click shortened or unfamiliar links, and do not download unexpected attachments or APK files.",
  "Report suspicious job listings or recruiter messages directly through the platform where they appeared.",
];

const PERSONAL_EMAIL_DOMAINS = new Set<string>([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "proton.me",
  "protonmail.com",
  "rediffmail.com",
  "icloud.com",
  "aol.com",
  "yandex.com",
  "zoho.com",
]);

const URL_SHORTENER_DOMAINS = new Set<string>([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
  "rebrand.ly",
  "tiny.cc",
  "buff.ly",
  "lnkd.in",
]);

const NEGATIVE_PAYMENT_REPLIES = new Set<string>([
  "no",
  "none",
  "na",
  "n/a",
  "nil",
  "nothing",
  "no fee",
  "no fees",
  "zero",
  "0",
  "free",
]);

/**
 * Redacts obvious credential or financial values (OTPs, PINs, passwords, CVVs,
 * long payment-card/ID digit sequences) before persisting or displaying snippets.
 */
export function scrubSensitiveData(raw: string): string {
  if (!raw) {
    return "";
  }

  let scrubbed = raw;

  // Key-value secrets such as OTP: 123456, PIN = 4321, CVV 789, password is xyz
  scrubbed = scrubbed.replace(
    /\b(otp|one[- ]time[- ]password|mpin|upi[- ]pin|atm[- ]pin|pin|cvv|cvc|passcode|password|pwd|secret)\b(\s*[:=\-]\s*|\s+(?:is|are|code)\s+)([^\s,;]{2,40})/gi,
    "$1$2[REDACTED]"
  );

  // Adjacent short numeric code after OTP/PIN/CVV keyword (e.g. "OTP 482910")
  scrubbed = scrubbed.replace(
    /\b(otp|mpin|cvv|cvc|pin)\b(\s+)(\d{3,8})\b/gi,
    "$1$2[REDACTED]"
  );

  // Card/Aadhaar-length digit runs (12 to 19 digits, optionally space/hyphen separated)
  scrubbed = scrubbed.replace(
    /\b(?:\d[ -]?){12,19}\b/g,
    "[REDACTED-NUMBER]"
  );

  return scrubbed;
}

export function scrubScamInputSnapshot(
  input: ScamDetectorInput
): ScamDetectorInput {
  return {
    jobTitle: scrubSensitiveData(input.jobTitle.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.jobTitle
    ),
    companyName: scrubSensitiveData(input.companyName.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.companyName
    ),
    recruiterName: scrubSensitiveData(input.recruiterName.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.recruiterName
    ),
    recruiterEmail: scrubSensitiveData(input.recruiterEmail.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.recruiterEmail
    ),
    recruiterPhone: scrubSensitiveData(input.recruiterPhone.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.recruiterPhone
    ),
    description: scrubSensitiveData(input.description.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.description
    ),
    jobPostingUrl: sanitizeHttpUrl(input.jobPostingUrl),
    salaryDetails: scrubSensitiveData(input.salaryDetails.trim()).slice(
      0,
      SCAM_TEXT_LIMITS.salaryDetails
    ),
    paymentRequestDetails: scrubSensitiveData(
      input.paymentRequestDetails.trim()
    ).slice(0, SCAM_TEXT_LIMITS.paymentRequestDetails),
    source: input.source,
  };
}

function extractSafeSnippet(text: string, index: number, length: number): string {
  if (!text || index < 0) {
    return "";
  }
  const start = Math.max(0, index - 35);
  const end = Math.min(text.length, index + length + 55);
  const rawSlice = text.slice(start, end).replace(/\s+/g, " ").trim();
  const scrubbed = scrubSensitiveData(rawSlice);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < text.length ? "..." : "";
  return `${prefix}${scrubbed}${suffix}`.slice(0, SCAM_TEXT_LIMITS.snippet);
}

function matchFirstPattern(
  text: string,
  patterns: readonly RegExp[]
): { matchedText: string; index: number } | null {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match && match.index !== undefined) {
      return { matchedText: match[0], index: match.index };
    }
  }
  return null;
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const curr = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }
  return prev[b.length];
}

function normalizeHomoglyphs(token: string): string {
  return token
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/3/g, "e")
    .replace(/5/g, "s");
}

function extractUrlsFromText(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s<>"')]+/gi) ?? [];
  const valid: string[] = [];
  for (const candidate of matches) {
    const clean = sanitizeHttpUrl(candidate);
    if (clean) {
      valid.push(clean);
    }
    if (valid.length >= 10) {
      break;
    }
  }
  return valid;
}

export function analyzeJobPostingForScamSigns(
  rawInput: ScamDetectorInput
): ScamAnalysisResult {
  const warnings: ScamWarningItem[] = [];
  const seenRuleIds = new Set<string>();

  const addWarning = (
    item: Omit<ScamWarningItem, "categoryLabel">
  ): void => {
    if (seenRuleIds.has(item.id)) {
      return;
    }
    seenRuleIds.add(item.id);
    warnings.push({
      ...item,
      categoryLabel: SCAM_CATEGORY_LABELS[item.category],
    });
  };

  const jobTitle = rawInput.jobTitle.trim();
  const companyName = rawInput.companyName.trim();
  const recruiterEmail = rawInput.recruiterEmail.trim();
  const recruiterPhone = rawInput.recruiterPhone.trim();
  const description = rawInput.description.trim();
  const salaryDetails = rawInput.salaryDetails.trim();
  const paymentDetails = rawInput.paymentRequestDetails.trim();
  const postingUrl = sanitizeHttpUrl(rawInput.jobPostingUrl);

  const combinedText = [
    jobTitle,
    companyName,
    description,
    salaryDetails,
    paymentDetails,
  ]
    .filter(Boolean)
    .join("\n");

  const paymentSurface = [paymentDetails, description, salaryDetails]
    .filter(Boolean)
    .join("\n");

  // =========================================================================
  // A. Payment and fee requests
  // =========================================================================
  if (
    paymentDetails &&
    !NEGATIVE_PAYMENT_REPLIES.has(paymentDetails.toLowerCase())
  ) {
    addWarning({
      id: "pay-explicit-field",
      category: "payment-fees",
      severity: "critical",
      title: "Payment or fee request reported",
      explanation:
        "You noted a fee or payment detail on this opportunity. Legitimate employers do not ask candidates to pay money to apply, interview, or accept an offer.",
      matchedSnippet: scrubSensitiveData(paymentDetails).slice(
        0,
        SCAM_TEXT_LIMITS.snippet
      ),
    });
  }

  const feePatternMatch = matchFirstPattern(paymentSurface, [
    /\b(?:registration|application|processing|interview|onboarding|documentation|verification|background[- ]check|laptop|kit|uniform|id[- ]card)\s+(?:fee|fees|charge|charges|payment|amount|deposit)\b/i,
    /\b(?:security\s+deposit|refundable\s+deposit|caution\s+deposit|training\s+fee)\b/i,
    /\b(?:pay|send|transfer|deposit)\b[^.!?\n]{0,45}\b(?:rupees|rs\.?|inr|₹|\$|usd|fee|deposit|registration|training|upi|paytm|gpay|phonepe)\b/i,
    /\b(?:upi|paytm|gpay|phonepe)\b[^.!?\n]{0,45}\b(?:fee|deposit|registration|payment|pay)\b/i,
    /\b(?:paid\s+placement|pay\s+for\s+(?:job|placement|selection|offer)|pay\s+to\s+(?:confirm|guarantee|book))\b/i,
  ]);
  if (feePatternMatch) {
    addWarning({
      id: "pay-keyword-match",
      category: "payment-fees",
      severity: "critical",
      title: "Upfront fee, deposit, or payment requirement detected",
      explanation:
        "The text references registration, training, interview, processing fees, or security deposits. Requiring candidates to pay upfront is one of the strongest warning signs of employment scams.",
      matchedSnippet: extractSafeSnippet(
        paymentSurface,
        feePatternMatch.index,
        feePatternMatch.matchedText.length
      ),
    });
  }

  // =========================================================================
  // B. Unrealistic promises
  // =========================================================================
  const guaranteeMatch = matchFirstPattern(combinedText, [
    /\b(?:100%\s*)?(?:job|placement|selection|offer)\s+(?:guarantee|guaranteed)\b/i,
    /\bguaranteed\s+(?:job|jobs|placement|internship|offer|selection|joining|income|salary)\b/i,
    /\b(?:no\s+interview(?:\s+required)?|without\s+(?:any\s+)?interview|direct\s+(?:joining|selection|offer)\s+without)\b/i,
    /\binstant\s+(?:job|employment|offer\s+letter|joining|selection)\b/i,
  ]);
  if (guaranteeMatch) {
    addWarning({
      id: "promise-guarantee",
      category: "unrealistic-promises",
      severity: "critical",
      title: "Guaranteed job or selection without interview",
      explanation:
        "The message promises guaranteed placement, instant employment, or hiring without any interview. Genuine employers assess candidates before extending offers.",
      matchedSnippet: extractSafeSnippet(
        combinedText,
        guaranteeMatch.index,
        guaranteeMatch.matchedText.length
      ),
    });
  }

  const hypeComboMatch = matchFirstPattern(combinedText, [
    /\b(?:earn|make)\s+(?:₹|rs\.?|inr|\$)?\s*\d[\d,]*(?:k|,\d{3})?\s*(?:per\s+day|daily|weekly|per\s+week|hourly)\b[^.!?\n]{0,60}\b(?:guaranteed|easy|simple|no\s+experience|from\s+phone|1\s*hour|part[- ]time|typing|like\s+video|subscribe)\b/i,
    /\b(?:no\s+experience|fresher|part[- ]time|work\s+from\s+phone|1[- ]2\s+hours?)\b[^.!?\n]{0,60}\b(?:earn|salary|income|package)\s+(?:₹|rs\.?|inr|\$)?\s*\d[\d,]*(?:k|,\d{3})?\s*(?:daily|per\s+day|weekly|per\s+week|lakh)\b/i,
    /\b(?:unlimited\s+earning|easy\s+money|get\s+rich|zero\s+effort\s+income)\b/i,
  ]);
  if (hypeComboMatch) {
    addWarning({
      id: "promise-hype-compensation",
      category: "unrealistic-promises",
      severity: "warning",
      title: "High-income claims paired with minimal effort or vague work",
      explanation:
        "While competitive salaries alone are normal, claiming unusually high daily or weekly earnings for minimal effort, phone-only tasks, or zero qualifications is a common scam pattern.",
      matchedSnippet: extractSafeSnippet(
        combinedText,
        hypeComboMatch.index,
        hypeComboMatch.matchedText.length
      ),
    });
  }

  // =========================================================================
  // C. Sensitive information requests
  // =========================================================================
  const secretInfoMatch = matchFirstPattern(combinedText, [
    /\b(?:share|send|provide|enter|tell|confirm|submit|verify)\b[^.!?\n]{0,45}\b(?:otp|one[- ]time[- ]password|atm\s+pin|upi\s+pin|mpin|pin\s+number|cvv|cvc|password|net\s*banking|bank\s+login|debit\s+card|credit\s+card)\b/i,
    /\b(?:otp|cvv|cvc|mpin|upi\s+pin|atm\s+pin|bank\s+password|login\s+password)\b/i,
  ]);
  if (secretInfoMatch) {
    addWarning({
      id: "sensitive-secrets",
      category: "sensitive-info",
      severity: "critical",
      title: "Request for OTP, password, PIN, or card security code",
      explanation:
        "Legitimate recruiters never ask for OTPs, passwords, banking PINs, or card CVV numbers. Sharing these can compromise your bank account or identity.",
      matchedSnippet: extractSafeSnippet(
        combinedText,
        secretInfoMatch.index,
        secretInfoMatch.matchedText.length
      ),
    });
  }

  const kycFinancialMatch = matchFirstPattern(combinedText, [
    /\b(?:share|send|submit|upload|provide)\b[^.!?\n]{0,50}\b(?:aadhaar|aadhar|pan\s+card|bank\s+account\s+(?:number|details)|cancelled\s+cheque|blank\s+cheque|passport\s+copy|passbook)\b/i,
  ]);
  if (kycFinancialMatch) {
    addWarning({
      id: "sensitive-kyc-early",
      category: "sensitive-info",
      severity: "warning",
      title: "Early request for bank or sensitive identity documents",
      explanation:
        "Legitimate employers normally collect government IDs and bank details only after a formal written offer is signed and through secure HR onboarding portals—not during initial screening.",
      matchedSnippet: extractSafeSnippet(
        combinedText,
        kycFinancialMatch.index,
        kycFinancialMatch.matchedText.length
      ),
    });
  }

  // =========================================================================
  // D. Suspicious communication
  // =========================================================================
  const emailsToInspect: string[] = [];
  if (recruiterEmail) {
    emailsToInspect.push(recruiterEmail);
  }
  const embeddedEmails =
    description.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [];
  for (const em of embeddedEmails.slice(0, 5)) {
    if (!emailsToInspect.includes(em)) {
      emailsToInspect.push(em);
    }
  }

  for (const email of emailsToInspect) {
    const parts = email.toLowerCase().split("@");
    const domain = parts[1] ?? "";
    if (domain && PERSONAL_EMAIL_DOMAINS.has(domain)) {
      addWarning({
        id: "comm-personal-email",
        category: "suspicious-communication",
        severity: companyName ? "warning" : "caution",
        title: "Personal email provider used for recruitment contact",
        explanation: companyName
          ? `The contact email uses a public consumer domain (@${domain}) while referencing "${companyName}". Established companies typically recruit from their official company domain. Verify via the company's official site.`
          : `The contact email uses a public consumer domain (@${domain}). While some early-stage teams use free email, independently verify the sender before sharing personal details.`,
        matchedSnippet: email.slice(0, SCAM_TEXT_LIMITS.snippet),
      });
      break;
    }
  }

  const messagingOnlyMatch = matchFirstPattern(combinedText, [
    /\b(?:whatsapp|telegram)\s+(?:only|me|us|now)\b/i,
    /\b(?:contact|reply|message|dm|chat|apply)\s+(?:only\s+)?(?:on|via|through)\s+(?:whatsapp|telegram)\b/i,
    /\binterview\s+(?:on|via|through)\s+(?:whatsapp|telegram)\s+(?:chat|text)\b/i,
  ]);
  if (
    messagingOnlyMatch ||
    rawInput.source === "whatsapp" ||
    rawInput.source === "telegram"
  ) {
    addWarning({
      id: "comm-messaging-channel",
      category: "suspicious-communication",
      severity: messagingOnlyMatch ? "warning" : "caution",
      title: "Recruitment conducted via informal messaging app",
      explanation:
        "Scammers frequently move conversations onto WhatsApp or Telegram so messages are harder to verify or report. Cross-check the role on the employer's official careers page.",
      matchedSnippet: messagingOnlyMatch
        ? extractSafeSnippet(
            combinedText,
            messagingOnlyMatch.index,
            messagingOnlyMatch.matchedText.length
          )
        : `Reported source: ${rawInput.source === "whatsapp" ? "WhatsApp" : "Telegram"}`,
    });
  }

  const urgencyMatch = matchFirstPattern(combinedText, [
    /\b(?:act\s+immediately|apply\s+immediately|reply\s+within\s+\d+\s+(?:minute|minutes|hour|hours)|last\s+chance\s+today|urgent\s+(?:joining|payment|confirmation)|offer\s+expires\s+(?:in\s+\d+|today)|or\s+lose\s+(?:the|your)\s+(?:job|seat|offer|slot))\b/i,
  ]);
  if (urgencyMatch) {
    addWarning({
      id: "comm-urgency-pressure",
      category: "suspicious-communication",
      severity: "warning",
      title: "Urgency or fear-of-missing-out pressure",
      explanation:
        "Artificial countdowns or threats that you will lose an offer unless you act or pay immediately are designed to stop you from verifying the opportunity.",
      matchedSnippet: extractSafeSnippet(
        combinedText,
        urgencyMatch.index,
        urgencyMatch.matchedText.length
      ),
    });
  }

  if (
    recruiterPhone &&
    !recruiterEmail &&
    !postingUrl &&
    embeddedEmails.length === 0
  ) {
    addWarning({
      id: "comm-unverified-contact",
      category: "suspicious-communication",
      severity: "caution",
      title: "Only a phone number is provided without verifiable portal or official email",
      explanation:
        "A phone number alone is difficult to attribute to an employer. Look up the company independently and verify whether the role exists on its official portal.",
      matchedSnippet: scrubSensitiveData(recruiterPhone).slice(
        0,
        SCAM_TEXT_LIMITS.snippet
      ),
    });
  }

  // =========================================================================
  // E. Suspicious job description patterns
  // =========================================================================
  if (description.length < 70) {
    addWarning({
      id: "desc-vague-short",
      category: "job-description",
      severity: "caution",
      title: "Very short or vague job description",
      explanation:
        "The posting contains very little detail about day-to-day responsibilities, required technical skills, or team context. Ask for a written role description before proceeding.",
      matchedSnippet: scrubSensitiveData(description).slice(
        0,
        SCAM_TEXT_LIMITS.snippet
      ),
    });
  } else {
    const hasConcreteContext =
      /\b(?:responsibilities|skills|requirements|qualifications|react|python|java|sql|typescript|javascript|backend|frontend|data|intern|b\.tech|bsc|project|team|interview|experience|stipend|salary)\b/i.test(
        description
      );
    if (!hasConcreteContext) {
      addWarning({
        id: "desc-missing-responsibilities",
        category: "job-description",
        severity: "caution",
        title: "Unclear role responsibilities or qualifications",
        explanation:
          "The description does not clearly specify technical skills, duties, or selection criteria. Legitimate internships and graduate roles usually outline what you will build or work on.",
        matchedSnippet: scrubSensitiveData(description).slice(
          0,
          SCAM_TEXT_LIMITS.snippet
        ),
      });
    }
  }

  if (
    !companyName &&
    !/\b(?:company|pvt\.?\s*ltd|inc\.?|llc|technologies|labs|solutions|systems)\b/i.test(
      description
    )
  ) {
    addWarning({
      id: "desc-no-company-identity",
      category: "job-description",
      severity: "caution",
      title: "No clear company name or employer identity provided",
      explanation:
        "No company name was entered or clearly identified in the posting. You should always know which registered organization you are applying to.",
      matchedSnippet: "",
    });
  }

  const unclearTermsMatch = matchFirstPattern(
    [description, salaryDetails].filter(Boolean).join("\n"),
    [
      /\b(?:handsome\s+package|best\s+in\s+industry\s+daily|commission\s+only|task[- ]based\s+payout|details\s+(?:shared|revealed)\s+after\s+(?:registration|payment|joining))\b/i,
    ]
  );
  if (unclearTermsMatch) {
    addWarning({
      id: "desc-unclear-terms",
      category: "job-description",
      severity: "warning",
      title: "Unclear compensation or hiring terms",
      explanation:
        "Withholding job details until after registration or describing vague task-based payouts is a common warning sign in fraudulent listings.",
      matchedSnippet: extractSafeSnippet(
        [description, salaryDetails].filter(Boolean).join("\n"),
        unclearTermsMatch.index,
        unclearTermsMatch.matchedText.length
      ),
    });
  }

  // =========================================================================
  // F. Suspicious links (purely local URL parsing, zero network requests)
  // =========================================================================
  const urlsToInspect = Array.from(
    new Set([
      ...(postingUrl ? [postingUrl] : []),
      ...extractUrlsFromText(description),
    ])
  );

  for (const urlStr of urlsToInspect) {
    let parsed: URL;
    try {
      parsed = new URL(urlStr);
    } catch {
      continue;
    }

    const hostname = parsed.hostname.toLowerCase();

    if (URL_SHORTENER_DOMAINS.has(hostname)) {
      addWarning({
        id: "link-shortener",
        category: "suspicious-links",
        severity: "warning",
        title: "URL shortener hides the real destination",
        explanation: `The link uses a URL shortener (${hostname}), which masks the actual domain before you click. Avoid shortened links in unsolicited job messages.`,
        matchedSnippet: urlStr.slice(0, SCAM_TEXT_LIMITS.snippet),
      });
    }

    const isIpHost = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);
    const hasUserInfo = Boolean(parsed.username || parsed.password);
    const isPunycode = hostname.includes("xn--");
    const subdomainDepth = hostname.split(".").length;
    const hyphenCount = (hostname.match(/-/g) ?? []).length;

    if (isIpHost || hasUserInfo || isPunycode || hyphenCount >= 3 || subdomainDepth >= 5) {
      addWarning({
        id: "link-unusual-format",
        category: "suspicious-links",
        severity: "warning",
        title: "Unusual or obfuscated link structure",
        explanation: `The URL hostname (${hostname}) uses an unusual format (such as an IP address, embedded credentials, punycode, or many hyphens/subdomains). Verify the official domain independently.`,
        matchedSnippet: urlStr.slice(0, SCAM_TEXT_LIMITS.snippet),
      });
    }

    if (parsed.protocol === "http:") {
      addWarning({
        id: "link-insecure-http",
        category: "suspicious-links",
        severity: "caution",
        title: "Link uses unencrypted HTTP instead of HTTPS",
        explanation: `The URL (${hostname}) uses plain HTTP rather than HTTPS. Do not submit personal information on unencrypted application pages.`,
        matchedSnippet: urlStr.slice(0, SCAM_TEXT_LIMITS.snippet),
      });
    }

    // Simple local company-impersonation / misspelling heuristic
    if (companyName) {
      const companyTokens = companyName
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter(
          (tok) =>
            tok.length >= 4 &&
            !new Set(["india", "tech", "labs", "private", "limited", "solutions", "systems", "services", "group"]).has(tok)
        );

      const hostLabels = hostname.split(".");
      const registrableLabel =
        hostLabels.length >= 2 ? hostLabels[hostLabels.length - 2] : hostname;

      for (const token of companyTokens) {
        const cleanLabel = registrableLabel.replace(/-/g, "");
        const exactBrandDomain =
          registrableLabel === token || cleanLabel === token;
        if (exactBrandDomain) {
          continue;
        }

        const embeddedWithExtra =
          hostname.includes(token) &&
          (hyphenCount >= 1 ||
            /(?:career|careers|job|jobs|hire|hiring|portal|verify|apply|official)/.test(
              hostname
            ));

        const normalizedLabel = normalizeHomoglyphs(cleanLabel);
        const nearSpelling =
          cleanLabel.length >= 4 &&
          Math.abs(cleanLabel.length - token.length) <= 1 &&
          (levenshteinDistance(cleanLabel, token) === 1 ||
            normalizedLabel === token);

        if (embeddedWithExtra || nearSpelling) {
          addWarning({
            id: "link-possible-impersonation",
            category: "suspicious-links",
            severity: "warning",
            title: "Domain resembles company name with extra words or altered spelling",
            explanation: `The link hostname (${hostname}) resembles "${companyName}" with added words, hyphens, or a 1-character variation. Local rules cannot confirm domain ownership—verify the company's real careers site independently.`,
            matchedSnippet: urlStr.slice(0, SCAM_TEXT_LIMITS.snippet),
          });
          break;
        }
      }
    }
  }

  // Group warnings by category
  const categorySummaries: ScamCategorySummary[] = SCAM_CATEGORY_ORDER.map(
    (category) => ({
      category,
      label: SCAM_CATEGORY_LABELS[category],
      warnings: warnings.filter((w) => w.category === category),
    })
  ).filter((group) => group.warnings.length > 0);

  const criticalWarningsCount = warnings.filter(
    (w) => w.severity === "critical"
  ).length;
  const warningLevelCount = warnings.filter(
    (w) => w.severity === "warning"
  ).length;

  let riskLevel: ScamRiskLevel;
  let riskLabel: ScamAnalysisResult["riskLabel"];
  let summaryText: string;

  if (
    criticalWarningsCount >= 1 ||
    (warnings.length >= 4 && categorySummaries.length >= 2)
  ) {
    riskLevel = "high";
    riskLabel = "High Risk";
    summaryText =
      criticalWarningsCount >= 1
        ? `Detected ${criticalWarningsCount} critical warning sign${criticalWarningsCount === 1 ? "" : "s"} (${warnings.length} total warning${warnings.length === 1 ? "" : "s"}). Exercise strong caution and verify independently before sharing details or taking action.`
        : `Detected ${warnings.length} warning signs across ${categorySummaries.length} categories. Review each concern and verify through independent official channels.`;
  } else if (warnings.length >= 2 || warningLevelCount >= 1) {
    riskLevel = "medium";
    riskLabel = "Medium Risk";
    summaryText = `Detected ${warnings.length} warning sign${warnings.length === 1 ? "" : "s"} that deserve independent verification before applying or replying.`;
  } else {
    riskLevel = "low";
    riskLabel = "Low Risk";
    summaryText =
      warnings.length === 0
        ? "No common scam warning signs were matched by local text rules. Low Risk never means verified safe—always confirm opportunities through official company channels."
        : "Only 1 minor caution signal was matched by local text rules. Low Risk never means verified safe—continue verifying details independently.";
  }

  return {
    id: `scam-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    analyzedAt: new Date().toISOString(),
    riskLevel,
    riskLabel,
    summaryText,
    totalWarnings: warnings.length,
    criticalWarningsCount,
    warnings,
    categorySummaries,
    verificationSteps: [...SCAM_VERIFICATION_STEPS],
    limitationsNote: SCAM_LIMITATIONS_NOTE,
    inputSnapshot: scrubScamInputSnapshot(rawInput),
  };
}
