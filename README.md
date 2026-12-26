# JobReady

**Your Career. Your Skills. Your Future.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini API](https://img.shields.io/badge/Gemini_API-Free_Tier-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel_Hobby-000000?logo=vercel&logoColor=white)](https://jobready-mu.vercel.app/)

JobReady is a free (`₹0` budget) student career development and placement preparation workspace built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, and the **Google Gemini Developer API Free Tier**. Designed specifically for **B.Tech CSE students, BSc Computer Science students, and fresh graduates**, it unifies career guidance, resume checks, DSA tracking, AI-assisted mock interviews, portfolio building, GitHub analysis, application tracking, scam detection, and curated free learning roadmaps in one responsive browser workspace.

**Live Demo:** [https://jobready-mu.vercel.app/](https://jobready-mu.vercel.app/)  
**Repository:** [https://github.com/Samridh9024/jobready](https://github.com/Samridh9024/jobready)

---

## Table of Contents

- [Live Demo](#live-demo)
- [Overview & Target Audience](#overview--target-audience)
- [Implemented Features (Phases 1–5)](#implemented-features-phases-15)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Local Installation on Windows](#local-installation-on-windows)
- [Verification Commands](#verification-commands)
- [Security, Privacy & Free-Tier Limitations](#security-privacy--free-tier-limitations)
- [Honest Limitations](#honest-limitations)
- [Future Roadmap (Planned)](#future-roadmap-planned)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Acknowledgements](#acknowledgements)
- [Contributing](#contributing)

---

## Live Demo

Explore the deployed application on Vercel's free Hobby tier:  
**[https://jobready-mu.vercel.app/](https://jobready-mu.vercel.app/)**

- Landing page: `https://jobready-mu.vercel.app/`
- Student Workspace: `https://jobready-mu.vercel.app/workspace`

---

## Overview & Target Audience

Many computer science undergraduates graduate with coursework experience but lack a single structured system to check their resumes, identify role-specific skill gaps, practice interviews, track DSA progress, verify job postings, and organize applications. JobReady brings these workflows together without logins, paywalls, or paid third-party services.

**Built for:**
- **B.Tech CSE Students** preparing for internships and campus/off-campus placements
- **BSc Computer Science Students** building practical portfolios and foundational interview readiness
- **Fresh Graduates** organizing job applications, eligibility checks, and study roadmaps

---

## Implemented Features (Phases 1–5)

> **Transparency Note:** Every tool below clearly states whether it uses **Gemini AI**, the **public GitHub REST API**, **deterministic rule-based logic**, or **local browser tracking**.

| # | Feature | Route | Engine / Mode |
|---:|---|---|---|
| 1 | **Student Dashboard** | `/workspace` | Local Workspace State |
| 2 | **AI Career Copilot** | `/workspace/copilot` | AI-Powered (Gemini Free Tier) |
| 3 | **Rule-Based Resume Analyzer** | `/workspace/resume` | Rule-Based (No AI) |
| 4 | **Career Path Finder** | `/workspace/career-paths` | Sample Career Data & Matching |
| 5 | **Skill Gap Analyzer** | `/workspace/skill-gaps` | Sample Checklists & Local Progress |
| 6 | **Coding Practice / DSA Tracker** | `/workspace/coding` | Local Tracker (No Code Runner) |
| 7 | **AI Mock Interviews** *(+ Prep Bank)* | `/workspace/mock-interviews` *(`/workspace/interviews`)* | AI-Powered + Offline Rubric Fallback |
| 8 | **Portfolio Builder** | `/workspace/portfolio` | Local Editor & File Exports |
| 9 | **GitHub Analyzer** | `/workspace/github` | Unauthenticated Public GitHub API |
| 10 | **Placement Readiness Tracker** | `/workspace/placement-readiness` | Deterministic Weighted Calculator |
| 11 | **Job Application Tracker** | `/workspace/applications` | Local CRUD & Calendar Deadlines |
| 12 | **Job Eligibility Checker** | `/workspace/eligibility` | Deterministic Rule-Based Matching |
| 13 | **Job Scam Detector** | `/workspace/scam-detector` | Deterministic Local Rules & Scrubbing |
| 14 | **Learning Roadmap & Resource Hub** | `/workspace/learning` | Curated Roadmaps & Free Links |

### Feature Details

1. **Student Dashboard (`/workspace`):** Local student profile form (first name/nickname, degree track, academic stage, target career role, weekly study hours), profile completion indicator, Phase 2 progress summary, Quick Access cards for all workspace tools, recent activity feed, and two-step reset confirmation.
2. **AI Career Copilot (`/workspace/copilot`):** Full-height multi-turn conversational assistant (with optional distraction-free full-screen mode) connected to `/api/copilot`. Includes suggested career/resume/skill/project/interview prompts, copy/clear controls, an optional **Workspace Context** toggle (**OFF by default**), and explicit cooldown/error states without fabricating AI replies.
3. **Rule-Based Resume Analyzer (`/workspace/resume`):** Deterministic `0–100` resume check across core sections (30 pts), general & target-role skills (25 pts), action verbs (20 pts), quantified outcomes (15 pts), and length/scannability (10 pts), plus a one-click sample student resume.
4. **Career Path Finder (`/workspace/career-paths`):** Ranks 6 sample entry-level tracks (*Junior Full-Stack Developer*, *Junior Frontend Developer*, *Junior Backend / API Developer*, *Junior Data & SQL Analyst*, *QA & Test Automation Trainee*, and *Cloud & DevOps Trainee*) based on selected interests and skills.
5. **Skill Gap Analyzer (`/workspace/skill-gaps`):** Compares known and completed skills against prioritized role requirements (`High`, `Medium`, `Foundational`) with study tips and role readiness progress.
6. **Coding Practice / DSA Tracker (`/workspace/coding`):** Tracks 35 beginner-friendly Easy/Medium placement DSA problems (5 per topic) across 7 topics (*Arrays & Strings*, *Hashing & Frequency Maps*, *Two Pointers & Sliding Window*, *Stack & Queue*, *Searching & Sorting*, *Recursion & Linked Lists*, and *Trees Basics*) with problem statements, example I/O, hints, target complexities, status toggles, filters, and auto-saved notes.
7. **AI Mock Interviews (`/workspace/mock-interviews`) & Interview Prep (`/workspace/interviews`):** Runs 3- or 5-question role-based sessions (30 curated questions across the 6 career tracks + HR/Behavioral) graded via `/api/mock-interview` on Correctness, Clarity, Completeness, Strengths, Missing Concepts, Improvement Tip, and a self-reflection Follow-Up Question. Automatically switches to an explicit **`Local Rubric Check — Not AI`** fallback when Gemini is unavailable or quota-limited. (`/workspace/interviews` separately provides a 10-question study bank with revealable answer guides and confidence tags.)
8. **Portfolio Builder (`/workspace/portfolio`):** Editable profile, headline, bio, contact links, skills, projects, education, and achievements with reorder controls, 3 themes, optional read-only Workspace Profile import, live responsive preview, and local downloads (**HTML**, **Markdown**, **JSON**, and **Print / Save as PDF**).
9. **GitHub Analyzer (`/workspace/github`):** Evaluates a public GitHub profile and up to 30 recently updated public owned repositories via `/api/github`, computing primary language stats strictly from GitHub's `language` field, metadata counts, improvement tips, and non-destructive import into Portfolio Builder.
10. **Placement Readiness Tracker (`/workspace/placement-readiness`):** Aggregates saved progress across 6 weighted pillars (*Profile & Target Role Skills* 20, *Resume Readiness* 20, *Coding & DSA Practice* 20, *Interview & Mock Practice* 20, *Portfolio Readiness* 10, *Public GitHub Presence* 10) into a `0–100` score, readiness band, expandable formula table, and prioritized Next Best Actions.
11. **Job Application Tracker (`/workspace/applications`):** Manages internship and full-time applications across 6 statuses (*Saved*, *Applied*, *Assessment*, *Interview*, *Offer*, *Rejected*) with status counts, local-date overdue/7-day deadline reminders, search/filter/sort controls, quick status updates, and expandable notes.
12. **Job Eligibility Checker (`/workspace/eligibility`):** Compares a separately stored student profile (degree, CGPA `0–10`, percentage `0–100`, graduation year, skills, experience months—with optional non-destructive workspace import) against saved job requirement profiles, distinguishing *Meets requirement*, *Does not meet requirement*, *Information missing*, and *Not specified by employer*.
13. **Job Scam Detector (`/workspace/scam-detector`):** Inspects pasted job descriptions, links, emails, and payment details locally across 6 warning categories (*Payment & Fee Requests*, *Unrealistic Promises*, *Sensitive Information Requests*, *Suspicious Communication*, *Suspicious Job Description Patterns*, *Suspicious Links*), classifies risk as *High*, *Medium*, or *Low Risk*, scrubs obvious OTP/PIN/password/CVV patterns before saving up to 20 history entries, and provides verification steps.
14. **Learning Roadmap & Resource Hub (`/workspace/learning`):** Provides 6 structured Beginner/Intermediate/Advanced role roadmaps (*Frontend*, *Backend*, *Full Stack*, *Python*, *Data Analyst*, *Java* — 66 ordered skills and 18 stage projects) alongside 39 genuinely free official docs, open courses, and interactive practice resources with search, filters, and bookmarks.

---

## Technology Stack

Verified directly against `package.json` and `tsconfig.json`:

| Layer | Technology | Version / Configuration |
|---|---|---|
| Framework | Next.js (App Router + Turbopack) | `16.5.1` (`cacheComponents: true`, `partialPrefetching: true`) |
| UI Library | React & React DOM | `19.3.1` |
| Language | TypeScript | `^5` (`strict: true`) |
| Styling & Fonts | Tailwind CSS & `@tailwindcss/turbopack`, Geist / Geist Mono (`next/font/google`) | `4.3.3` |
| AI SDK | `@google/genai` | `^3.11.1` (Gemini Developer API Free Tier) |
| External Public API | GitHub REST API (`api.github.com`) | Unauthenticated (`X-GitHub-Api-Version: 2022-11-28`) |
| Linting | ESLint + `eslint-config-next` | `^10` / `16.5.1` |
| Client Persistence | Browser `localStorage` | 10 isolated, schema-validated keys |
| Hosting Target | Vercel (Hobby free tier) | [https://jobready-mu.vercel.app/](https://jobready-mu.vercel.app/) |

---

## Architecture

- **Next.js App Router & Hydration Safety:**
  - `src/app/page.tsx` renders the public marketing landing page; `src/app/workspace/layout.tsx` wraps all 15 `/workspace/*` routes with `WorkspaceProvider` (`useSyncExternalStore`) and `WorkspaceShell`, gating client rendering on `isHydrated` to avoid SSR/client hydration mismatches.
  - All 22 app routes build as static HTML shells (`○`), while the 3 backend endpoints run as dynamic Node.js Route Handlers (`ƒ`).
- **Server-Side Gemini Integration (`/api/copilot`, `/api/mock-interview`):**
  - Reads `GEMINI_API_KEY` exclusively on the server via `process.env.GEMINI_API_KEY?.trim()`.
  - Enforces `application/json`, payload size caps (`32 KB` / `16 KB`), per-client in-memory rate limits (`5` requests/minute), `AbortController` timeouts (`20s` primary on `gemini-4-hydrogen`, single `12s` fallback to `gemini-3.5-flash-lite` only on timeouts or `5xx`/temporary availability errors—never retrying `429` quota or `4xx` errors), and `Cache-Control: no-store`.
- **Public GitHub REST Integration (`/api/github`):**
  - Validates usernames strictly (`parseGitHubUsername`) to block arbitrary URL fetching, performs at most 2 serial `GET` requests per uncached lookup (profile + up to 30 owned public repos), respects `x-ratelimit-remaining` / `x-ratelimit-reset`, and uses a 10-minute in-memory server cache alongside client caching.
- **Client-Side `localStorage` Persistence (10 Isolated Keys):**
  - `jobready_student_workspace_v1`, `jobready_copilot_history_v1`, `jobready_coding_practice_v1`, `jobready_mock_interviews_v1`, `jobready_portfolio_v1`, `jobready_github_analyzer_v1`, `jobready_applications_v1`, `jobready_eligibility_v1`, `jobready_scam_detector_v1`, and `jobready_learning_v1`.
  - Every loader guards `typeof window === "undefined"`, validates schemas defensively on read, bounds item counts/lengths, and returns `storageAvailable` so restricted-storage windows show a warning banner instead of failing.

---

## Screenshots

No screenshot image files are currently included in `public/` (only starter SVG icons reside there).  
To view the live interface across desktop and mobile, visit the deployed application:  
**[https://jobready-mu.vercel.app/](https://jobready-mu.vercel.app/)**

---

## Local Installation on Windows

### Prerequisites
- **Node.js 20+** (verified on `v24.15.0`)
- **npm** (`npm.cmd` and `npx.cmd` are recommended in Windows PowerShell when `.ps1` execution policies are restricted)
- A free **Google AI Studio API Key** (required only for AI Copilot and Gemini-graded Mock Interviews; all local tools work without it)

### Setup Steps

1. Clone the repository and open the project directory:

   ```powershell
   git clone https://github.com/Samridh9024/jobready.git
   cd jobready
   ```

2. Install dependencies:

   ```powershell
   npm.cmd install
   ```

3. Create `.env.local` in the project root (`jobready/.env.local`) and add your free-tier Gemini API key:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. Start the local development server:

   ```powershell
   npm.cmd run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser (or open [http://localhost:3000/workspace](http://localhost:3000/workspace) directly).

---

## Verification Commands

Run lint, TypeScript checks, and the production build in Windows PowerShell:

```powershell
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
```

To preview the production build locally after `npm.cmd run build`:

```powershell
npm.cmd run start
```

---

## Security, Privacy & Free-Tier Limitations

- **API Key Protection:** `GEMINI_API_KEY` is never prefixed with `NEXT_PUBLIC_`, never returned in HTTP responses, and never logged. `.gitignore` excludes `.env*` files. Never commit `.env.local`, keys, tokens, or passwords to Git.
- **Google Free Tier Data Notice:** Prompts sent through Google AI Studio Free Tier may be reviewed or used by Google under its free-tier terms. Users are warned in the UI not to paste phone numbers, addresses, government IDs, or passwords. `/api/copilot` and `/api/mock-interview` exclude `displayName` and raw resumes and apply server-side email/phone scrubbing (`scrubPii`). Copilot workspace context sharing starts **OFF** by default.
- **Scam Detector Scrubbing & XSS Hygiene:** `scam-detector-storage.ts` redacts obvious OTP, PIN, MPIN, CVV, password, and 12–19-digit sequences before saving to `localStorage`. Standalone HTML exports in `portfolio-export.ts` escape all strings (`escapeHtml`), and user URLs across modules are restricted to `http://` and `https://` (`sanitizeHttpUrl`).
- **Free-Tier Quotas:** Gemini Free Tier enforces per-project RPM, TPM, and RPD quotas that are not unlimited (`HTTP 429` stops requests cleanly with no paid billing fallback). GitHub's unauthenticated REST API allows `60` requests/hour per IP (shared across egress IPs on hosted serverless platforms). Rate-limit maps and GitHub cache live in per-instance server memory.

---

## Honest Limitations

- **No Authentication or Cloud Database Yet:** Accounts, login, and cross-device sync are not implemented; data stays in a single browser's `localStorage` and can be lost if browser site data is cleared.
- **Rule-Based Resume Analysis:** Resume Analyzer uses deterministic keyword, section, verb, and metric rules (`No AI`), not an ATS vendor parser or LLM grader.
- **No Online Coding Judge or Compiler:** Coding Practice tracks problem completion, hints, complexity targets, and notes offline—it does not execute or submit code.
- **Public GitHub Scope Only:** GitHub Analyzer inspects up to 30 recent public owned repositories via unauthenticated REST calls and does not access private repositories, commit history, or code quality metrics.
- **Readiness Score Is Not Placement Probability:** Placement Readiness (`0–100`) measures workspace preparation completeness and self-tracked practice only; it never predicts hiring odds or guarantees placement.
- **Rule-Based Eligibility & Scam Checks:** Job Eligibility Checker and Job Scam Detector provide conservative deterministic comparisons and text red-flag warnings (`Low Risk` never means verified safe).
- **Local Portfolio Export Only:** Portfolio Builder downloads `.html`, `.md`, `.json`, or print-to-PDF files locally without hosting a public URL.
- **Mock Interview Follow-Ups:** Follow-up questions shown after each turn are for self-reflection and do not make additional Gemini API calls.

---

## Future Roadmap (Planned)

The following enhancements are **planned** and **not yet implemented**:

1. **Optional Authentication & Student Accounts:** Sign-in support for accessing progress across devices.
2. **Cloud Database Persistence:** Secure backend storage alongside or replacing browser-only `localStorage`.
3. **Interactive Mock Interview Follow-Up Grading:** Optional follow-up answer evaluation within strict free-tier budget controls.
4. **Expanded Automated Test Coverage:** Unit and end-to-end tests across calculators, storage validators, and API error paths.

---

## Project Structure

```text
jobready/
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── tsconfig.json
├── public/                              # Static starter SVG assets
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── copilot/route.ts         # Gemini AI Copilot POST handler
    │   │   ├── github/route.ts          # Public GitHub REST proxy POST handler
    │   │   └── mock-interview/route.ts  # Gemini Mock Interview structured grading POST handler
    │   ├── workspace/
    │   │   ├── applications/page.tsx
    │   │   ├── career-paths/page.tsx
    │   │   ├── coding/page.tsx
    │   │   ├── copilot/page.tsx
    │   │   ├── eligibility/page.tsx
    │   │   ├── github/page.tsx
    │   │   ├── interviews/page.tsx
    │   │   ├── learning/page.tsx
    │   │   ├── mock-interviews/page.tsx
    │   │   ├── placement-readiness/page.tsx
    │   │   ├── portfolio/page.tsx
    │   │   ├── resume/page.tsx
    │   │   ├── scam-detector/page.tsx
    │   │   ├── skill-gaps/page.tsx
    │   │   ├── error.tsx
    │   │   ├── layout.tsx
    │   │   ├── loading.tsx
    │   │   └── page.tsx                 # /workspace dashboard
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx                     # / landing page
    ├── components/
    │   ├── workspace/                   # WorkspaceShell, WorkspaceProvider & tool client UIs
    │   ├── Icons.tsx
    │   └── ...                          # Landing page sections
    ├── data/
    │   ├── career-data.ts
    │   ├── coding-data.ts
    │   ├── landing.ts
    │   ├── learning-data.ts
    │   └── mock-interview-data.ts
    ├── lib/
    │   ├── applications-storage.ts
    │   ├── coding-storage.ts
    │   ├── copilot-storage.ts
    │   ├── eligibility-checker.ts
    │   ├── eligibility-storage.ts
    │   ├── github-analyzer.ts
    │   ├── github-storage.ts
    │   ├── learning-storage.ts
    │   ├── mock-interview-fallback.ts
    │   ├── mock-interview-storage.ts
    │   ├── portfolio-export.ts
    │   ├── portfolio-storage.ts
    │   ├── readiness-calculator.ts
    │   ├── resume-analyzer.ts
    │   ├── scam-detector-storage.ts
    │   ├── scam-detector.ts
    │   └── workspace-storage.ts
    └── types/
        ├── applications.ts
        ├── coding.ts
        ├── eligibility.ts
        ├── github.ts
        ├── learning.ts
        ├── mock-interview.ts
        ├── portfolio.ts
        ├── readiness.ts
        ├── scam-detector.ts
        └── workspace.ts
```

---

## Deployment

JobReady is deployed on **Vercel's free Hobby plan** at **[https://jobready-mu.vercel.app/](https://jobready-mu.vercel.app/)**:

1. Connect the GitHub repository (`Samridh9024/jobready`) to a Vercel Hobby project using the default Next.js build settings (`next build`).
2. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables** (Production/Preview, server-only).
3. Keep `vercel.json` unnecessary—Vercel natively detects Next.js 16 App Router static routes (`○`) and Node.js API Functions (`ƒ`).

---

## Acknowledgements

- [Next.js](https://nextjs.org/), [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), and [Tailwind CSS](https://tailwindcss.com/)
- [Google Gemini Developer API (`@google/genai`)](https://ai.google.dev/)
- [GitHub Public REST API](https://docs.github.com/en/rest)
- Open free learning providers linked in the Learning Resource Hub, including MDN Web Docs, freeCodeCamp, The Odin Project, JavaScript.info, React Docs, Next.js Docs, Python.org, Harvard CS50, SQLBolt, PostgreSQL Docs, Kaggle Learn, Microsoft Learn, Dev.java, Spring Guides, OWASP, and Docker Docs

---

## Contributing

Contributions focused on bug fixes, accessibility, free educational content, or documentation improvements are welcome while keeping the project free (`₹0` budget, no paid APIs or secrets):

1. Fork the repository and create a feature branch from `main`.
2. Keep existing features, schemas, and privacy safeguards intact, and never commit `.env*` files or secrets.
3. Verify your changes pass cleanly before opening a pull request:
   - `npm.cmd run lint`
   - `npx.cmd tsc --noEmit`
   - `npm.cmd run build`
