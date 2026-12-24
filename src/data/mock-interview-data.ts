import type {
  MockInterviewQuestion,
  MockInterviewRoleId,
} from "@/types/mock-interview";

export interface MockInterviewRoleMeta {
  id: MockInterviewRoleId;
  title: string;
  focusSummary: string;
}

export const MOCK_INTERVIEW_ROLES: readonly MockInterviewRoleMeta[] = [
  {
    id: "fullstack-developer",
    title: "Junior Full-Stack Developer",
    focusSummary:
      "Frontend components, REST APIs, database queries, auth basics, and end-to-end debugging.",
  },
  {
    id: "frontend-developer",
    title: "Junior Frontend Developer",
    focusSummary:
      "Semantic HTML, CSS layout, React state flow, accessibility, and browser performance.",
  },
  {
    id: "backend-developer",
    title: "Junior Backend / API Developer",
    focusSummary:
      "REST design, HTTP status codes, SQL joins/transactions, validation, and server error handling.",
  },
  {
    id: "data-analyst",
    title: "Junior Data & SQL Analyst",
    focusSummary:
      "SQL aggregations & joins, data cleaning, metric definition, and insight storytelling.",
  },
  {
    id: "qa-engineer",
    title: "QA & Test Automation Trainee",
    focusSummary:
      "Test case design, boundary testing, bug reporting, API verification, and regression checks.",
  },
  {
    id: "cloud-devops-trainee",
    title: "Cloud & DevOps Trainee",
    focusSummary:
      "Linux CLI, Docker containers, environment variables, CI pipelines, and health monitoring.",
  },
];

export const MOCK_INTERVIEW_QUESTIONS: readonly MockInterviewQuestion[] = [
  // 1. Junior Full-Stack Developer (4)
  {
    id: "fs-1",
    roleId: "fullstack-developer",
    roleLabel: "Junior Full-Stack Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "When a React form submits data to a backend REST API, how do you validate inputs and handle errors across both the client and server?",
    whyAsked:
      "Full-stack freshers must know why UI validation alone is unsafe and how client/server feedback works together.",
    expectedConcepts: [
      "Client-side validation improves UX before network requests",
      "Server-side validation is mandatory because client requests can be bypassed",
      "Proper HTTP status codes (e.g., 400/422 for bad input, 500 for server errors)",
      "Loading/disabled submit state and clear user-facing error messages",
    ],
    rubricKeywords: [
      "client",
      "server",
      "validation",
      "400",
      "status",
      "error",
      "loading",
      "bypass",
    ],
    idealOutline:
      "Validate early in the UI for fast feedback and disable duplicate clicks while submitting, then always re-validate on the server before saving, returning 400/422 with structured messages for invalid payloads.",
    defaultFollowUp:
      "What HTTP status code would you return if a required field is missing versus if the database connection fails?",
  },
  {
    id: "fs-2",
    roleId: "fullstack-developer",
    roleLabel: "Junior Full-Stack Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "Explain the difference between storing state in React component memory, URL query parameters, and browser localStorage.",
    whyAsked:
      "Checks whether you choose the right state persistence layer for filters, drafts, and UI toggles.",
    expectedConcepts: [
      "Component state resets on reload and fits temporary UI state",
      "URL query params support shareable/bookmarkable filters and back/forward navigation",
      "localStorage persists across reloads in the same browser only",
      "Sensitive secrets should never live in URLs or localStorage",
    ],
    rubricKeywords: [
      "reload",
      "url",
      "query",
      "localstorage",
      "share",
      "persist",
      "memory",
      "sensitive",
    ],
    idealOutline:
      "Use React state for ephemeral UI like modal toggles, URL parameters for shareable search/filter state, and localStorage for non-sensitive drafts or preferences that must survive page refreshes.",
    defaultFollowUp:
      "Why should authentication tokens or private user passwords never be stored inside URL query parameters?",
  },
  {
    id: "fs-3",
    roleId: "fullstack-developer",
    roleLabel: "Junior Full-Stack Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "In a full-stack app, what causes an N+1 database query problem when rendering a list of items, and how do you fix it?",
    whyAsked:
      "Tests practical awareness of backend/database performance bottlenecks caused by API/ORM loops.",
    expectedConcepts: [
      "1 query fetches N parent rows, then N separate queries fetch related child rows in a loop",
      "Increases database round-trips and page latency as N grows",
      "Fix using SQL JOINs, IN (...) batch queries, or eager loading",
    ],
    rubricKeywords: [
      "loop",
      "join",
      "batch",
      "round",
      "query",
      "eager",
      "latency",
      "in",
    ],
    idealOutline:
      "An N+1 issue occurs when you query 1 list of parents and then execute 1 query per parent inside a loop for child records. Fix it with a JOIN or a single batched WHERE id IN (...) lookup.",
    defaultFollowUp:
      "How would you verify in development whether an endpoint is firing excessive queries?",
  },
  {
    id: "fs-4",
    roleId: "fullstack-developer",
    roleLabel: "Junior Full-Stack Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "How do you protect secret API keys in a Next.js or Node.js full-stack application so they never leak to the browser?",
    whyAsked:
      "Security hygiene is essential for entry-level engineers integrating external APIs.",
    expectedConcepts: [
      "Store keys in .env.local / server environment variables excluded by .gitignore",
      "Never use NEXT_PUBLIC_ prefix for secret keys",
      "Call third-party APIs only from server Route Handlers or backend endpoints",
      "Avoid logging keys or returning raw upstream error headers to the client",
    ],
    rubricKeywords: [
      "env",
      "gitignore",
      "server",
      "next_public",
      "route",
      "browser",
      "bundle",
      "log",
    ],
    idealOutline:
      "Keep keys in ignored .env.local without NEXT_PUBLIC_, read process.env exclusively in server Route Handlers, proxy requests through your backend, and scrub logs/errors.",
    defaultFollowUp:
      "What happens if someone accidentally commits an API key to GitHub and deletes it in the next commit?",
  },

  // 2. Junior Frontend Developer (4)
  {
    id: "fe-1",
    roleId: "frontend-developer",
    roleLabel: "Junior Frontend Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "How do you make a custom interactive component—such as a modal dialog or dropdown menu—accessible to keyboard and screen-reader users?",
    whyAsked:
      "Tests practical frontend accessibility beyond visual styling.",
    expectedConcepts: [
      "Use native semantic buttons/links where possible instead of clickable divs",
      "Keyboard support: Tab navigation, Enter/Space activation, Escape to close",
      "Visible focus states and ARIA attributes (aria-expanded, role, aria-label)",
      "Managing focus when opening and closing dialogs",
    ],
    rubricKeywords: [
      "keyboard",
      "tab",
      "escape",
      "aria",
      "focus",
      "semantic",
      "button",
      "screen",
    ],
    idealOutline:
      "Start with native <button> controls, expose state with aria-expanded or dialog roles, support Escape/Tab keyboard navigation, show clear focus-visible outlines, and return focus on close.",
    defaultFollowUp:
      "Why is using a <button> better than adding an onClick handler to a <div>?",
  },
  {
    id: "fe-2",
    roleId: "frontend-developer",
    roleLabel: "Junior Frontend Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "When would you choose CSS Flexbox versus CSS Grid when building a responsive page layout?",
    whyAsked:
      "Evaluates core CSS layout fundamentals without over-relying on trial and error.",
    expectedConcepts: [
      "Flexbox is one-dimensional (aligning items along a single row or column)",
      "CSS Grid is two-dimensional (controlling rows and columns simultaneously)",
      "Combining both: Grid for outer page/card grids, Flexbox for navbars and button groups",
    ],
    rubricKeywords: [
      "flex",
      "grid",
      "one-dimensional",
      "two-dimensional",
      "row",
      "column",
      "responsive",
      "align",
    ],
    idealOutline:
      "Use Flexbox for 1D alignment like navbar items or badge rows, and CSS Grid for 2D card matrices or sidebar-plus-content shells; they complement each other well.",
    defaultFollowUp:
      "How does flex-wrap or Grid auto-fit help cards adapt cleanly from mobile to desktop?",
  },
  {
    id: "fe-3",
    roleId: "frontend-developer",
    roleLabel: "Junior Frontend Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "Why does React require a stable, unique `key` prop when rendering lists, and why can using the array index as a key cause bugs?",
    whyAsked:
      "Classic React interview check for reconciliation and component state identity.",
    expectedConcepts: [
      "Keys help React match list items across renders during reconciliation",
      "Using array index breaks when items are inserted, deleted, or reordered",
      "Can cause stale component state (inputs, checkboxes) to stick to the wrong item",
      "Prefer stable unique IDs from data",
    ],
    rubricKeywords: [
      "reconciliation",
      "index",
      "unique",
      "reorder",
      "delete",
      "state",
      "id",
      "render",
    ],
    idealOutline:
      "React uses keys to track item identity across updates. If a list is sorted, filtered, or items are removed, array indices shift and cause React to reuse state on the wrong row; stable IDs prevent this.",
    defaultFollowUp:
      "When is using the array index as a key actually acceptable?",
  },
  {
    id: "fe-4",
    roleId: "frontend-developer",
    roleLabel: "Junior Frontend Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "Suppose a search input triggers an API fetch on every keystroke and older responses arrive after newer ones. How do you prevent stale UI results?",
    whyAsked:
      "Tests async UI race-condition awareness and debouncing/cancellation skills.",
    expectedConcepts: [
      "Debounce input changes to reduce unnecessary requests",
      "Cancel superseded requests with AbortController in effect cleanup",
      "Ignore out-of-order responses using an active/cancelled flag or request ID",
    ],
    rubricKeywords: [
      "debounce",
      "abortcontroller",
      "cancel",
      "race",
      "stale",
      "cleanup",
      "order",
      "request",
    ],
    idealOutline:
      "Debounce keystrokes (e.g., 300ms) and attach an AbortController to each fetch, aborting the previous request on cleanup or ignoring responses if a newer request started.",
    defaultFollowUp:
      "What happens if you debounce requests without cancelling in-flight fetches?",
  },

  // 3. Junior Backend / API Developer (4)
  {
    id: "be-1",
    roleId: "backend-developer",
    roleLabel: "Junior Backend / API Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "Explain the practical differences between HTTP status codes 400, 401, 403, 404, 429, and 500 when designing REST APIs.",
    whyAsked:
      "Backend engineers must return accurate status codes so clients handle errors properly.",
    expectedConcepts: [
      "400 Bad Request: malformed JSON or failed input validation",
      "401 Unauthorized: missing or invalid authentication credentials",
      "403 Forbidden: authenticated, but lacks permission",
      "404 Not Found, 429 Too Many Requests (rate limit), 500 Internal Server Error",
    ],
    rubricKeywords: [
      "400",
      "401",
      "403",
      "404",
      "429",
      "500",
      "validation",
      "permission",
      "rate",
    ],
    idealOutline:
      "400 signals invalid client payload, 401 means unauthenticated, 403 means authenticated without permission, 404 means missing resource, 429 means rate-limited, and 500 indicates an unexpected server failure.",
    defaultFollowUp:
      "Why is returning 200 OK with an error string inside the JSON body considered a poor REST API practice?",
  },
  {
    id: "be-2",
    roleId: "backend-developer",
    roleLabel: "Junior Backend / API Developer",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "What is SQL injection, and how do parameterized queries (prepared statements) prevent it?",
    whyAsked:
      "Foundational backend security knowledge expected of every fresh graduate.",
    expectedConcepts: [
      "Concatenating untrusted user input directly into SQL strings lets attackers alter query structure",
      "Parameterized queries separate SQL code from user-supplied data values",
      "Database treats bound parameters strictly as data literals, not executable SQL",
    ],
    rubricKeywords: [
      "concatenate",
      "parameterized",
      "prepared",
      "placeholder",
      "data",
      "input",
      "sanitize",
      "query",
    ],
    idealOutline:
      "SQL injection happens when raw user strings are concatenated into SQL commands. Parameterized queries bind inputs to placeholders so the database parser treats them purely as data values.",
    defaultFollowUp:
      "Are parameterized queries enough by themselves, or do you still need server-side input validation?",
  },
  {
    id: "be-3",
    roleId: "backend-developer",
    roleLabel: "Junior Backend / API Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "Why should a list endpoint (like GET /api/jobs or GET /api/orders) use pagination, and what are the tradeoffs between offset-based and cursor-based pagination?",
    whyAsked:
      "Tests scalability thinking for database-backed API endpoints.",
    expectedConcepts: [
      "Unbounded queries overload database memory, network payloads, and client rendering",
      "Offset/limit is simple and supports jumping to page numbers, but slows down on deep offsets or shifting rows",
      "Cursor pagination scales well on large ordered datasets and avoids duplicate/skipped rows during inserts",
    ],
    rubricKeywords: [
      "offset",
      "limit",
      "cursor",
      "memory",
      "payload",
      "duplicate",
      "scale",
      "index",
    ],
    idealOutline:
      "Pagination bounds response size and DB load. Offset/limit is easy for numbered pages but degrades at large offsets and shifts on inserts; cursor pagination uses an indexed marker for consistent fast scans.",
    defaultFollowUp:
      "What default maximum page size limit would you enforce on the server?",
  },
  {
    id: "be-4",
    roleId: "backend-developer",
    roleLabel: "Junior Backend / API Developer",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "What does idempotency mean in HTTP APIs, and why does it matter for endpoints like POST versus PUT or DELETE?",
    whyAsked:
      "Evaluates understanding of safe retries when network requests time out.",
    expectedConcepts: [
      "Idempotent operation produces the same server state even if called multiple times with identical input",
      "GET, PUT, and DELETE are typically idempotent; standard POST is not",
      "Matters when clients or gateways retry failed/timed-out requests (e.g., avoiding duplicate orders)",
      "Can use idempotency keys for critical POST actions",
    ],
    rubricKeywords: [
      "retry",
      "multiple",
      "same",
      "state",
      "put",
      "delete",
      "post",
      "duplicate",
    ],
    idealOutline:
      "An idempotent endpoint leaves the system in the same state whether called once or retried multiple times. PUT/DELETE are idempotent by design, whereas POST can create duplicates unless guarded by an idempotency key.",
    defaultFollowUp:
      "What could go wrong if a payment or registration POST endpoint is retried automatically on a 504 timeout?",
  },

  // 4. Junior Data & SQL Analyst (4)
  {
    id: "da-1",
    roleId: "data-analyst",
    roleLabel: "Junior Data & SQL Analyst",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "In SQL, what is the difference between WHERE and HAVING, and in what logical order do they execute relative to GROUP BY?",
    whyAsked:
      "Core SQL filtering concept tested in almost every entry-level data analyst interview.",
    expectedConcepts: [
      "WHERE filters individual rows BEFORE grouping occurs",
      "GROUP BY aggregates rows into summary groups",
      "HAVING filters grouped/aggregated results AFTER GROUP BY (e.g., HAVING COUNT(*) > 5)",
      "Aggregate functions like SUM or COUNT cannot be used in WHERE",
    ],
    rubricKeywords: [
      "where",
      "having",
      "group",
      "before",
      "after",
      "aggregate",
      "row",
      "count",
    ],
    idealOutline:
      "WHERE filters raw rows before GROUP BY runs, whereas HAVING filters aggregated groups after GROUP BY using conditions like COUNT(*) > 3 or SUM(amount) > 1000.",
    defaultFollowUp:
      "Why is it usually faster to put a date filter in WHERE instead of HAVING when possible?",
  },
  {
    id: "da-2",
    roleId: "data-analyst",
    roleLabel: "Junior Data & SQL Analyst",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "When cleaning a new CSV or database table for analysis, what data quality issues do you check for first before computing averages or totals?",
    whyAsked:
      "Tests practical data hygiene so misleading metrics are caught early.",
    expectedConcepts: [
      "Missing or NULL values (and whether zeros mean missing vs actual zero)",
      "Duplicate rows or duplicate primary keys inflating sums/counts",
      "Inconsistent formatting, whitespace, date formats, or data types",
      "Outliers or impossible negative/future values",
    ],
    rubricKeywords: [
      "null",
      "missing",
      "duplicate",
      "outlier",
      "format",
      "type",
      "date",
      "clean",
    ],
    idealOutline:
      "Check row counts, duplicate IDs, NULL/missing proportions, data types/date parsing, inconsistent category spellings, and extreme outliers before trusting summary metrics.",
    defaultFollowUp:
      "When would you report the median instead of the mean (average) for a dataset?",
  },
  {
    id: "da-3",
    roleId: "data-analyst",
    roleLabel: "Junior Data & SQL Analyst",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "How does a SQL window function like ROW_NUMBER() or RANK() OVER (PARTITION BY ...) differ from a standard GROUP BY query?",
    whyAsked:
      "Window functions are a key differentiator between basic and job-ready SQL analysts.",
    expectedConcepts: [
      "GROUP BY collapses multiple rows into one summary row per group",
      "Window functions compute values across related rows while preserving every individual row",
      "PARTITION BY defines groups; ORDER BY controls ranking/running totals",
      "Useful for top-N per category or running totals",
    ],
    rubricKeywords: [
      "collapse",
      "preserve",
      "row",
      "partition",
      "order",
      "group",
      "rank",
      "top",
    ],
    idealOutline:
      "GROUP BY collapses rows into one output row per group, while window functions keep every detail row intact and compute rankings or running aggregates over each PARTITION BY slice.",
    defaultFollowUp:
      "What is the difference between ROW_NUMBER(), RANK(), and DENSE_RANK() when two rows tie?",
  },
  {
    id: "da-4",
    roleId: "data-analyst",
    roleLabel: "Junior Data & SQL Analyst",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "Suppose an e-commerce dashboard shows weekly signups rose 30% while completed orders stayed flat. How would you investigate this systematically?",
    whyAsked:
      "Evaluates analytical problem solving and funnel breakdown skills.",
    expectedConcepts: [
      "Verify data/tracking integrity first (no logging bug or bot/duplicate signups)",
      "Break down the funnel step-by-step (signup -> profile -> cart -> checkout -> payment)",
      "Segment by channel, device, region, or new vs returning users",
      "Form testable hypotheses rather than guessing a single cause",
    ],
    rubricKeywords: [
      "funnel",
      "segment",
      "tracking",
      "bot",
      "conversion",
      "channel",
      "device",
      "hypothesis",
    ],
    idealOutline:
      "First confirm tracking accuracy and filter out spam/test accounts, then segment the conversion funnel by acquisition channel, device, and checkout step to pinpoint where new signups drop off.",
    defaultFollowUp:
      "Which single chart or metric would you show a non-technical stakeholder to summarize your finding?",
  },

  // 5. QA & Test Automation Trainee (4)
  {
    id: "qa-1",
    roleId: "qa-engineer",
    roleLabel: "QA & Test Automation Trainee",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "You are testing a student registration form with fields for Name, Email, Password (min 8 chars), and Graduation Year. What positive, negative, and boundary test cases would you write?",
    whyAsked:
      "Checks structured test-design habits using equivalence partitioning and boundary value analysis.",
    expectedConcepts: [
      "Positive case: valid inputs across all required fields submit successfully",
      "Negative cases: empty required fields, malformed email, weak/short password",
      "Boundary cases: password length 7 vs 8 vs max length, min/max graduation year",
      "Whitespace-only inputs and duplicate submission clicks",
    ],
    rubricKeywords: [
      "positive",
      "negative",
      "boundary",
      "empty",
      "email",
      "length",
      "7",
      "8",
      "whitespace",
    ],
    idealOutline:
      "Cover valid submission (positive), invalid formats or missing fields (negative), exact boundaries like 7 vs 8 character passwords and year edges, plus leading/trailing spaces and double-click submits.",
    defaultFollowUp:
      "Why do boundary values like 7 and 8 characters catch more bugs than testing 3 and 20?",
  },
  {
    id: "qa-2",
    roleId: "qa-engineer",
    roleLabel: "QA & Test Automation Trainee",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "What essential details belong in a high-quality bug report so a developer can reproduce and fix the issue quickly?",
    whyAsked:
      "Clear bug communication is one of the highest-value skills for QA trainees.",
    expectedConcepts: [
      "Clear summary title and severity/priority",
      "Environment details (browser, OS, app version/URL)",
      "Exact numbered steps to reproduce with sample test data",
      "Actual result vs expected result, plus screenshots/console/network logs",
    ],
    rubricKeywords: [
      "steps",
      "reproduce",
      "expected",
      "actual",
      "environment",
      "screenshot",
      "logs",
      "severity",
    ],
    idealOutline:
      "Include a concise title, environment/browser info, exact step-by-step reproduction instructions, actual vs expected behavior, severity, and supporting evidence like screenshots or console/API logs.",
    defaultFollowUp:
      "How do you explain the difference between Bug Severity and Bug Priority?",
  },
  {
    id: "qa-3",
    roleId: "qa-engineer",
    roleLabel: "QA & Test Automation Trainee",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "What is the difference between Smoke Testing, Sanity Testing, and Regression Testing during a release cycle?",
    whyAsked:
      "Tests core QA terminology and knowing which test suite to run when.",
    expectedConcepts: [
      "Smoke testing verifies critical core paths work after a new build (build verification)",
      "Sanity testing is a focused check on a specific bug fix or changed feature",
      "Regression testing checks existing features to ensure new changes didn't break anything",
    ],
    rubricKeywords: [
      "smoke",
      "sanity",
      "regression",
      "build",
      "critical",
      "fix",
      "existing",
      "break",
    ],
    idealOutline:
      "Smoke testing checks major build health broadly, sanity testing verifies a targeted fix or change works, and regression testing re-verifies existing functionality was not broken by recent edits.",
    defaultFollowUp:
      "Why would you automate regression tests before automating one-off exploratory checks?",
  },
  {
    id: "qa-4",
    roleId: "qa-engineer",
    roleLabel: "QA & Test Automation Trainee",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "When testing a REST API endpoint manually or with an automated test, what aspects do you verify beyond checking that the HTTP status is 200?",
    whyAsked:
      "Ensures QA candidates inspect response contracts, persistence, and error handling—not just status codes.",
    expectedConcepts: [
      "Response JSON schema, field types, and required values",
      "Side effects / persistence (e.g., GET confirms POST actually saved correctly)",
      "Error responses (400/401/403/404) for invalid or unauthorized payloads",
      "Response headers (Content-Type) and reasonable latency",
    ],
    rubricKeywords: [
      "schema",
      "payload",
      "type",
      "error",
      "400",
      "persist",
      "header",
      "latency",
    ],
    idealOutline:
      "Verify JSON structure and field types, assert actual business values, confirm database/state persistence on follow-up reads, test negative 4xx error paths, and check headers and response times.",
    defaultFollowUp:
      "Why are brittle UI tests more likely to flake than API-level integration tests?",
  },

  // 6. Cloud & DevOps Trainee (4)
  {
    id: "cd-1",
    roleId: "cloud-devops-trainee",
    roleLabel: "Cloud & DevOps Trainee",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "Explain the difference between a Docker image and a Docker container, and why teams use containers instead of 'it works on my machine' setups.",
    whyAsked:
      "Core containerization concept expected in junior DevOps and cloud interviews.",
    expectedConcepts: [
      "A Docker image is an immutable, packaged blueprint containing code, runtime, and dependencies",
      "A Docker container is a running instance created from an image",
      "Multiple containers can run from one image consistently across dev, CI, and production",
    ],
    rubricKeywords: [
      "image",
      "container",
      "template",
      "instance",
      "running",
      "dependencies",
      "consistent",
      "environment",
    ],
    idealOutline:
      "An image is the read-only blueprint bundling the app and dependencies, while a container is a live running instance of that image—guaranteeing consistent behavior across laptops, CI, and servers.",
    defaultFollowUp:
      "What happens to files written inside a container's writable layer when that container is removed?",
  },
  {
    id: "cd-2",
    roleId: "cloud-devops-trainee",
    roleLabel: "Cloud & DevOps Trainee",
    category: "Role Technical",
    difficulty: "Beginner",
    question:
      "On a Linux server, a web service fails to start or cannot be reached on port 3000. Which CLI commands and checks would you run to diagnose it?",
    whyAsked:
      "Tests practical Linux troubleshooting instead of memorizing theory.",
    expectedConcepts: [
      "Check process status and port bindings (ps, ss -tulpn / lsof, systemctl status)",
      "Inspect service logs (journalctl, application logs)",
      "Check local connectivity (curl localhost:3000) and firewall/security group rules",
      "Verify file permissions and missing environment variables",
    ],
    rubricKeywords: [
      "logs",
      "port",
      "process",
      "ps",
      "ss",
      "curl",
      "firewall",
      "permission",
      "env",
    ],
    idealOutline:
      "Check if the process is running (ps/systemctl), inspect logs (journalctl) for startup/env errors, check port binding (ss -tulpn), test locally with curl, and verify firewall/security group rules.",
    defaultFollowUp:
      "If curl localhost:3000 works inside the server but fails from outside, what are the top two causes?",
  },
  {
    id: "cd-3",
    roleId: "cloud-devops-trainee",
    roleLabel: "Cloud & DevOps Trainee",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "What steps belong in a basic Continuous Integration (CI) pipeline for a pull request before code is merged into main?",
    whyAsked:
      "Evaluates understanding of automated quality gates in modern delivery.",
    expectedConcepts: [
      "Clean dependency installation (e.g., npm ci) in an isolated runner",
      "Static checks: linter and TypeScript / compiler checks",
      "Automated unit/integration tests and production build verification",
      "Block merge on failures and never print secrets in CI logs",
    ],
    rubricKeywords: [
      "lint",
      "test",
      "build",
      "merge",
      "pull",
      "automate",
      "secret",
      "fail",
    ],
    idealOutline:
      "Install locked dependencies cleanly, run linting and type checks, execute automated tests, run a full production build, and block merging if any check fails—without exposing secrets in logs.",
    defaultFollowUp:
      "Why is `npm ci` preferred over `npm install` inside CI pipelines?",
  },
  {
    id: "cd-4",
    roleId: "cloud-devops-trainee",
    roleLabel: "Cloud & DevOps Trainee",
    category: "Role Technical",
    difficulty: "Intermediate",
    question:
      "Why do we configure apps using environment variables rather than hardcoding URLs or API keys, and what goes wrong if you bake `.env` secrets into a Docker image?",
    whyAsked:
      "Tests configuration management and container security fundamentals.",
    expectedConcepts: [
      "Same build artifact can run across dev, staging, and prod with different config",
      "Baking secrets into a Docker image embeds them in image layers anyone with pull access can inspect",
      "Inject secrets at runtime via platform secret managers or runtime env configuration",
    ],
    rubricKeywords: [
      "staging",
      "production",
      "layer",
      "image",
      "runtime",
      "secret",
      "hardcode",
      "build",
    ],
    idealOutline:
      "Environment variables decouple config from code so one artifact works across environments. Baking .env into an image exposes secrets inside image layers, so secrets must be injected securely at runtime.",
    defaultFollowUp:
      "How does a `.dockerignore` file help protect local secrets during builds?",
  },

  // 7. HR & Behavioral (6)
  {
    id: "hr-mock-1",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Tell me about a project or coursework assignment where something broke close to the deadline. How did you handle it?",
    whyAsked:
      "Tests composure, debugging ownership, and structured STAR storytelling.",
    expectedConcepts: [
      "Clear Situation and Task context without blaming teammates",
      "Concrete Actions taken to isolate the bug and prioritize a safe fix",
      "Measurable or clear Result and lesson learned",
    ],
    rubricKeywords: [
      "situation",
      "task",
      "action",
      "result",
      "deadline",
      "debug",
      "fixed",
      "learned",
    ],
    idealOutline:
      "Use STAR: briefly set the project context and deadline, describe the exact steps you took to diagnose and fix the failure, and close with the final outcome and preventive habit you adopted.",
    defaultFollowUp:
      "If you faced that same situation again today, what would you do differently earlier in the project?",
  },
  {
    id: "hr-mock-2",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Describe a time you had to learn an unfamiliar technology or concept quickly. What was your process?",
    whyAsked:
      "Freshers are hired largely for how efficiently they learn on the job.",
    expectedConcepts: [
      "Specific unfamiliar tool/topic and goal",
      "Structured learning steps (official docs, small prototype, verifying assumptions)",
      "Successful application in a real task or project",
    ],
    rubricKeywords: [
      "docs",
      "documentation",
      "prototype",
      "example",
      "built",
      "tested",
      "learned",
      "result",
    ],
    idealOutline:
      "Name the tool and why you needed it, explain how you read official docs and built a small working test before integrating it, and share what shipped as a result.",
    defaultFollowUp:
      "How do you verify you truly understood a new concept rather than just copying snippets?",
  },
  {
    id: "hr-mock-3",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Tell me about a disagreement or difference of opinion in a team or lab project. How did you resolve it constructively?",
    whyAsked:
      "Evaluates collaboration maturity, empathy, and evidence-based communication.",
    expectedConcepts: [
      "Described the technical or task disagreement objectively and respectfully",
      "Listened to the teammate's viewpoint and compared pros/cons using facts",
      "Reached an agreed compromise or decision and delivered the project smoothly",
    ],
    rubricKeywords: [
      "team",
      "listen",
      "perspective",
      "pros",
      "tradeoff",
      "agreed",
      "compromise",
      "result",
    ],
    idealOutline:
      "Frame the disagreement neutrally around the technical goal, explain how you heard your teammate's reasoning and tested or compared tradeoffs objectively, and share the collaborative outcome.",
    defaultFollowUp:
      "What would you do if a teammate remained unconvinced even after discussing tradeoffs?",
  },
  {
    id: "hr-mock-4",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "What technical skill are you still improving right now, and what concrete steps are you taking to strengthen it?",
    whyAsked:
      "Checks honest self-awareness and consistent self-improvement habits.",
    expectedConcepts: [
      "Honest, specific growth area (not a disguised brag)",
      "Concrete weekly practice plan (building, practicing, reviewing)",
      "Observable progress made so far",
    ],
    rubricKeywords: [
      "improve",
      "practice",
      "weekly",
      "project",
      "gap",
      "learning",
      "progress",
      "goal",
    ],
    idealOutline:
      "Pick one genuine area (like SQL optimization, testing, or DSA edge cases), explain how you practice it consistently each week, and mention one recent improvement you noticed.",
    defaultFollowUp:
      "How will improving that skill make you more effective in your first 90 days on the job?",
  },
  {
    id: "hr-mock-5",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Intermediate",
    question:
      "Walk me through your best college or personal project: why did you build it, what was your exact role, and what would you improve next?",
    whyAsked:
      "Recruiters probe ownership, depth of understanding, and engineering reflection.",
    expectedConcepts: [
      "Clear 1-sentence problem statement and target user",
      "Specific personal contributions rather than vague 'we built'",
      "Honest reflection on one limitation or next improvement",
    ],
    rubricKeywords: [
      "problem",
      "built",
      "my role",
      "i ",
      "challenge",
      "improve",
      "next",
      "test",
    ],
    idealOutline:
      "Summarize the user problem, highlight the exact features/modules you personally implemented, mention one technical tradeoff you handled, and share a realistic next improvement.",
    defaultFollowUp:
      "If 1,000 students used that project tomorrow, what part do you think would break or slow down first?",
  },
  {
    id: "hr-mock-6",
    roleId: "hr-behavioral",
    roleLabel: "HR & Behavioral",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Why are you interested in this entry-level role, and what kind of team environment helps you do your best work?",
    whyAsked:
      "Tests motivation, role alignment, and realistic expectations as a fresher.",
    expectedConcepts: [
      "Connects personal strengths/projects to the target role's daily work",
      "Shows eagerness for mentorship, code reviews, and steady learning",
      "Avoids generic buzzwords",
    ],
    rubricKeywords: [
      "role",
      "enjoy",
      "project",
      "learn",
      "feedback",
      "review",
      "mentor",
      "contribute",
    ],
    idealOutline:
      "Connect what you enjoy building to the role's core responsibilities, reference a relevant project, and mention valuing clear feedback, code reviews, and collaborative problem-solving.",
    defaultFollowUp:
      "What questions would you ask an interviewer at the end of a real interview for this role?",
  },
];

export function getRoleMeta(roleId: MockInterviewRoleId) {
  return (
    MOCK_INTERVIEW_ROLES.find((role) => role.id === roleId) ??
    MOCK_INTERVIEW_ROLES[0]
  );
}

export function getQuestionById(
  questionId: string
): MockInterviewQuestion | undefined {
  return MOCK_INTERVIEW_QUESTIONS.find((q) => q.id === questionId);
}

export type MockDifficultyPreference = "Mixed" | "Beginner" | "Intermediate";

/**
 * Selects a balanced deterministic set of role-technical and HR questions
 * for a mock interview session without requiring any API call.
 */
export function selectMockInterviewQuestions(
  roleId: MockInterviewRoleId,
  count: 3 | 5,
  difficulty: MockDifficultyPreference = "Mixed"
): MockInterviewQuestion[] {
  const roleQuestions = MOCK_INTERVIEW_QUESTIONS.filter(
    (q) => q.roleId === roleId
  );
  const hrQuestions = MOCK_INTERVIEW_QUESTIONS.filter(
    (q) => q.roleId === "hr-behavioral"
  );

  if (difficulty === "Beginner") {
    const beginnerRole = roleQuestions.filter(
      (q) => q.difficulty === "Beginner"
    );
    const beginnerHr = hrQuestions.filter((q) => q.difficulty === "Beginner");
    if (count === 3) {
      return [...beginnerRole.slice(0, 2), ...beginnerHr.slice(0, 1)];
    }
    return [...beginnerRole.slice(0, 2), ...beginnerHr.slice(0, 3)];
  }

  if (difficulty === "Intermediate") {
    const interRole = roleQuestions.filter(
      (q) => q.difficulty === "Intermediate"
    );
    const beginnerRole = roleQuestions.filter(
      (q) => q.difficulty === "Beginner"
    );
    const interHr = hrQuestions.filter((q) => q.difficulty === "Intermediate");
    const fallbackHr = hrQuestions.filter((q) => q.difficulty === "Beginner");
    const hrPick = interHr.length > 0 ? interHr[0] : fallbackHr[0];

    if (count === 3) {
      return [...interRole.slice(0, 2), ...(hrPick ? [hrPick] : [])];
    }
    return [
      ...interRole.slice(0, 2),
      ...beginnerRole.slice(0, 2),
      ...(hrPick ? [hrPick] : []),
    ];
  }

  if (count === 3) {
    return [...roleQuestions.slice(0, 2), ...hrQuestions.slice(0, 1)];
  }

  return [...roleQuestions.slice(0, 4), ...hrQuestions.slice(0, 1)];
}
