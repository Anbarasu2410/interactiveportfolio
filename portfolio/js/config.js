/**
 * ============================================================================
 * PORTFOLIO CONFIGURATION — ANBARASU (FULL STACK DEVELOPER)
 * Edit this file to update your details, links, projects, or media paths.
 * Keep quotes and commas intact.
 * ============================================================================
 */
window.PORTFOLIO_CONFIG = {
  // Brand & Hero (Page 1)
  brandName: "ANBARASU",
  fullName: "Anbarasu",
  role: "Full Stack Developer",
  tagline: "Architecting full-stack web apps, scalable APIs, and AI-powered tools.",
  subTagline: "Every great system starts in the dark. Keep scrolling, it's developing.",
  heroBadge: "THE DARKROOM — A 3D PORTFOLIO",

  // Theme & Media
  // Your 6 Google Flow videos in assets/videos/ (01-light.mp4 .. 06-contact.mp4).
  // Set videoScale > 1 (e.g. 1.04) only for landscape videos; portrait videos stay uncropped so faces stay visible.
  videoScale: 1.0,
  scenes: [
    { id: "light",      video: "assets/videos/01-light.mp4",      label: "01 · Safelight" },
    { id: "developing", video: "assets/videos/02-developing.mp4", label: "02 · Developing" },
    { id: "projects",   video: "assets/videos/03-projects.mp4",   label: "03 · Prints" },
    { id: "about",      video: "assets/videos/04-about.mp4",      label: "04 · Story" },
    { id: "skills",     video: "assets/videos/05-skills.mp4",     label: "05 · Film Strip" },
    { id: "contact",    video: "assets/videos/06-contact.mp4",    label: "06 · Contact" }
  ],

  // Page 2: Developing Idea (Featured Project)
  developingQuote: "Every project starts as a blank sheet. Then I develop it, layer by layer.",
  featuredProjectIndex: 0, // Index in the `projects` array below (0 = AI Repository Assistant)

  // Page 3: 3 Clipped Project Prints
  projects: [
    {
      num: "01",
      title: "AI Repository Assistant",
      subtitle: "CodeAssist-AI · Semantic Repo Intelligence",
      stack: ["FastAPI", "Next.js 14", "TypeScript", "MongoDB"],
      image: "assets/projects/project-1.svg",
      summary:
        "An AI-powered assistant for analyzing GitHub repositories using semantic search and repository-aware retrieval, pairing FastAPI backend services with a Next.js 14 interface.",
      highlights: [
        "Created an AI assistant for analyzing GitHub repositories",
        "Implemented semantic search for repository-aware retrieval",
        "Connected FastAPI services with a Next.js 14 interface"
      ],
      liveUrl: "https://github.com/Anbarasu2410/CodeAssist-AI",
      ctaLabel: "View Repository"
    },
    {
      num: "02",
      title: "AI Meeting Assistant",
      subtitle: "Real-Time Transcription & Interactive Chat",
      stack: ["Next.js", "TypeScript", "Tailwind CSS", "Live APIs"],
      image: "assets/projects/project-2.svg",
      summary:
        "A real-time transcription and meeting chat web application powered by live APIs and a responsive Next.js and TypeScript user interface.",
      highlights: [
        "Developed a real-time transcription and meeting chat application",
        "Configured live APIs for transcription and interactive communication",
        "Designed a responsive Next.js and TypeScript user interface"
      ],
      liveUrl: "https://live-suggestion-ol3og9l5m-anbuarasu2017-gmailcoms-projects.vercel.app/",
      ctaLabel: "Open Live App"
    },
    {
      num: "03",
      title: "BreakPoint — VS Code Extension",
      subtitle: "Published Developer Productivity Tool",
      stack: ["TypeScript", "VS Code APIs", "File Hashing"],
      image: "assets/projects/project-3.svg",
      summary:
        "Published on the VS Code Marketplace. Uses file-hash checkpoints to detect modified source files and integrates Diff View, Activity Bar, and Status Bar workflows.",
      highlights: [
        "Published a developer productivity extension on the VS Code Marketplace",
        "Engineered file-hash checkpoints to identify modified source files",
        "Added 3 IDE features: Diff View, Activity Bar, and Status Bar"
      ],
      liveUrl: "https://marketplace.visualstudio.com/items?itemName=Anbarasu24.breakpoint",
      ctaLabel: "VS Code Marketplace"
    }
  ],

  // Page 4: About / Story So Far
  about: {
    eyebrow: "ABOUT ME",
    heading: "THE STORY SO FAR",
    summary:
      "Full Stack Developer building end-to-end web apps, REST APIs, authentication systems, database-driven platforms, real-time features, and AI-assisted tools using Next.js 14, React.js, TypeScript, Node.js, and Express.js.",
    pinnedNotes: [
      "Spiritminetech · Software Developer (Oct 2025 – Present): Engineered 10+ production REST APIs & cut MongoDB latency by 25%.",
      "Cavin Infotech · Software Developer Intern (Jul – Sep 2024): Built Spring Boot JWT APIs, React UI & 15+ Playwright E2E tests.",
      "B.E Computer Science · NPR College of Engineering (CGPA 7.7) · Certified in Generative & Agentic AI and SQL."
    ],
    interests: [
      "Full Stack Systems",
      "Generative AI",
      "API Architecture",
      "Developer Tools",
      "UI Engineering"
    ],
    stats: [
      { value: 10, suffix: "+", label: "Production APIs" },
      { value: 25, suffix: "%", label: "Faster DB Queries" },
      { value: 15, suffix: "+", label: "Playwright Tests" }
    ],
    experience: [
      {
        role: "Software Developer",
        company: "Spiritminetech, Madurai (Remote)",
        period: "Oct 2025 – Present",
        points: [
          "Engineered 10+ REST APIs for production web applications",
          "Optimized MongoDB queries, improving API response time by 25%",
          "Delivered backend services supporting 5+ application workflows"
        ]
      },
      {
        role: "Software Developer Intern",
        company: "Cavin Infotech",
        period: "Jul 2024 – Sep 2024",
        points: [
          "Engineered Spring Boot REST APIs with JWT-based authentication",
          "Automated 15+ Playwright tests, reducing manual testing effort by 40%",
          "Designed reusable React JS components for responsive web interfaces"
        ]
      }
    ],
    education: "B.E Computer Science · NPR College of Engineering (CGPA: 7.7)",
    certifications: [
      "Full Stack Generative and Agentic AI with Python (Udemy — Hitesh Choudhary & Piyush Garg)",
      "SQL Fundamentals (HackerRank)"
    ]
  },

  // Page 5: Skills Light Table
  skillsTitle: "TOOLS I DEVELOP IDEAS WITH",
  skills: [
    {
      category: "Frontend & Full Stack",
      percent: 90,
      items: "Next.js 14 · React.js · Tailwind CSS · TypeScript"
    },
    {
      category: "Backend & APIs",
      percent: 92,
      items: "Node.js · Express.js · REST APIs · JWT Auth"
    },
    {
      category: "Databases & ORM",
      percent: 88,
      items: "MongoDB · PostgreSQL · SQL · Prisma ORM"
    },
    {
      category: "AI / ML & Developer Tools",
      percent: 85,
      items: "Groq API · OpenAI API · Git · GitHub · Postman · VS Code"
    }
  ],

  // Page 6: Contact Print
  contact: {
    eyebrow: "LET'S CAPTURE THE NEXT ONE",
    heading: "CONTACT",
    email: "anbuarasu2017@gmail.com",
    phone: "+916380144865",
    links: [
      { label: "Email", url: "mailto:anbuarasu2017@gmail.com" },
      { label: "GitHub", url: "https://github.com/Anbarasu2410" },
      { label: "LinkedIn", url: "https://www.linkedin.com/in/anbarasu24/" },
      { label: "WhatsApp", url: "https://wa.me/916380144865" }
    ]
  }
};

