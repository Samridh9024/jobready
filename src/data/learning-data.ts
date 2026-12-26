import type {
  LearningResourceItem,
  LearningRoadmap,
} from "@/types/learning";

export const LEARNING_ROADMAPS: readonly LearningRoadmap[] = [
  {
    id: "frontend-developer",
    title: "Frontend Developer",
    shortLabel: "Frontend",
    introduction:
      "Learn how to structure accessible web pages, build interactive browser interfaces with JavaScript/TypeScript and React, and ship responsive student projects.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Build solid semantic HTML, modern CSS layouts, and core browser JavaScript fundamentals.",
        skills: [
          {
            id: "fe-html-accessibility",
            title: "Semantic HTML & Form Accessibility",
            summary:
              "Use landmarks, proper labels, headings, and keyboard-navigable form elements.",
          },
          {
            id: "fe-css-layout",
            title: "CSS Flexbox, Grid & Responsive Design",
            summary:
              "Create mobile-first layouts that adapt cleanly across phones, tablets, and desktops.",
            prerequisitesNote: "Requires Semantic HTML",
          },
          {
            id: "fe-js-basics",
            title: "JavaScript Variables, Functions, Arrays & DOM",
            summary:
              "Manipulate page elements, handle user events, and debug with browser DevTools.",
          },
          {
            id: "fe-git-github",
            title: "Git Version Control & GitHub Basics",
            summary:
              "Track commits cleanly, create branches, and write clear project README files.",
          },
        ],
        projectSuggestion: {
          title: "Responsive Student Club Event Page",
          description:
            "Build a multi-section static event page with a validated registration form, mobile menu toggle, and accessible contrast.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Work with asynchronous APIs, component architecture, and static typing.",
        skills: [
          {
            id: "fe-async-fetch",
            title: "Asynchronous JavaScript, Fetch API & JSON",
            summary:
              "Handle Promises, async/await, loading indicators, and graceful HTTP error states.",
            prerequisitesNote: "Requires JavaScript DOM basics",
          },
          {
            id: "fe-react-core",
            title: "React Components, Props, State & Hooks",
            summary:
              "Structure reusable UI components and manage local state cleanly.",
            prerequisitesNote: "Requires JavaScript fundamentals",
          },
          {
            id: "fe-typescript",
            title: "TypeScript for Components & State",
            summary:
              "Define interfaces for props, forms, and parsed API payloads to catch bugs early.",
            prerequisitesNote: "Requires JavaScript & React basics",
          },
          {
            id: "fe-tailwind",
            title: "Utility-First Styling (Tailwind CSS)",
            summary:
              "Compose consistent spacing, typography, and interactive focus states efficiently.",
          },
        ],
        projectSuggestion: {
          title: "Filterable Open-API Study Catalog",
          description:
            "Create a React + TypeScript app that fetches public JSON data, supports search/filtering, and handles loading/error states.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Deliver full-featured Next.js applications with routing, testing basics, and performance discipline.",
        skills: [
          {
            id: "fe-nextjs-routing",
            title: "Next.js App Router & Server/Client Boundaries",
            summary:
              "Organize layouts, metadata, and client interactive islands cleanly.",
            prerequisitesNote: "Requires React & TypeScript",
          },
          {
            id: "fe-ui-testing",
            title: "Component Testing & Debugging Workflows",
            summary:
              "Verify edge cases, keyboard navigation, and regression fixes systematically.",
          },
          {
            id: "fe-web-perf",
            title: "Core Web Performance & Security Hygiene",
            summary:
              "Optimize assets, avoid unsafe HTML injection, and validate user-supplied URLs.",
          },
        ],
        projectSuggestion: {
          title: "Interactive Study Notes & Flashcard Workspace",
          description:
            "Build a Next.js + TypeScript web app with local persistence, keyboard shortcuts, accessible dialogs, and unit-tested utilities.",
        },
      },
    ],
  },
  {
    id: "backend-developer",
    title: "Backend Developer",
    shortLabel: "Backend",
    introduction:
      "Focus on HTTP APIs, server-side business logic, relational databases, input validation, and reliable error handling.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Understand how HTTP works, pick a primary server language, and use the command line.",
        skills: [
          {
            id: "be-http-web",
            title: "HTTP Methods, Status Codes, Headers & JSON",
            summary:
              "Understand GET/POST/PUT/DELETE, 2xx/4xx/5xx responses, and request/response lifecycles.",
          },
          {
            id: "be-language-core",
            title: "Server Language Core (Node.js or Python)",
            summary:
              "Write modular functions, read/write files, manage packages, and handle runtime errors.",
          },
          {
            id: "be-cli-git",
            title: "Terminal Basics & Git Collaboration",
            summary:
              "Navigate directories, use environment variables safely, and manage branches.",
          },
          {
            id: "be-sql-intro",
            title: "SQL Basics (SELECT, WHERE, JOIN, GROUP BY)",
            summary:
              "Query relational tables and reason about primary and foreign keys.",
          },
        ],
        projectSuggestion: {
          title: "CLI Expense Summary Utility",
          description:
            "Build a command-line script that validates CSV/JSON inputs and outputs monthly category summaries without crashing on bad rows.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Design structured REST APIs backed by PostgreSQL with clean validation.",
        skills: [
          {
            id: "be-rest-api",
            title: "REST API Routing, Validation & Error Responses",
            summary:
              "Validate payloads strictly on the server and return predictable JSON errors.",
            prerequisitesNote: "Requires HTTP & Node.js/Python basics",
          },
          {
            id: "be-postgres-design",
            title: "Relational Schema Design & PostgreSQL",
            summary:
              "Model normalized tables, constraints, transactions, and basic indexes.",
            prerequisitesNote: "Requires SQL Basics",
          },
          {
            id: "be-auth-concepts",
            title: "Password Hashing, Sessions & Authorization Checks",
            summary:
              "Protect routes, never log secrets, and enforce resource ownership checks.",
          },
          {
            id: "be-api-testing",
            title: "Unit & Endpoint Testing Basics",
            summary:
              "Test validation branches, edge cases, and database query wrappers.",
          },
        ],
        projectSuggestion: {
          title: "Campus Library Borrowing REST API",
          description:
            "Create a documented REST API with PostgreSQL tables for books and loans, strict input validation, and clear error codes.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Harden backend services for security, container packaging, and observability.",
        skills: [
          {
            id: "be-security-owasp",
            title: "OWASP API Security & Rate Limiting",
            summary:
              "Guard against SQL injection, SSRF, oversized payloads, and abuse.",
            prerequisitesNote: "Requires REST API & Auth concepts",
          },
          {
            id: "be-docker-basics",
            title: "Containers & Docker Fundamentals",
            summary:
              "Package services reproducibly with Dockerfiles and local compose setups.",
          },
          {
            id: "be-caching-perf",
            title: "Query Optimization, Pagination & Caching Basics",
            summary:
              "Use cursor/limit pagination and understand when caching helps or misleads.",
          },
        ],
        projectSuggestion: {
          title: "Containerized URL Bookmark & Tagging Service",
          description:
            "Package a REST API and PostgreSQL database with Docker, add pagination and rate limiting, and document setup cleanly.",
        },
      },
    ],
  },
  {
    id: "fullstack-developer",
    title: "Full Stack Developer",
    shortLabel: "Full Stack",
    introduction:
      "Combine frontend UI engineering with backend APIs and database design to build complete end-to-end web applications.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Build core web pages, JavaScript fluency, and Git workflows before combining frontend and backend.",
        skills: [
          {
            id: "fs-html-css",
            title: "HTML5, Responsive CSS & Accessibility",
            summary:
              "Create clean multi-device layouts and semantic form controls.",
          },
          {
            id: "fs-js-core",
            title: "JavaScript Fundamentals & Async Fetch",
            summary:
              "Master arrays, objects, closures, events, and asynchronous requests.",
          },
          {
            id: "fs-git-env",
            title: "Git Workflows & Environment Variable Hygiene",
            summary:
              "Keep `.env.local` out of Git and write reproducible setup instructions.",
          },
          {
            id: "fs-sql-basics",
            title: "Relational Database & SQL Fundamentals",
            summary:
              "Write CRUD queries, joins, and aggregations confidently.",
          },
        ],
        projectSuggestion: {
          title: "Personal Study Log Web Page",
          description:
            "Create a responsive static frontend connected to browser storage with search and filter controls.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Connect a typed React/Next.js frontend with server-side API routes and persistent data.",
        skills: [
          {
            id: "fs-react-ts",
            title: "React + TypeScript UI Engineering",
            summary:
              "Manage component state, forms, and typed data flows cleanly.",
            prerequisitesNote: "Requires JavaScript & HTML/CSS",
          },
          {
            id: "fs-node-api",
            title: "Server Route Handlers & Request Validation",
            summary:
              "Build JSON endpoints with payload limits, timeouts, and structured error handling.",
            prerequisitesNote: "Requires JavaScript & HTTP understanding",
          },
          {
            id: "fs-nextjs-fullstack",
            title: "Next.js App Router Architecture",
            summary:
              "Combine server pages, API routes, and client components effectively.",
            prerequisitesNote: "Requires React + TypeScript",
          },
          {
            id: "fs-db-integration",
            title: "PostgreSQL Schema Integration",
            summary:
              "Persist user-owned records safely without exposing internal keys.",
            prerequisitesNote: "Requires SQL Fundamentals",
          },
        ],
        projectSuggestion: {
          title: "College Hackathon Team Finder",
          description:
            "Build a Next.js + TypeScript app with typed API endpoints, validation, and relational persistence for project listings.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Handle security checks, testing, and containerized deployment.",
        skills: [
          {
            id: "fs-security-owasp",
            title: "Web Security (XSS, CSRF, Input Sanitization)",
            summary:
              "Escape untrusted strings, validate URLs, and apply least-privilege checks.",
          },
          {
            id: "fs-testing",
            title: "End-to-End Verification & Linting Discipline",
            summary:
              "Verify TypeScript strictness, lint checks, and production builds consistently.",
          },
          {
            id: "fs-deploy-docker",
            title: "Docker Packaging & Production Environment Setup",
            summary:
              "Separate build/runtime config cleanly and prepare deployment checklists.",
          },
        ],
        projectSuggestion: {
          title: "Full-Stack Internship Prep Portal",
          description:
            "Ship an end-to-end Next.js + PostgreSQL project with documented API contracts, validation tests, and clean UI states.",
        },
      },
    ],
  },
  {
    id: "python-developer",
    title: "Python Developer",
    shortLabel: "Python",
    introduction:
      "Develop strong Python programming habits, automate workflows, build backend web APIs with FastAPI or Django, and write clean automated tests.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Master Python syntax, built-in data structures, virtual environments, and standard library modules.",
        skills: [
          {
            id: "py-syntax-ds",
            title: "Python Syntax, Lists, Dicts, Sets & Functions",
            summary:
              "Write readable Pythonic functions using comprehensions, slices, and clean control flow.",
          },
          {
            id: "py-venv-files",
            title: "Virtual Environments, pip & File Handling",
            summary:
              "Isolate project dependencies and safely read/write JSON and CSV files.",
          },
          {
            id: "py-oop-exceptions",
            title: "Classes, Modules & Exception Handling",
            summary:
              "Structure multi-file Python packages and handle invalid inputs cleanly.",
            prerequisitesNote: "Requires Python syntax basics",
          },
          {
            id: "py-git-cli",
            title: "Git Version Control & CLI Usage",
            summary:
              "Use `.gitignore` for `.venv` folders and document dependencies in `requirements.txt`.",
          },
        ],
        projectSuggestion: {
          title: "Automated Assignment Folder Organizer",
          description:
            "Write a Python CLI script using `pathlib` and `argparse` that sorts study files safely with a dry-run preview mode.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Build typed Python APIs, query SQL databases, and write automated pytest suites.",
        skills: [
          {
            id: "py-pytest",
            title: "Automated Testing with pytest",
            summary:
              "Write unit tests, fixtures, and edge-case assertions for Python modules.",
            prerequisitesNote: "Requires Python modules & functions",
          },
          {
            id: "py-fastapi-django",
            title: "Web APIs with FastAPI or Django",
            summary:
              "Create validated REST endpoints, serializers/schemas, and clean HTTP responses.",
            prerequisitesNote: "Requires Python OOP & HTTP basics",
          },
          {
            id: "py-sql-orm",
            title: "SQL & Relational Persistence in Python",
            summary:
              "Connect Python services to SQLite/PostgreSQL using parameterized queries.",
          },
          {
            id: "py-typing",
            title: "Type Hints & Clean Code Formatting",
            summary:
              "Annotate function signatures clearly to improve readability and catch bugs.",
          },
        ],
        projectSuggestion: {
          title: "FastAPI Campus Noticeboard API",
          description:
            "Build a FastAPI service with request schema validation, SQLite/PostgreSQL persistence, and pytest endpoint tests.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Understand concurrency, API security, and containerized deployment.",
        skills: [
          {
            id: "py-async",
            title: "Async Python & Background Task Concepts",
            summary:
              "Understand `asyncio` event loops and when non-blocking I/O helps.",
            prerequisitesNote: "Requires FastAPI/Web API experience",
          },
          {
            id: "py-security",
            title: "Secure Configuration & OWASP Essentials",
            summary:
              "Prevent SQL injection, validate external URLs, and manage secrets via environment variables.",
          },
          {
            id: "py-docker",
            title: "Packaging Python Apps with Docker",
            summary:
              "Write slim Dockerfiles and run reproducible test/start commands.",
          },
        ],
        projectSuggestion: {
          title: "Tested Python RSS / Feed Digest Service",
          description:
            "Create a containerized Python backend with validation, tests, and safe URL handling.",
        },
      },
    ],
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    shortLabel: "Data Analyst",
    introduction:
      "Learn how to clean messy datasets, write analytical SQL queries, explore trends in Python/Pandas, and present clear visual summaries.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Build spreadsheet literacy, core SQL querying, and basic Python scripting.",
        skills: [
          {
            id: "da-spreadsheets",
            title: "Spreadsheets: Formulas, Lookups & Pivot Tables",
            summary:
              "Summarize tabular data accurately and check for duplicates or missing entries.",
          },
          {
            id: "da-sql-core",
            title: "SQL Fundamentals: Filtering, Grouping & Joins",
            summary:
              "Answer structured business questions with SELECT, JOIN, GROUP BY, and HAVING.",
          },
          {
            id: "da-python-basics",
            title: "Python Basics for Data Workflows",
            summary:
              "Work with variables, loops, functions, and CSV files confidently.",
          },
          {
            id: "da-data-literacy",
            title: "Descriptive Statistics & Data Cleaning Concepts",
            summary:
              "Understand mean vs. median, outliers, null handling, and sampling limits.",
          },
        ],
        projectSuggestion: {
          title: "Student Placement Survey Cleanup & Summary",
          description:
            "Clean a sample CSV dataset, document missing-value assumptions, and present summary tables with clear charts.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Analyze larger tabular datasets with Pandas and advanced SQL patterns.",
        skills: [
          {
            id: "da-pandas",
            title: "Data Manipulation with Python & Pandas",
            summary:
              "Filter, group, merge, and reshape DataFrames reproducibly.",
            prerequisitesNote: "Requires Python basics",
          },
          {
            id: "da-sql-window",
            title: "Intermediate SQL: CTEs & Window Functions",
            summary:
              "Compute rankings, running totals, and cohort comparisons cleanly.",
            prerequisitesNote: "Requires SQL Fundamentals",
          },
          {
            id: "da-visualization",
            title: "Data Visualization Principles",
            summary:
              "Choose honest chart types, clear axes, and readable color encoding.",
          },
          {
            id: "da-git-notebooks",
            title: "Reproducible Notebooks & GitHub Documentation",
            summary:
              "Share clean analysis notebooks with clear problem statements and conclusions.",
          },
        ],
        projectSuggestion: {
          title: "Public Open-Data Exploratory Analysis",
          description:
            "Use SQL and Pandas on a public dataset (e.g., education or transit data) and publish 4–5 evidence-backed takeaways.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Build end-to-end analytical reporting workflows and verify data quality.",
        skills: [
          {
            id: "da-validation",
            title: "Data Quality Checks & Metric Definitions",
            summary:
              "Write explicit assertions for row counts, date ranges, and schema drift.",
          },
          {
            id: "da-bi-dashboards",
            title: "Interactive Dashboard Design & Storytelling",
            summary:
              "Design stakeholder-friendly KPI views without misleading y-axis truncation.",
          },
          {
            id: "da-experiment-basics",
            title: "Basic Hypothesis & Comparison Reasoning",
            summary:
              "Distinguish correlation from causation when interpreting metrics.",
          },
        ],
        projectSuggestion: {
          title: "End-to-End Cohort & Funnel Metrics Report",
          description:
            "Combine SQL views, a Pandas validation script, and a concise written executive summary for an open dataset.",
        },
      },
    ],
  },
  {
    id: "java-developer",
    title: "Java Developer",
    shortLabel: "Java",
    introduction:
      "Master core Java and object-oriented design, build strong DSA fluency, and create structured backend APIs with Spring Boot and SQL.",
    targetAudience: "B.Tech, BSc Computer Science & Fresh Graduates",
    stages: [
      {
        level: "beginner",
        title: "Beginner Stage",
        goal: "Build strong Core Java, OOP principles, and Java Collections fluency.",
        skills: [
          {
            id: "jv-syntax-oop",
            title: "Core Java Syntax, Classes, Inheritance & Interfaces",
            summary:
              "Apply encapsulation, polymorphism, interfaces, and clean package structure.",
          },
          {
            id: "jv-collections",
            title: "Java Collections Framework & Generics",
            summary:
              "Choose between ArrayList, HashMap, HashSet, and ArrayDeque for common problems.",
            prerequisitesNote: "Requires Core Java & OOP",
          },
          {
            id: "jv-exceptions-io",
            title: "Exception Handling, Streams & File I/O",
            summary:
              "Handle checked/unchecked exceptions cleanly and use try-with-resources.",
          },
          {
            id: "jv-git-build",
            title: "Git & Maven/Gradle Project Basics",
            summary:
              "Understand dependency management and standard `src/main/java` layouts.",
          },
        ],
        projectSuggestion: {
          title: "Console Library Management System",
          description:
            "Build an OOP Java console application using Collections, custom exceptions, and clean separation of models and services.",
        },
      },
      {
        level: "intermediate",
        title: "Intermediate Stage",
        goal: "Build RESTful backend services using Spring Boot, SQL, and JUnit.",
        skills: [
          {
            id: "jv-sql-jdbc",
            title: "SQL Fundamentals & Database Connectivity",
            summary:
              "Write parameterized queries, understand relational schemas, and prevent SQL injection.",
          },
          {
            id: "jv-spring-boot",
            title: "Spring Boot REST Controllers & Dependency Injection",
            summary:
              "Design layered Controller -> Service -> Repository backends with DTO validation.",
            prerequisitesNote: "Requires Core Java & Collections",
          },
          {
            id: "jv-junit",
            title: "Unit Testing with JUnit",
            summary:
              "Test service-layer business rules and edge cases systematically.",
          },
          {
            id: "jv-http-json",
            title: "HTTP Status Codes & Exception Handlers",
            summary:
              "Return clean validation messages and consistent JSON error payloads.",
          },
        ],
        projectSuggestion: {
          title: "Spring Boot Student Course Enrollment API",
          description:
            "Create a REST API with Spring Boot, bean validation, relational persistence, and JUnit service tests.",
        },
      },
      {
        level: "advanced",
        title: "Advanced Stage",
        goal: "Strengthen concurrency understanding, security hygiene, and container packaging.",
        skills: [
          {
            id: "jv-concurrency",
            title: "Java Concurrency & Thread-Safety Basics",
            summary:
              "Understand threads, immutability, and safe concurrent data structures.",
            prerequisitesNote: "Requires Core Java fluency",
          },
          {
            id: "jv-security-owasp",
            title: "Spring & Web API Security Hygiene",
            summary:
              "Apply input validation, safe configuration, and OWASP security basics.",
          },
          {
            id: "jv-docker",
            title: "Packaging Java Services with Docker",
            summary:
              "Containerize a Spring Boot JAR with environment-driven configuration.",
          },
        ],
        projectSuggestion: {
          title: "Containerized Task & Deadline API",
          description:
            "Build and Dockerize a documented Spring Boot REST API with validation, JUnit tests, and PostgreSQL.",
        },
      },
    ],
  },
];

export const LEARNING_RESOURCES: readonly LearningResourceItem[] = [
  {
    id: "res-mdn-html",
    title: "MDN Web Docs: HTML — Structuring the Web",
    description:
      "Official reference and beginner guides for semantic HTML elements, accessible forms, and document structure.",
    provider: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["HTML", "Semantic Markup", "Forms"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-mdn-css",
    title: "MDN Web Docs: CSS Layout & Styling",
    description:
      "Comprehensive official guide covering Flexbox, CSS Grid, responsive media queries, and styling fundamentals.",
    provider: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/CSS",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["CSS", "Flexbox", "Grid", "Responsive Design"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-mdn-accessibility",
    title: "MDN Web Docs: Web Accessibility",
    description:
      "Practical accessibility guidance for keyboard navigation, ARIA attributes, and semantic HTML.",
    provider: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Accessibility", "HTML", "UI"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-mdn-js-guide",
    title: "MDN Web Docs: JavaScript Guide",
    description:
      "Official JavaScript guide covering functions, objects, promises, modules, and browser APIs.",
    provider: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["JavaScript", "Async", "ES6+"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
    ],
  },
  {
    id: "res-javascript-info",
    title: "The Modern JavaScript Tutorial (JavaScript.info)",
    description:
      "Structured, free step-by-step JavaScript reference from language fundamentals through browser DOM and async flows.",
    provider: "JavaScript.info",
    url: "https://javascript.info/",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["JavaScript", "DOM", "Promises", "Fetch"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
    ],
  },
  {
    id: "res-freecodecamp-curriculum",
    title: "freeCodeCamp Free Interactive Curriculum",
    description:
      "Free, hands-on browser lessons and projects across HTML/CSS, JavaScript, backend APIs, Python, and relational databases.",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/",
    resourceType: "practice",
    difficulty: "beginner",
    skillTags: ["HTML", "CSS", "JavaScript", "Python", "SQL"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "data-analyst",
    ],
  },
  {
    id: "res-odin-foundations",
    title: "The Odin Project: Foundations Path",
    description:
      "Free, open-source beginner web development curriculum covering command line, Git, HTML, CSS, and JavaScript.",
    provider: "The Odin Project",
    url: "https://www.theodinproject.com/paths/foundations",
    resourceType: "course",
    difficulty: "beginner",
    skillTags: ["Git", "HTML", "CSS", "JavaScript"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-odin-fullstack-js",
    title: "The Odin Project: Full Stack JavaScript Path",
    description:
      "Free project-focused curriculum covering intermediate CSS, React, Node.js, Express, and databases.",
    provider: "The Odin Project",
    url: "https://www.theodinproject.com/paths/full-stack-javascript",
    resourceType: "course",
    difficulty: "intermediate",
    skillTags: ["React", "Node.js", "JavaScript", "Full Stack"],
    roadmapIds: ["frontend-developer", "fullstack-developer", "backend-developer"],
  },
  {
    id: "res-react-learn",
    title: "React Official Docs: Quick Start & Learn React",
    description:
      "Official interactive documentation explaining components, props, state, rendering, and hooks.",
    provider: "React Docs",
    url: "https://react.dev/learn",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["React", "Components", "Hooks"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-react-state",
    title: "React Official Docs: Managing State",
    description:
      "Official intermediate guide to structuring state cleanly, reducers, context, and avoiding redundant state.",
    provider: "React Docs",
    url: "https://react.dev/learn/managing-state",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["React", "State Management", "Architecture"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-typescript-handbook",
    title: "TypeScript Official Handbook",
    description:
      "Official TypeScript documentation covering types, interfaces, narrowing, generics, and strictness.",
    provider: "TypeScript",
    url: "https://www.typescriptlang.org/docs/handbook/intro.html",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["TypeScript", "Static Typing", "JavaScript"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
    ],
  },
  {
    id: "res-nextjs-docs",
    title: "Next.js Official Documentation",
    description:
      "Official Next.js reference for App Router layouts, route handlers, metadata, and production builds.",
    provider: "Next.js",
    url: "https://nextjs.org/docs",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["Next.js", "App Router", "React"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-nextjs-learn",
    title: "Next.js Official Learn Course",
    description:
      "Free guided tutorial walking through building a full-stack App Router application step by step.",
    provider: "Next.js",
    url: "https://nextjs.org/learn",
    resourceType: "course",
    difficulty: "intermediate",
    skillTags: ["Next.js", "Full Stack", "SQL", "TypeScript"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-tailwind-docs",
    title: "Tailwind CSS Official Documentation",
    description:
      "Searchable official reference for utility classes, responsive breakpoints, and accessible focus styles.",
    provider: "Tailwind CSS",
    url: "https://tailwindcss.com/docs",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Tailwind CSS", "CSS", "Responsive Design"],
    roadmapIds: ["frontend-developer", "fullstack-developer"],
  },
  {
    id: "res-git-docs",
    title: "Git Official Documentation & Pro Git Book",
    description:
      "Official reference manual and free Pro Git book covering commits, branching, merging, and rebasing.",
    provider: "Git",
    url: "https://git-scm.com/doc",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Git", "Version Control"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "data-analyst",
      "java-developer",
    ],
  },
  {
    id: "res-github-docs",
    title: "GitHub Docs: Get Started",
    description:
      "Official GitHub guides for repositories, pull requests, Markdown READMEs, and collaboration basics.",
    provider: "GitHub Docs",
    url: "https://docs.github.com/en/get-started",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["GitHub", "Git", "Collaboration"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "data-analyst",
      "java-developer",
    ],
  },
  {
    id: "res-mdn-http",
    title: "MDN Web Docs: An Overview of HTTP",
    description:
      "Clear explanation of HTTP requests, responses, methods, status codes, headers, and statelessness.",
    provider: "MDN Web Docs",
    url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["HTTP", "REST APIs", "Networking"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "java-developer",
    ],
  },
  {
    id: "res-nodejs-learn",
    title: "Node.js Official Learn: Introduction to Node.js",
    description:
      "Official introduction to Node.js runtime, npm scripts, asynchronous I/O, and server basics.",
    provider: "Node.js",
    url: "https://nodejs.org/en/learn/getting-started/introduction-to-nodejs",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Node.js", "JavaScript", "Backend"],
    roadmapIds: ["backend-developer", "fullstack-developer"],
  },
  {
    id: "res-express-guide",
    title: "Express.js Official Getting Started Guide",
    description:
      "Concise official documentation for routing, middleware, and REST API structure in Node.js.",
    provider: "Express.js",
    url: "https://expressjs.com/en/starter/installing.html",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["Express", "Node.js", "REST APIs"],
    roadmapIds: ["backend-developer", "fullstack-developer"],
  },
  {
    id: "res-sqlbolt",
    title: "SQLBolt: Interactive SQL Lessons",
    description:
      "Free browser-based interactive exercises for SELECT, JOIN, filtering, aggregations, and table updates.",
    provider: "SQLBolt",
    url: "https://sqlbolt.com/",
    resourceType: "practice",
    difficulty: "beginner",
    skillTags: ["SQL", "Joins", "Databases"],
    roadmapIds: [
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "data-analyst",
      "java-developer",
    ],
  },
  {
    id: "res-postgresql-tutorial",
    title: "PostgreSQL Official Tutorial",
    description:
      "Official PostgreSQL documentation covering tables, queries, joins, views, transactions, and window functions.",
    provider: "PostgreSQL",
    url: "https://www.postgresql.org/docs/current/tutorial.html",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["PostgreSQL", "SQL", "Databases"],
    roadmapIds: [
      "backend-developer",
      "fullstack-developer",
      "data-analyst",
      "java-developer",
    ],
  },
  {
    id: "res-python-tutorial",
    title: "Python Official Tutorial",
    description:
      "Official Python 3 tutorial covering data structures, modules, exceptions, classes, and standard library tours.",
    provider: "Python.org",
    url: "https://docs.python.org/3/tutorial/",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Python", "OOP", "Data Structures"],
    roadmapIds: ["python-developer", "backend-developer", "data-analyst"],
  },
  {
    id: "res-python-stdlib",
    title: "Python Standard Library Reference",
    description:
      "Official guide to built-in modules such as `pathlib`, `json`, `csv`, `datetime`, and `unittest`.",
    provider: "Python.org",
    url: "https://docs.python.org/3/library/index.html",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["Python", "Standard Library", "Automation"],
    roadmapIds: ["python-developer", "data-analyst"],
  },
  {
    id: "res-cs50x",
    title: "CS50x: Introduction to Computer Science",
    description:
      "Free Harvard OpenCourseWare lectures and problem sets covering C, Python, SQL, HTML/CSS, and JavaScript.",
    provider: "Harvard CS50",
    url: "https://cs50.harvard.edu/x/",
    resourceType: "course",
    difficulty: "beginner",
    skillTags: ["Computer Science", "Python", "SQL", "Web Basics"],
    roadmapIds: [
      "frontend-developer",
      "backend-developer",
      "fullstack-developer",
      "python-developer",
    ],
  },
  {
    id: "res-cs50p",
    title: "CS50P: Introduction to Programming with Python",
    description:
      "Free CS50 course focused on Python functions, exceptions, unit tests, file I/O, and OOP.",
    provider: "Harvard CS50",
    url: "https://cs50.harvard.edu/python/",
    resourceType: "course",
    difficulty: "beginner",
    skillTags: ["Python", "Unit Testing", "OOP"],
    roadmapIds: ["python-developer", "data-analyst", "backend-developer"],
  },
  {
    id: "res-cs50w",
    title: "CS50W: Web Programming with Python and JavaScript",
    description:
      "Free open courseware covering Git, HTML/CSS, Python, Django, SQL, JavaScript, and automated testing.",
    provider: "Harvard CS50",
    url: "https://cs50.harvard.edu/web/",
    resourceType: "course",
    difficulty: "intermediate",
    skillTags: ["Python", "Django", "JavaScript", "SQL"],
    roadmapIds: ["fullstack-developer", "python-developer", "backend-developer"],
  },
  {
    id: "res-fastapi-tutorial",
    title: "FastAPI Official User Guide & Tutorial",
    description:
      "Official step-by-step tutorial for typed Python REST APIs, request validation, and automatic OpenAPI docs.",
    provider: "FastAPI",
    url: "https://fastapi.tiangolo.com/tutorial/",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["FastAPI", "Python", "REST APIs", "Type Hints"],
    roadmapIds: ["python-developer", "backend-developer"],
  },
  {
    id: "res-django-tutorial",
    title: "Django Official First App Tutorial",
    description:
      "Official guide to building a database-backed Python web app using models, views, templates, and tests.",
    provider: "Django",
    url: "https://docs.djangoproject.com/en/stable/intro/tutorial01/",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["Django", "Python", "SQL"],
    roadmapIds: ["python-developer", "backend-developer", "fullstack-developer"],
  },
  {
    id: "res-pytest-docs",
    title: "pytest Official Getting Started Guide",
    description:
      "Official documentation for writing concise Python unit tests, assertions, and fixtures.",
    provider: "pytest",
    url: "https://docs.pytest.org/en/stable/getting-started.html",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["pytest", "Testing", "Python"],
    roadmapIds: ["python-developer", "backend-developer"],
  },
  {
    id: "res-kaggle-python",
    title: "Kaggle Learn: Python",
    description:
      "Short, free interactive notebooks covering essential Python syntax for data analysis.",
    provider: "Kaggle Learn",
    url: "https://www.kaggle.com/learn/python",
    resourceType: "practice",
    difficulty: "beginner",
    skillTags: ["Python", "Data Analysis"],
    roadmapIds: ["data-analyst", "python-developer"],
  },
  {
    id: "res-kaggle-pandas",
    title: "Kaggle Learn: Pandas",
    description:
      "Free hands-on exercises for creating, filtering, grouping, and combining DataFrames in Python.",
    provider: "Kaggle Learn",
    url: "https://www.kaggle.com/learn/pandas",
    resourceType: "practice",
    difficulty: "intermediate",
    skillTags: ["Pandas", "Python", "Data Cleaning"],
    roadmapIds: ["data-analyst", "python-developer"],
  },
  {
    id: "res-kaggle-sql",
    title: "Kaggle Learn: Intro to SQL",
    description:
      "Free interactive SQL practice notebooks covering SELECT, GROUP BY, ORDER BY, and JOIN queries.",
    provider: "Kaggle Learn",
    url: "https://www.kaggle.com/learn/intro-to-sql",
    resourceType: "practice",
    difficulty: "beginner",
    skillTags: ["SQL", "Data Analysis"],
    roadmapIds: ["data-analyst", "backend-developer"],
  },
  {
    id: "res-kaggle-viz",
    title: "Kaggle Learn: Data Visualization",
    description:
      "Free guided coding exercises for creating clear line, bar, scatter, and distribution plots.",
    provider: "Kaggle Learn",
    url: "https://www.kaggle.com/learn/data-visualization",
    resourceType: "practice",
    difficulty: "intermediate",
    skillTags: ["Data Visualization", "Python", "Charts"],
    roadmapIds: ["data-analyst"],
  },
  {
    id: "res-ms-learn",
    title: "Microsoft Learn: Free Technical & Data Training",
    description:
      "Free, self-paced modules covering data analytics fundamentals, SQL, Python, Git, and cloud concepts.",
    provider: "Microsoft Learn",
    url: "https://learn.microsoft.com/en-us/training/",
    resourceType: "course",
    difficulty: "beginner",
    skillTags: ["Data Analysis", "SQL", "Cloud", "Git"],
    roadmapIds: ["data-analyst", "backend-developer", "fullstack-developer"],
  },
  {
    id: "res-dev-java",
    title: "Dev.java: Learn Java",
    description:
      "Official Oracle Java learning portal covering Core Java syntax, OOP, Collections, Streams, and modern features.",
    provider: "Dev.java (Oracle)",
    url: "https://dev.java/learn/",
    resourceType: "documentation",
    difficulty: "beginner",
    skillTags: ["Java", "OOP", "Collections"],
    roadmapIds: ["java-developer", "backend-developer"],
  },
  {
    id: "res-oracle-java-tutorials",
    title: "Oracle Java SE Tutorials",
    description:
      "Classic official Java tutorials covering classes, interfaces, generics, exceptions, JDBC, and concurrency.",
    provider: "Oracle Java Docs",
    url: "https://docs.oracle.com/javase/tutorial/",
    resourceType: "documentation",
    difficulty: "intermediate",
    skillTags: ["Java", "Generics", "Concurrency", "JDBC"],
    roadmapIds: ["java-developer"],
  },
  {
    id: "res-spring-guides",
    title: "Spring Official Getting Started Guides",
    description:
      "Practical official walkthroughs for building RESTful web services, data access, and validation with Spring Boot.",
    provider: "Spring",
    url: "https://spring.io/guides",
    resourceType: "practice",
    difficulty: "intermediate",
    skillTags: ["Spring Boot", "Java", "REST APIs"],
    roadmapIds: ["java-developer", "backend-developer"],
  },
  {
    id: "res-owasp-top10",
    title: "OWASP Top 10 Web Application Security Risks",
    description:
      "Authoritative free reference explaining common web vulnerabilities like broken access control and injection.",
    provider: "OWASP",
    url: "https://owasp.org/www-project-top-ten/",
    resourceType: "documentation",
    difficulty: "advanced",
    skillTags: ["Security", "OWASP", "APIs"],
    roadmapIds: [
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "java-developer",
    ],
  },
  {
    id: "res-docker-get-started",
    title: "Docker Official Get Started Guide",
    description:
      "Official walkthrough introducing containers, images, Dockerfiles, and multi-container local setups.",
    provider: "Docker Docs",
    url: "https://docs.docker.com/get-started/",
    resourceType: "documentation",
    difficulty: "advanced",
    skillTags: ["Docker", "Containers", "Deployment"],
    roadmapIds: [
      "backend-developer",
      "fullstack-developer",
      "python-developer",
      "java-developer",
    ],
  },
];
