/**
 * Single source of truth for all site copy.
 *
 * Rendering rules:
 * - Bullets use `**...**` to mark quantified metrics / key phrases. A small
 *   emphasis helper in the work section splits on `**`; never inject HTML.
 * - Display strings set in JOGRUNGE must stay ASCII (the subset only ships
 *   A-Z and the glyphs of the five section titles). Body copy uses real
 *   punctuation: — · × ’ °.
 * - No `new Date()` / `Date.now()` anywhere: `cacheComponents` is on, so the
 *   footer year is the constant below.
 */

export type Profile = {
  name: string;
  headline: string;
  location: string;
  summary: string;
  github: string;
  linkedin: string;
};

export type Education = {
  school: string;
  degree: string;
  dates: string;
  gpa: string;
};

export type WorkEntry = {
  kind: "work" | "project";
  year: string;
  role: string;
  org?: string;
  location?: string;
  dates: string;
  bullets: string[];
  stack?: string[];
};

export type SkillGroup = {
  label: string;
  items: string[];
};

export const profile: Profile = {
  name: "Mattias Wong",
  headline: "",
  location: "Vancouver, BC",
  summary:
    "Hi! My name is Mattias and I am a 4th year student at the University of British Columbia with extensive fullstack development experience, across 3 co-ops. I am most interested in exploring the intersection of AI and healthcare, and other applications of technology for good.",
  github: "https://github.com/mattiaswong6",
  linkedin: "https://www.linkedin.com/in/mattias-wong-b28561290/",
};

export const education: Education = {
  school: "University of British Columbia",
  degree: "BSc Computer Science",
  dates: "2022 — 2028",
  gpa: "4.10",
};

export const work: WorkEntry[] = [
  {
    kind: "work",
    year: "2026—",
    role: "Software Engineer Intern",
    org: "OSI Maritime Systems",
    location: "Vancouver, BC",
    dates: "May 2026 — Present",
    bullets: [
      "Developed a full-stack, self-hosted AI chatbot service with a RAG server, enabling a **team of 80** engineers to **query Controlled Goods-regulated code**, replacing external cloud-based services",
      "Implemented the **Role Based Access Control** system and admin dashboard using Row-Level Security, Windows Active Directory, and RESTful endpoints, improving granularity of user authorization on the RAG database",
      "Increased backend test coverage from **17% to 99%** and contributed to a new deployment pipeline, improving reliability and streamlining CI/CD",
    ],
  },
  {
    kind: "work",
    year: "2025",
    role: "DevOps Engineer Intern",
    org: "Ericsson",
    location: "Toronto, ON",
    dates: "May 2025 — Aug 2025",
    bullets: [
      "Built a GitLab security scanning pipeline for Docker images in Azure Container Registry, identifying **2,000+ CVEs**; upgraded 139 libraries and resolved **99%** of detected vulnerabilities",
      "Developed automated sanity tests to validate deployment health across **1,800+ pods and 200+ Helm releases** per dev/prod environment, reducing time to detect deployment issues",
      "Participated in Agile processes and utilized Jira for task management",
    ],
  },
  {
    kind: "work",
    year: "2024",
    role: "Software Engineer Intern",
    org: "UBC Faculty of Medicine",
    location: "Vancouver, BC",
    dates: "Sep 2024 — Apr 2025",
    bullets: [
      "Developed Mr. Kato, a full-stack AI education tool for medical students to practice patient interaction and forming differential diagnosis",
      "Designed and implemented case-specific LLM prompts for realistic preceptor and patient interactions, guiding students through questioning and differential diagnosis formation",
      "Built real-time text and audio streaming using React, FastAPI, and the OpenAI API, enabling **low-latency conversational simulations**",
      "Presented Mr. Kato to the Department of Emergency Medicine at UBC and at the Technology Enhanced Classroom (TEC) Expo, securing board approval for Beta testing with **80 UBC medical students**",
    ],
  },
  {
    kind: "project",
    year: "2024",
    role: "Electric Formula Race Car",
    org: "UBC Formula Electric Design Team",
    dates: "Sep 2024 — Dec 2025",
    stack: ["C", "C++", "STM32", "FreeRTOS", "CAN"],
    bullets: [
      "Developed C/C++ drivers for the LTC6813 battery monitor to support cell voltage/temperature measurement, cell balancing, open-wire detection, and ADC accuracy testing",
      "Implemented thermistor temperature conversion using linear interpolation and lookup tables",
      "Developed a CAN-based diagnostics mode to calculate and broadcast battery health metrics, including min/max cell voltage and temperature and average pack voltage, enabling real-time battery troubleshooting",
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    label: "Languages",
    items: ["Java", "Python", "C", "C++", "SQL", "JavaScript", "HTML/CSS", "R"],
  },
  {
    label: "Frameworks",
    items: ["React", "Vue", "FastAPI", "Flask", "Node.js", "Tailwind"],
  },
  {
    label: "Infrastructure",
    items: [
      "Docker",
      "Kubernetes",
      "Helm",
      "GitLab",
      "Azure",
      "Linux",
      "IIS",
      "Git",
      "Gerrit",
      "GitHub",
    ],
  },
  {
    label: "Data & AI",
    items: [
      "PostgreSQL",
      "SQLAlchemy",
      "ParadeDB",
      "Alembic",
      "Langfuse",
      "LiteLLM",
      "vLLM",
      "pandas",
      "NumPy",
      "RESTful APIs",
      "RBAC",
      "RLS",
    ],
  },
];

export const nav = [
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
] as const;

export const photo = {
  coords: "",
  place: "",
} as const;

/** Static shell: never derive this from the clock. */
export const footerYear = 2026;
