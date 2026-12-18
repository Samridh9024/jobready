import type {
  AcademicStage,
  DegreeTrack,
  InterviewCategory,
  InterviewQuestionItem,
  SampleCareerPath,
} from "@/types/workspace";

export const DEGREE_TRACK_OPTIONS: readonly Exclude<DegreeTrack, "">[] = [
  "B.Tech",
  "BSc Computer Science",
  "Fresh Graduate",
];

export const ACADEMIC_STAGE_OPTIONS: readonly Exclude<AcademicStage, "">[] = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Graduated",
];

export const INTEREST_OPTIONS: readonly { id: string; label: string }[] = [
  { id: "ui-design", label: "Building User Interfaces" },
  { id: "backend-apis", label: "Server Logic & APIs" },
  { id: "data-sql", label: "Working with Data & SQL" },
  { id: "testing-qa", label: "Software Testing & Quality" },
  { id: "cloud-deploy", label: "Cloud & Deployment" },
  { id: "problem-solving", label: "Problem Solving & Algorithms" },
];

export const SELECTABLE_SKILLS: readonly string[] = [
  "HTML & CSS",
  "JavaScript",
  "TypeScript",
  "React / Next.js",
  "Node.js",
  "REST APIs",
  "Python",
  "Java / C++",
  "SQL & Databases",
  "Git & GitHub",
  "Linux & CLI",
  "Testing & Debugging",
  "Data Analysis & Excel",
  "Docker / Deployment Basics",
];

export const SAMPLE_CAREER_PATHS: readonly SampleCareerPath[] = [
  {
    id: "fullstack-developer",
    title: "Junior Full-Stack Developer",
    summary:
      "Builds both user-facing web interfaces and server-side APIs connected to databases.",
    recommendedFor: ["B.Tech", "BSc Computer Science", "Fresh Graduate"],
    interestTags: ["ui-design", "backend-apis", "problem-solving"],
    coreSkills: [
      {
        name: "HTML & CSS",
        priority: "High",
        studyTip: "Practice responsive layouts with Flexbox and CSS Grid.",
      },
      {
        name: "JavaScript",
        priority: "High",
        studyTip: "Master async/await, array methods, and DOM fundamentals.",
      },
      {
        name: "TypeScript",
        priority: "Medium",
        studyTip: "Use interfaces and strict types for props and API payloads.",
      },
      {
        name: "React / Next.js",
        priority: "High",
        studyTip: "Build reusable components, state flows, and App Router pages.",
      },
      {
        name: "REST APIs",
        priority: "High",
        studyTip: "Understand HTTP methods, status codes, and JSON validation.",
      },
      {
        name: "SQL & Databases",
        priority: "Medium",
        studyTip: "Learn schema design, joins, and basic query indexing.",
      },
      {
        name: "Git & GitHub",
        priority: "Foundational",
        studyTip: "Practice branching, clear commits, and pull request workflows.",
      },
    ],
    resumeKeywords: [
      "react",
      "next",
      "typescript",
      "javascript",
      "api",
      "sql",
      "git",
      "node",
    ],
    starterProjectIdea:
      "Build a student task & placement tracker with filters, local or database persistence, and clean validation.",
  },
  {
    id: "frontend-developer",
    title: "Junior Frontend Developer",
    summary:
      "Focuses on responsive layouts, accessibility, interactive UI states, and clean client architecture.",
    recommendedFor: ["B.Tech", "BSc Computer Science", "Fresh Graduate"],
    interestTags: ["ui-design", "problem-solving"],
    coreSkills: [
      {
        name: "HTML & CSS",
        priority: "High",
        studyTip: "Focus on semantic HTML, forms, and mobile-first responsive CSS.",
      },
      {
        name: "JavaScript",
        priority: "High",
        studyTip: "Understand closures, events, fetch API, and error handling.",
      },
      {
        name: "TypeScript",
        priority: "Medium",
        studyTip: "Type component props, form state, and utility functions cleanly.",
      },
      {
        name: "React / Next.js",
        priority: "High",
        studyTip: "Practice component composition, hooks, and accessibility.",
      },
      {
        name: "Testing & Debugging",
        priority: "Medium",
        studyTip: "Use browser DevTools and write basic component tests.",
      },
      {
        name: "Git & GitHub",
        priority: "Foundational",
        studyTip: "Keep clean commit history and clear README documentation.",
      },
    ],
    resumeKeywords: [
      "html",
      "css",
      "tailwind",
      "javascript",
      "typescript",
      "react",
      "responsive",
      "accessibility",
    ],
    starterProjectIdea:
      "Create an accessible multi-step study planner with keyboard navigation and responsive charts.",
  },
  {
    id: "backend-developer",
    title: "Junior Backend / API Developer",
    summary:
      "Designs server logic, data models, authentication flows, and reliable REST endpoints.",
    recommendedFor: ["B.Tech", "BSc Computer Science", "Fresh Graduate"],
    interestTags: ["backend-apis", "data-sql", "problem-solving"],
    coreSkills: [
      {
        name: "Node.js",
        priority: "High",
        studyTip: "Learn async file/network handling and structured routing.",
      },
      {
        name: "Python",
        priority: "Medium",
        studyTip: "Practice clean functions, virtual environments, and API scripts.",
      },
      {
        name: "REST APIs",
        priority: "High",
        studyTip: "Practice input validation, pagination, and clear error codes.",
      },
      {
        name: "SQL & Databases",
        priority: "High",
        studyTip: "Write normalized tables, foreign keys, and join queries.",
      },
      {
        name: "Java / C++",
        priority: "Medium",
        studyTip: "Strengthen object-oriented design and core data structures.",
      },
      {
        name: "Git & GitHub",
        priority: "Foundational",
        studyTip: "Document API endpoints and environment setup clearly.",
      },
    ],
    resumeKeywords: [
      "node",
      "python",
      "java",
      "sql",
      "rest",
      "api",
      "database",
      "git",
    ],
    starterProjectIdea:
      "Build a documented REST API for campus event registrations with validation and unit tests.",
  },
  {
    id: "data-analyst",
    title: "Junior Data & SQL Analyst",
    summary:
      "Cleans datasets, writes analytical SQL queries, and communicates clear findings for product or business decisions.",
    recommendedFor: ["BSc Computer Science", "B.Tech", "Fresh Graduate"],
    interestTags: ["data-sql", "problem-solving"],
    coreSkills: [
      {
        name: "SQL & Databases",
        priority: "High",
        studyTip: "Practice GROUP BY, window functions, and multi-table joins.",
      },
      {
        name: "Python",
        priority: "High",
        studyTip: "Learn data cleaning and exploratory analysis scripts.",
      },
      {
        name: "Data Analysis & Excel",
        priority: "High",
        studyTip: "Practice pivot summaries, lookups, and clear visual charts.",
      },
      {
        name: "Git & GitHub",
        priority: "Foundational",
        studyTip: "Share reproducible notebooks and well-written dataset notes.",
      },
      {
        name: "Testing & Debugging",
        priority: "Medium",
        studyTip: "Verify data quality checks for missing or duplicate rows.",
      },
    ],
    resumeKeywords: [
      "sql",
      "python",
      "excel",
      "analysis",
      "data",
      "visualization",
      "dashboard",
      "pandas",
    ],
    starterProjectIdea:
      "Analyze a public open dataset using SQL + Python and summarize 5 actionable insights in a clean report.",
  },
  {
    id: "qa-engineer",
    title: "QA & Test Automation Trainee",
    summary:
      "Ensures software reliability through test plans, bug reproduction, API checks, and automated browser/unit tests.",
    recommendedFor: ["B.Tech", "BSc Computer Science", "Fresh Graduate"],
    interestTags: ["testing-qa", "ui-design", "backend-apis"],
    coreSkills: [
      {
        name: "Testing & Debugging",
        priority: "High",
        studyTip: "Write structured test cases covering edge cases and regressions.",
      },
      {
        name: "JavaScript",
        priority: "Medium",
        studyTip: "Learn scripting fundamentals for automated UI/API test suites.",
      },
      {
        name: "REST APIs",
        priority: "Medium",
        studyTip: "Verify status codes, schema payloads, and error responses.",
      },
      {
        name: "SQL & Databases",
        priority: "Medium",
        studyTip: "Check persisted records directly with SELECT and JOIN queries.",
      },
      {
        name: "Git & GitHub",
        priority: "Foundational",
        studyTip: "File clear bug reports with reproduction steps and logs.",
      },
    ],
    resumeKeywords: [
      "test",
      "testing",
      "qa",
      "bug",
      "automation",
      "api",
      "sql",
      "javascript",
    ],
    starterProjectIdea:
      "Create a documented test suite and bug report checklist for a sample web form and API.",
  },
  {
    id: "cloud-devops-trainee",
    title: "Cloud & DevOps Trainee",
    summary:
      "Supports application packaging, Linux server basics, CI checks, and reliable deployment workflows.",
    recommendedFor: ["B.Tech", "BSc Computer Science", "Fresh Graduate"],
    interestTags: ["cloud-deploy", "backend-apis"],
    coreSkills: [
      {
        name: "Linux & CLI",
        priority: "High",
        studyTip: "Practice file permissions, process inspection, and shell scripts.",
      },
      {
        name: "Git & GitHub",
        priority: "High",
        studyTip: "Understand branch workflows and basic CI check pipelines.",
      },
      {
        name: "Docker / Deployment Basics",
        priority: "High",
        studyTip: "Learn container images, environment variables, and port mapping.",
      },
      {
        name: "Python",
        priority: "Medium",
        studyTip: "Write small automation scripts for log checks and setup tasks.",
      },
      {
        name: "REST APIs",
        priority: "Foundational",
        studyTip: "Understand health-check endpoints and HTTP status monitoring.",
      },
    ],
    resumeKeywords: [
      "linux",
      "docker",
      "git",
      "ci",
      "deploy",
      "cloud",
      "bash",
      "python",
    ],
    starterProjectIdea:
      "Containerize a simple web app locally and document automated lint + build checks.",
  },
];

export const INTERVIEW_CATEGORIES: readonly InterviewCategory[] = [
  "Web & Frontend",
  "Programming & DSA",
  "Databases & SQL",
  "Projects & System Basics",
  "HR & Behavioral",
];

export const PRACTICE_INTERVIEW_QUESTIONS: readonly InterviewQuestionItem[] = [
  {
    id: "web-1",
    category: "Web & Frontend",
    difficulty: "Beginner",
    question:
      "What is the difference between semantic HTML elements (like <main>, <article>, <nav>) and generic <div> tags?",
    whyAsked:
      "Tests whether you write accessible, maintainable markup rather than relying only on nested divs.",
    suggestedPoints: [
      "Explain that semantic tags communicate meaning to browsers, screen readers, and search engines.",
      "Mention keyboard navigation and landmarks (header, nav, main, footer).",
      "Give one practical example from a project you built.",
    ],
    sampleOutline:
      "In my projects, I use <header>, <nav>, <main>, and <footer> for page landmarks so screen readers can jump directly to content, and reserve <div> for layout wrappers with no semantic role.",
  },
  {
    id: "web-2",
    category: "Web & Frontend",
    difficulty: "Intermediate",
    question:
      "In React, when should state live inside a single component vs. be lifted to a shared parent or context?",
    whyAsked:
      "Checks your understanding of data flow and avoiding duplicated or out-of-sync UI state.",
    suggestedPoints: [
      "Keep UI-only state (like whether one dropdown is open) local to that component.",
      "Lift state up when two sibling components need to read or update the same data.",
      "Use Context when many distant components across pages share state (like theme or workspace progress).",
    ],
    sampleOutline:
      "If only one form input or toggle needs a value, I keep it local with useState. When multiple views—like a dashboard summary and a checklist page—depend on the same progress, I lift it to a shared provider.",
  },
  {
    id: "dsa-1",
    category: "Programming & DSA",
    difficulty: "Beginner",
    question:
      "When would you choose a Hash Map / Set over an Array for searching items, and what is the time complexity difference?",
    whyAsked:
      "Verifies practical grasp of Big-O tradeoffs in everyday coding problems.",
    suggestedPoints: [
      "Array linear search takes O(n) time in the worst case.",
      "Hash Map / Set lookup is O(1) average time using hashing, at the cost of extra memory.",
      "Mention duplicate checking or frequency counting as classic use cases.",
    ],
    sampleOutline:
      "When I need ordered data or index access, an array works well. When checking membership or counting frequencies repeatedly, a Set or Map avoids O(n) scans and brings lookups down to O(1) average time.",
  },
  {
    id: "dsa-2",
    category: "Programming & DSA",
    difficulty: "Intermediate",
    question:
      "How do you approach debugging a function that passes simple examples but fails on edge cases?",
    whyAsked:
      "Evaluates structured problem-solving habits instead of random trial-and-error.",
    suggestedPoints: [
      "List boundary inputs: empty input, single item, duplicates, negative numbers, very large inputs.",
      "Reproduce the smallest failing case and inspect intermediate values.",
      "Add a check or test for that edge case once fixed.",
    ],
    sampleOutline:
      "First I isolate the smallest input that breaks the logic—often empty arrays, null values, or off-by-one loop bounds—trace the state step by step, fix the root condition, and re-test normal plus boundary cases.",
  },
  {
    id: "sql-1",
    category: "Databases & SQL",
    difficulty: "Beginner",
    question:
      "What is the difference between INNER JOIN and LEFT JOIN in SQL? Give a student-project example.",
    whyAsked:
      "One of the most common entry-level database questions for fresh graduates.",
    suggestedPoints: [
      "INNER JOIN returns only rows that have matching keys in both tables.",
      "LEFT JOIN keeps all rows from the left table and fills NULL when no match exists on the right.",
      "Example: Students and SubmittedProjects—LEFT JOIN still lists students who have 0 submissions.",
    ],
    sampleOutline:
      "If I join Students with Projects using INNER JOIN, only students with at least one project appear. Using LEFT JOIN keeps every student row, showing NULL for project columns when a student hasn't added one yet.",
  },
  {
    id: "sql-2",
    category: "Databases & SQL",
    difficulty: "Intermediate",
    question:
      "Why do we add database indexes, and why shouldn't we index every single column?",
    whyAsked:
      "Checks whether you understand read speed vs. write overhead.",
    suggestedPoints: [
      "Indexes act like a sorted lookup structure that speeds up WHERE, JOIN, and ORDER BY queries.",
      "Every index takes extra storage and slows down INSERT, UPDATE, and DELETE operations because the index must be updated too.",
      "Index columns frequently used in filters and foreign keys.",
    ],
    sampleOutline:
      "Indexes dramatically speed up read queries on frequently filtered columns like user_id or email, but adding too many slows down writes and consumes extra disk space, so I index selectively based on query patterns.",
  },
  {
    id: "proj-1",
    category: "Projects & System Basics",
    difficulty: "Beginner",
    question:
      "Walk me through one college or personal project in under two minutes: what problem it solved and one technical challenge you fixed.",
    whyAsked:
      "Recruiters test clarity, ownership, and whether you truly understand the code on your resume.",
    suggestedPoints: [
      "State the goal in one sentence (who it helps and what it does).",
      "Briefly name the stack and your exact contribution.",
      "Describe one real bug or design choice, how you diagnosed it, and the result.",
    ],
    sampleOutline:
      "Structure your answer as: 1) Problem & user, 2) Core architecture/features you built, 3) One tricky issue (like state sync or validation) and how you solved it, 4) What you would improve next.",
  },
  {
    id: "proj-2",
    category: "Projects & System Basics",
    difficulty: "Intermediate",
    question:
      "What happens from the moment a user submits a form in a web app until the updated view appears?",
    whyAsked:
      "Tests end-to-end mental model of client validation, HTTP requests, status codes, and UI feedback.",
    suggestedPoints: [
      "Client-side validation prevents empty/malformed submissions and sets a loading state.",
      "An HTTP request (e.g., POST) is sent with JSON/form data; server validates and persists or computes a response.",
      "Client handles success (2xx) or error (4xx/5xx) and updates UI state clearly.",
    ],
    sampleOutline:
      "First the UI validates fields and shows a submitting state so users don't double-submit. Then the request travels over HTTP to the handler, which validates inputs, updates state/storage, returns a status code, and the UI renders either the updated view or a helpful error message.",
  },
  {
    id: "hr-1",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Tell me about a time you had to learn an unfamiliar tool or technology quickly for a deadline.",
    whyAsked:
      "Freshers are hired heavily for learning agility and structured execution.",
    suggestedPoints: [
      "Use the STAR method: Situation, Task, Action, Result.",
      "Focus on *how* you learned (official docs, small prototype, testing assumptions).",
      "End with a concrete outcome—what shipped or improved.",
    ],
    sampleOutline:
      "Situation: Needed a new framework/tool for a semester project. Task: Deliver a working module in a week. Action: Read official docs, built a small isolated prototype first, then integrated it with tests. Result: Completed on time with fewer bugs.",
  },
  {
    id: "hr-2",
    category: "HR & Behavioral",
    difficulty: "Beginner",
    question:
      "Why are you interested in this entry-level role, and what are you currently doing to bridge your skill gaps?",
    whyAsked:
      "Measures self-awareness, genuine preparation, and honesty over memorized buzzwords.",
    suggestedPoints: [
      "Connect 1–2 strengths from your degree or projects directly to the role.",
      "Acknowledge one area you are actively strengthening right now.",
      "Show concrete weekly practice habits rather than vague promises.",
    ],
    sampleOutline:
      "Mention the core technologies you enjoy working with, reference a project that sparked your interest, and share one specific gap (such as SQL optimization or testing) that you are practicing consistently each week.",
  },
];

export const SAMPLE_STUDENT_RESUME = `Aarav Sharma
B.Tech Computer Science (Final Year)
GitHub: github.com/sample-student | Portfolio: sample-portfolio.example

SUMMARY
Final-year B.Tech Computer Science student focused on web development and problem solving. Built full-stack academic projects using TypeScript, React, Next.js, and SQL.

EDUCATION
B.Tech in Computer Science and Engineering (Expected 2027)

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, Python, SQL
Web & Tools: React, Next.js, Tailwind CSS, Node.js, REST APIs, Git, GitHub

PROJECTS
Student Placement Prep Tracker
- Built a responsive task and study checklist web app used by 25 classmates during exam prep.
- Designed reusable React components and input validation, reducing form submission errors by 40%.
- Collaborated with a 3-member team using Git branches and pull requests.

Campus Library Search Utility
- Implemented search filtering and SQL schema queries across 1,200 sample book records.
- Improved query response time from 450ms to 120ms by adding targeted table indexes.`;
