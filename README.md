# JobReady

**Your Career. Your Skills. Your Future.**

JobReady is a free, zero-budget (`₹0`) student career preparation workspace built with Next.js, TypeScript, Tailwind CSS, and the Google Gemini Developer API Free Tier. It helps **B.Tech students, BSc Computer Science students, and fresh graduates** organize their placement preparation—from resume checks and career exploration to DSA tracking, AI-assisted coaching, mock interviews, portfolio building, and public GitHub profile analysis—without requiring logins, subscriptions, or paid services.

---

## Table of Contents

- [Target Audience](#target-audience)
- [Implemented Features (Phases 1–4)](#implemented-features-phases-14)
- [Technology Stack](#technology-stack)
- [Project Folder Structure](#project-folder-structure)
- [Local Setup on Windows](#local-setup-on-windows)
- [Gemini API Configuration (`.env.local`)](#gemini-api-configuration-envlocal)
- [Verification Commands](#verification-commands)
- [Data Persistence (`localStorage`)](#data-persistence-localstorage)
- [Privacy & Security Notes](#privacy--security-notes)
- [Current Limitations](#current-limitations)
- [Future Development Roadmap (Planned)](#future-development-roadmap-planned)

---

## Target Audience

JobReady is designed specifically for entry-level learners preparing for internships and campus or off-campus technical placements:
- **B.Tech Students**
- **BSc Computer Science Students**
- **Fresh Graduates**

---

## Implemented Features (Phases 1–4)

> **Scope Note:** All features listed below are genuinely implemented in this repository. Planned features (such as user accounts and cloud storage) are listed separately under [Future Development Roadmap (Planned)](#future-development-roadmap-planned).

### Phase 1 — Landing Page (`/`)
- Responsive landing page introducing JobReady's workflow, target student tracks, feature overview, and sample dashboard preview.
- Clear entry points into `/workspace` and an honest **Login** modal noting that user accounts are planned for a later phase.

### Phase 2 — Student Workspace Core (`/workspace`)
- **Student Dashboard (`/workspace`):** Local student profile form (`displayName`, degree track, academic stage, target career role, weekly study hours), profile completion tracker, Phase 2 overall preparation summary, recent activity feed, and progress reset confirmation.
- **Resume Analyzer (`/workspace/resume`):** Deterministic, rule-based resume structure and keyword scorer (`0–100`) with section checks, action-verb/metric detection, role keyword gaps, and a one-click sample student resume.
- **Career Path Finder (`/workspace/career-paths`):** Interest and skill selector that ranks 6 curated entry-level tech tracks (`Junior Full-Stack Developer`, `Junior Frontend Developer`, `Junior Backend / API Developer`, `Junior Data & SQL Analyst`, `QA & Test Automation Trainee`, and `Cloud & DevOps Trainee`).
- **Skill Gap Analyzer (`/workspace/skill-gaps`):** Compares known and completed skills against prioritized role checklists (`High`, `Medium`, `Foundational`) with study tips and readiness progress.
- **Interview Preparation (`/workspace/interviews`):** 10 categorized technical and HR practice questions across 5 categories with revealable answer outlines, confidence ratings (`Confident`, `Needs Review`), and locally saved notes.

### Phase 3 — Conversational AI Copilot (`/workspace/copilot`)
- Full-height conversational interface with an optional distraction-free **Full Screen** toggle (`Esc` to exit).
- Server-side integration via `POST /api/copilot` using `@google/genai` (`gemini-4-hydrogen` primary model, with a single controlled fallback to `gemini-3.5-flash-lite` only on temporary `5xx`/timeout errors).
- Suggested starter prompts for career guidance, resume improvement, skill gaps, projects, and interview preparation.
- Optional **Workspace Context** toggle (**OFF by default**) sharing only non-identifying track, skills, and rule-based metrics.
- Copy-response controls, clear-conversation confirmation, loading/stop controls, and explicit `429` quota cooldown handling (never fabricating AI responses when the API fails).

### Phase 4 — Career Readiness Suite
- **Stage 1 — Coding Practice / DSA Tracker (`/workspace/coding`):**
  - 35 beginner-friendly placement DSA problems (5 per topic, `Easy` and `Medium`) across 7 topics: *Arrays & Strings*, *Hashing & Frequency Maps*, *Two Pointers & Sliding Window*, *Stack & Queue*, *Searching & Sorting*, *Recursion & Linked Lists*, and *Trees Basics*.
  - Includes problem statements, example I/O, pattern labels, expandable step-by-step hints, target time/space complexity, `Solved` / `Needs Review` / `Not Started` statuses, search/filter controls, and auto-saved personal approach notes.
  - *Note:* Tracks problem progress and notes offline; it does not compile or execute code.
- **Stage 2 — Mock Interviews (`/workspace/mock-interviews`):**
  - Role-based 3- or 5-question interview sessions across all 6 career tracks plus HR & Behavioral (30 curated questions total), with difficulty focus (`Mixed`, `Beginner`, `Intermediate`) and one question at a time.
  - Evaluates answers via `POST /api/mock-interview` for structured feedback on **Correctness**, **Clarity**, **Completeness**, **Strengths**, **Missing Concepts**, **Improvement Tip**, and an optional self-reflection **Follow-Up Question** (no extra Gemini calls for follow-ups).
  - Automatically switches to a transparent offline **`Local Rubric Check — Not AI`** fallback when Gemini is unavailable or quota is exhausted, and saves completed session history for review.
- **Stage 3 — Portfolio Builder (`/workspace/portfolio`):**
  - Editable student portfolio covering profile, headline, bio, contact links, projects, education, skills, and achievements, with add/edit/delete/reorder controls and 3 preview themes.
  - Optional read-only **Import from Workspace** action (never modifies original workspace data).
  - Live responsive preview and local-only exports: **Standalone HTML**, **Markdown**, **JSON**, and **Print / Save as PDF**.
- **Stage 4 — GitHub Analyzer (`/workspace/github`):**
  - Inspects public GitHub profiles and up to 30 most recently updated public owned repositories via `POST /api/github` using two serial unauthenticated GitHub REST API requests.
  - Displays primary language breakdown (strictly from GitHub's returned `language` field), repository metadata counts, and deterministic metadata improvement tips.
  - Includes an explicit, non-destructive import panel to send selected repositories and detected languages into the Portfolio Builder without overwriting existing edits without confirmation.

---

## Technology Stack

- **Framework:** Next.js `16.5.1` (App Router + Turbopack, `cacheComponents: true`)
- **UI Library:** React `19.3.1`
- **Language:** TypeScript `^5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), Geist & Geist Mono (`next/font/google`)
- **AI Integration:** `@google/genai` `^3.11.1` (Gemini Developer API Free Tier)
- **External Public Data:** Unauthenticated GitHub REST API (`api.github.com`)
- **Linting:** ESLint `^10` (`eslint-config-next/core-web-vitals` + `eslint-config-next/typescript`)
- **Persistence:** Browser `localStorage` (no backend database)

---

## Project Folder Structure

```text
jobready/
├── .env.local                      # Local server secrets (ignored by Git, not committed)
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── copilot/route.ts           # Gemini AI Copilot server route
    │   │   ├── github/route.ts            # Public GitHub REST proxy + rate-limit cache
    │   │   └── mock-interview/route.ts    # Gemini Mock Interview structured grading route
    │   ├── workspace/
    │   │   ├── career-paths/page.tsx      # /workspace/career-paths
    │   │   ├── coding/page.tsx            # /workspace/coding
    │   │   ├── copilot/page.tsx           # /workspace/copilot
    │   │   ├── github/page.tsx            # /workspace/github
    │   │   ├── interviews/page.tsx        # /workspace/interviews
    │   │   ├── mock-interviews/page.tsx   # /workspace/mock-interviews
    │   │   ├── portfolio/page.tsx         # /workspace/portfolio
    │   │   ├── resume/page.tsx            # /workspace/resume
    │   │   ├── skill-gaps/page.tsx        # /workspace/skill-gaps
    │   │   ├── error.tsx
    │   │   ├── layout.tsx
    │   │   ├── loading.tsx
    │   │   └── page.tsx                   # /workspace
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                       # / (Landing page)
    ├── components/
    │   ├── workspace/                     # Client components for all workspace tools
    │   ├── Icons.tsx
    │   └── ...                            # Landing page section components
    ├── data/
    │   ├── career-data.ts                 # Sample roles, skills, resume, interview bank
    │   ├── coding-data.ts                 # 7 DSA topics, 35 Easy/Medium problems
    │   ├── landing.ts                     # Landing page copy & sample preview items
    │   └── mock-interview-data.ts         # 6 role banks + HR questions + rubric keywords
    ├── lib/
    │   ├── coding-storage.ts              # jobready_coding_practice_v1
    │   ├── copilot-storage.ts             # jobready_copilot_history_v1
    │   ├── github-analyzer.ts             # Username validation, language & metadata tips
    │   ├── github-storage.ts              # jobready_github_analyzer_v1
    │   ├── mock-interview-fallback.ts     # Offline "Local Rubric Check — Not AI"
    │   ├── mock-interview-storage.ts      # jobready_mock_interviews_v1
    │   ├── portfolio-export.ts            # Escaped HTML, Markdown, JSON & print helpers
    │   ├── portfolio-storage.ts           # jobready_portfolio_v1 + HTTP/HTTPS validation
    │   ├── resume-analyzer.ts             # Deterministic rule-based resume scorer
    │   └── workspace-storage.ts           # jobready_student_workspace_v1
    └── types/
        ├── coding.ts
        ├── github.ts
        ├── mock-interview.ts
        ├── portfolio.ts
        └── workspace.ts
```

---

## Local Setup on Windows

### Prerequisites
- **Node.js 20+** (required by `@google/genai` and Next.js 16)
- **npm** (use `npm.cmd` and `npx.cmd` in Windows PowerShell if `.ps1` script execution is restricted)
- A free **Google AI Studio API Key** (optional for offline tools, required for AI Copilot and Gemini-graded Mock Interviews)

### Steps

1. Clone the repository and open the project directory:

   ```powershell
   git clone https://github.com/Samridh9024/jobready.git
   cd jobready
   ```

2. Install dependencies:

   ```powershell
   npm.cmd install
   ```

3. Create `.env.local` in the project root (see [Gemini API Configuration](#gemini-api-configuration-envlocal)).

4. Start the local development server:

   ```powershell
   npm.cmd run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser, or go directly to [http://localhost:3000/workspace](http://localhost:3000/workspace).

---

## Gemini API Configuration (`.env.local`)

Create a `.env.local` file in the root directory (`jobready/.env.local`) with your Google AI Studio API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

> **Security Warning — Never Commit Secrets:**
> - **Never** commit `.env.local`, API keys, tokens, or passwords to Git or GitHub.
> - `.gitignore` excludes `.env*` files by default—keep it that way.
> - **Never** prefix secret keys with `NEXT_PUBLIC_`. `GEMINI_API_KEY` is read exclusively in server-side Route Handlers (`/api/copilot` and `/api/mock-interview`) and is never sent to the browser.

### Gemini Free Tier Usage Limits

- **Not Unlimited:** The Gemini Developer API Free Tier is subject to per-project **Requests Per Minute (RPM)**, **Tokens Per Minute (TPM)**, and **Requests Per Day (RPD)** limits enforced by Google AI Studio, and model availability or limits can change over time.
- **No Paid Billing Fallback:** JobReady is designed for a strict `₹0` budget without Cloud Billing enabled. When free-tier quotas are reached (`HTTP 429`), requests stop safely without incurring charges:
  - **AI Copilot** shows a cooldown notice and preserves your conversation without fabricating replies.
  - **Mock Interviews** transparently switches to the offline **`Local Rubric Check — Not AI`** evaluator so you can still complete your practice session.
- Check your active project quotas anytime in [Google AI Studio Rate Limits](https://aistudio.google.com/rate-limit).

---

## Verification Commands

Run these commands from the project root in Windows PowerShell to verify code quality, types, and the production build:

```powershell
# Run ESLint checks
npm.cmd run lint

# Run TypeScript type checking
npx.cmd tsc --noEmit

# Build the production Next.js bundle
npm.cmd run build
```

To run the production build locally after `npm.cmd run build`:

```powershell
npm.cmd run start
```

---

## Data Persistence (`localStorage`)

All user data is stored client-side in browser `localStorage` across six isolated, schema-validated keys:

| Storage Key | Module | Stored Data |
| :--- | :--- | :--- |
| `jobready_student_workspace_v1` | Core Workspace | Student profile, resume draft/score, career finder choices, skill gaps, interview prep notes, recent activity |
| `jobready_copilot_history_v1` | AI Copilot | Local chat messages (up to 40 messages) |
| `jobready_coding_practice_v1` | Coding Practice | Problem statuses (`solved`, `needs-review`) and approach notes across 35 DSA items |
| `jobready_mock_interviews_v1` | Mock Interviews | Active session progress and up to 15 completed mock interview sessions |
| `jobready_portfolio_v1` | Portfolio Builder | Portfolio profile, theme, links, skills, projects, education, and achievements |
| `jobready_github_analyzer_v1` | GitHub Analyzer | Last analyzed GitHub username and cached public repository analysis |

### Limitations of `localStorage` Persistence
- Data is tied to a **single browser on a single device**—clearing browser site data removes saved progress, and progress does not sync across devices.
- Private/incognito windows or strict browser privacy settings may restrict `localStorage`; each module detects this and displays a warning banner instead of crashing.

---

## Privacy & Security Notes

- **Google Free Tier Data Policy:** Under Google AI Studio Free Tier terms, prompts and responses sent to Gemini may be reviewed and used by Google to improve its products. Do not paste sensitive personal information (phone numbers, home addresses, government IDs, or passwords) into AI prompts or mock interview answers.
- **PII Minimization:** `/api/copilot` and `/api/mock-interview` never receive `displayName` or raw resume text from workspace context, and server-side regex scrubbing redacts email addresses and phone-like strings before calling Gemini. Copilot Workspace Context sharing is **OFF by default**.
- **Public GitHub Data Only:** `/api/github` uses unauthenticated public GitHub REST calls (`api.github.com`), strictly validates usernames (`parseGitHubUsername`) to prevent SSRF, respects `x-ratelimit-remaining` / `x-ratelimit-reset` headers without retrying repeatedly, and never asks for GitHub Personal Access Tokens.
- **Portfolio Export Safety:** Generated standalone HTML escapes all user-entered text (`escapeHtml`) and validates all contact/project URLs to permit `http://` and `https://` links only (`sanitizeHttpUrl`).

---

## Current Limitations

- **No Authentication or Cloud Database:** Student accounts, sign-in, and cross-device sync are not implemented yet (the Landing Page `Login` button displays a notice explaining this).
- **Offline DSA Tracker Only:** Coding Practice tracks problem completion, hints, complexities, and notes—it does not include an online compiler, code runner, or automated test judge.
- **Local Portfolio Downloads Only:** Portfolio Builder generates downloadable `.html`, `.md`, `.json`, and printable PDF files locally; it does not host or publish a live public URL.
- **Public GitHub Scope & Rate Limits:** GitHub Analyzer inspects public owned repositories only (up to 30 most recently updated) using GitHub's unauthenticated per-IP rate limit (60 requests/hour per IP, mitigated by a 10-minute server cache and `localStorage` caching).
- **Main-Question Mock Grading Only:** Mock Interview follow-up questions are displayed for self-reflection only and do not trigger extra Gemini API requests.
- **Not Yet Deployed to Production Hosting:** Production deployment configuration and hosted environment setup are pending.

---

## Future Development Roadmap (Planned)

The following items are **planned** and **not yet implemented**:

1. **Authentication & Student Accounts:** Optional sign-in so students can access their progress across devices.
2. **Cloud Database Persistence:** Secure backend storage complementing or replacing browser-only `localStorage`.
3. **Production Deployment:** Hosting setup with environment variable management and verified production URLs.
4. **Unified Dashboard Progress:** Incorporating Phase 4 progress metrics (Coding Practice, Mock Interviews, Portfolio, GitHub) into the main Dashboard overview.
