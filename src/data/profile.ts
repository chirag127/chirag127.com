/**
 * All public profile content for chirag127.com, in one place.
 * Source: the public GitHub repo chirag127/chirag-me (resume and work pages).
 * Never add phone numbers, pay, family, home or office city, or job-search details here.
 * tests/unit/privacy.test.ts scans the built site for those.
 */

export const SITE = {
  url: 'https://chirag127.com',
  name: 'Chirag Singhal',
  role: 'Backend and Applied AI Engineer',
  email: 'chirag@oriz.in',
  github: 'https://github.com/chirag127',
  githubUser: 'chirag127',
  linkedin: 'https://www.linkedin.com/in/chirag127/',
  devto: 'https://dev.to/chirag127',
  oriz: 'https://oriz.in/',
  avatar: 'https://avatars.githubusercontent.com/u/76880977?v=4',
  location: 'India',
  source: 'https://github.com/chirag127/chirag127.com',
  npm: 'https://www.npmjs.com/~chirag127',
  reddit: 'https://www.reddit.com/user/chirag127/',
} as const;

export const MAILTO = `mailto:${SITE.email}?subject=${encodeURIComponent('Hello from chirag127.com')}`;

export const SUMMARY =
  'Software engineer with 3+ years across backend, full-stack and applied AI. I build APIs, event-driven pipelines, retrieval (RAG) systems and tools for AI agents. At Tata Consultancy Services I work on SAP CPQ (Configure, Price, Quote) and Lead-to-Cash, and build AI tooling that speeds up that work. Outside the day job I build oriz.in, a family of free, privacy-first web tools, and open-source MCP servers.';

export const HIGHLIGHTS = [
  {
    title: 'Backend engineering',
    text: 'Python, Node.js and Go services. REST and gRPC APIs, Kafka event pipelines, PostgreSQL, MongoDB and Redis, with tests and CI/CD.',
  },
  {
    title: 'Applied AI and GenAI',
    text: 'Hybrid RAG (dense plus BM25, fusion, reranking), retrieval evaluation, multi-provider LLM clients, MCP servers and agent tooling.',
  },
  {
    title: 'SAP CPQ and Lead-to-Cash',
    text: 'Day-to-day support of an enterprise configure-price-quote platform across 20+ functional areas, from pricing to order management.',
  },
] as const;

export interface Role {
  title: string;
  org: string;
  mode: string;
  start: string;
  end: string;
  startIso: string;
  endIso?: string;
  stack: string[];
  points: string[];
}

export const ROLES: Role[] = [
  {
    title: 'Software Engineer',
    org: 'Tata Consultancy Services',
    mode: 'India',
    start: 'Jun 2025',
    end: 'Present',
    startIso: '2025-06',
    stack: ['SAP CPQ', 'Lead-to-Cash', 'Python', 'Hybrid RAG', 'React'],
    points: [
      'Support the SAP CPQ (Configure, Price, Quote) Lead-to-Cash platform across 20+ functional areas: bill of materials and pricing, opportunity management, quote info and terms, deal reviews and approvals, provisioning, contracting, order-based value (OBV) and public cloud order management.',
      'Built a hybrid-RAG search and documentation system over the CPQ onboarding knowledge base (100+ videos, 40+ decks): dense embeddings plus BM25 plus reranking, on an approved internal AI platform.',
      'Automate pricing and configuration validation, testing and CI/CD workflows in Python.',
      'Build React dashboards that show backend configuration state.',
      'Diagnose configuration, pricing and quote-lifecycle issues in an Agile team.',
    ],
  },
  {
    title: 'Software Developer, Full Stack',
    org: 'QRsay.com',
    mode: 'Remote',
    start: 'Jul 2023',
    end: 'May 2025',
    startIso: '2023-07',
    endIso: '2025-05',
    stack: ['Python', 'Node.js', 'MongoDB', 'Kafka', 'Redis', 'Razorpay'],
    points: [
      'Built and maintained a food-commerce platform end to end with Python, Node.js and MongoDB.',
      'Designed an event-driven order pipeline on Apache Kafka that keeps orders in sync across outlets under peak load.',
      'Integrated the Razorpay payment gateway with HMAC-verified webhooks.',
      'Cut API response times with query optimisation, indexing and Redis caching. Built React components.',
    ],
  },
];

export const CPQ_COMPETENCIES = [
  {
    area: 'Product configuration',
    text: 'Bill of materials, configurable products, attributes, compatibility rules and product hierarchies.',
  },
  {
    area: 'Pricing and quoting',
    text: 'Pricing rules, discount structures, quote design, proposal documents and deal review workflows.',
  },
  {
    area: 'Lead-to-Cash flow',
    text: 'Opportunity management, quote info and terms, contracting, provisioning, OBV and cloud order management.',
  },
  {
    area: 'Automation',
    text: 'Python checks for pricing and configuration, regression tests and CI/CD for quote-lifecycle changes.',
  },
  {
    area: 'Knowledge systems',
    text: 'Hybrid-RAG search over onboarding material so new team members find answers faster.',
  },
] as const;

export interface FeaturedProject {
  name: string;
  repo: string | null;
  url: string;
  live?: string;
  track: 'Applied AI' | 'Backend' | 'Platform' | 'Product';
  text: string;
  tech: string[];
}

/** Curated, AI and backend first. Stars, archive state and last push come from GitHub at build time. */
export const FEATURED: FeaturedProject[] = [
  {
    name: 'rag-lens',
    repo: 'rag-lens',
    url: 'https://github.com/chirag127/rag-lens',
    track: 'Applied AI',
    text: 'Hybrid-RAG service: dense embeddings plus BM25, reciprocal rank fusion and cross-encoder reranking over LanceDB, served with FastAPI and Docker. A retrieval eval suite reports Recall@k, MRR and nDCG.',
    tech: ['Python', 'FastAPI', 'LanceDB', 'RAG', 'Evals'],
  },
  {
    name: 'Clear-Thought MCP Server',
    repo: 'Clear-Thought-MCP-server',
    url: 'https://github.com/chirag127/Clear-Thought-MCP-server',
    track: 'Applied AI',
    text: 'Model Context Protocol server that gives AI agents structured-thinking tools: sequential thinking, mental models, debugging approaches, decision frameworks and more.',
    tech: ['TypeScript', 'MCP SDK'],
  },
  {
    name: 'go-vault',
    repo: 'go-vault',
    url: 'https://github.com/chirag127/go-vault',
    track: 'Backend',
    text: 'Go gRPC microservice with Protocol Buffers, PostgreSQL through pgx, a Redis read-through cache and rate limiting, Prometheus metrics and graceful shutdown.',
    tech: ['Go', 'gRPC', 'PostgreSQL', 'Redis', 'Prometheus'],
  },
  {
    name: 'agent-plugins',
    repo: 'agent-plugins',
    url: 'https://github.com/chirag127/agent-plugins',
    track: 'Applied AI',
    text: 'Marketplace of open-source plugins for AI coding agents: skills, sub-agents, MCP servers and hooks, generated from one source for several agent tools.',
    tech: ['TypeScript', 'Claude Code', 'MCP'],
  },
  {
    name: 'Stochastic-Thinking MCP Server',
    repo: 'Stochastic-Thinking-MCP-Server',
    url: 'https://github.com/chirag127/Stochastic-Thinking-MCP-Server',
    track: 'Applied AI',
    text: 'MCP server that exposes probabilistic and Bayesian reasoning methods to agents.',
    tech: ['JavaScript', 'MCP SDK'],
  },
  {
    name: 'oz-ai',
    repo: 'oz-ai',
    url: 'https://github.com/chirag127/oz-ai',
    track: 'Applied AI',
    text: 'Keyless, multi-provider LLM client used across the oriz.in sites, with provider fallback.',
    tech: ['TypeScript', 'LLM APIs'],
  },
  {
    name: 'OmniDistribute',
    repo: 'OmniDistribute',
    url: 'https://github.com/chirag127/OmniDistribute',
    track: 'Backend',
    text: 'Idempotent content-distribution engine that publishes one Markdown source to many platforms. Adapter pattern with circuit breaker and retry for at-least-once delivery.',
    tech: ['TypeScript', 'Adapters', 'Resilience'],
  },
  {
    name: 'deploy-kit',
    repo: 'deploy-kit',
    url: 'https://github.com/chirag127/deploy-kit',
    track: 'Platform',
    text: 'Reference GitOps deployment: Kustomize and Helm manifests (HPA, probes, NetworkPolicy), Terraform, Argo CD, Prometheus and Grafana.',
    tech: ['Kubernetes', 'Terraform', 'Argo CD'],
  },
  {
    name: 'bookmark-mind',
    repo: 'bookmark-mind-bs-ext',
    url: 'https://github.com/chirag127/bookmark-mind-bs-ext',
    track: 'Product',
    text: 'Browser extension that sorts bookmarks into categories with an LLM and lets you chat over saved links. Bring your own key for any OpenAI-compatible endpoint; keys stay on the device.',
    tech: ['JavaScript', 'Browser extension', 'LLM'],
  },
  {
    name: 'oriz.in',
    repo: 'oriz.in',
    url: 'https://github.com/chirag127/oriz.in',
    live: 'https://oriz.in/',
    track: 'Product',
    text: 'A family of free, privacy-first web tools and live-data pages. Compute runs in the browser or on Cloudflare Workers.',
    tech: ['Astro', 'TypeScript', 'Cloudflare Workers'],
  },
  {
    name: 'olivia',
    repo: 'olivia',
    url: 'https://github.com/chirag127/olivia',
    track: 'Applied AI',
    text: 'Windows voice assistant with fully offline speech recognition through local faster-whisper and a plugin architecture.',
    tech: ['Python', 'Whisper'],
  },
];

export const SKILL_GROUPS = [
  { title: 'Languages', items: ['Python (advanced)', 'TypeScript', 'JavaScript', 'Go', 'SQL', 'Bash'] },
  {
    title: 'Backend',
    items: [
      'Node.js',
      'FastAPI',
      'Flask',
      'Express',
      'REST APIs',
      'gRPC and Protocol Buffers',
      'Microservices',
      'Apache Kafka',
      'OAuth2',
    ],
  },
  {
    title: 'Applied AI and LLMs',
    items: [
      'RAG pipelines (dense, BM25, RRF, reranking)',
      'Vector search (LanceDB)',
      'Retrieval and LLM evals (Recall@k, MRR, nDCG, LLM-as-judge)',
      'MCP server development',
      'Multi-agent orchestration and tool calling',
      'Multi-provider LLMs (Gemini, Groq, Mistral, NVIDIA NIM, Cohere)',
      'Prompt engineering',
      'Scraping (Playwright, httpx, BeautifulSoup)',
    ],
  },
  {
    title: 'SAP CPQ and Lead-to-Cash',
    items: [
      'SAP CPQ configuration and pricing',
      'Quote lifecycle',
      'Deal reviews and approvals',
      'Contracting and provisioning',
      'Cloud order management',
      'Python automation for CPQ checks',
    ],
  },
  {
    title: 'Data',
    items: ['PostgreSQL (Neon, Supabase, pgx)', 'MongoDB', 'Redis and Upstash', 'Turso (SQLite at the edge)'],
  },
  {
    title: 'Cloud and DevOps',
    items: [
      'Docker',
      'Kubernetes (Kustomize, Helm)',
      'Terraform',
      'Argo CD',
      'Prometheus and Grafana',
      'OpenTelemetry',
      'Cloudflare Workers',
      'GitHub Actions',
    ],
  },
  { title: 'Frontend', items: ['React', 'Astro', 'Accessible HTML and CSS', 'PWAs', 'Browser extensions'] },
  {
    title: 'Practices',
    items: [
      'System design (HLD and LLD)',
      'Distributed systems',
      'TDD and integration testing',
      'Observability',
      'Agile',
    ],
  },
] as const;

export const EDUCATION = [
  {
    title: 'B.Tech, Computer Science and Engineering',
    org: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)',
    years: '2020 to 2024',
    note: 'Rank 1 in the CSE branch (college topper).',
  },
  { title: 'CBSE Class XII, Science', org: 'CBSE', years: '2020', note: 'Scored 97%.' },
] as const;

export const HONOURS = [
  'JEE Advanced 2020: All India Rank 11870.',
  'Claude Certified Associate, Foundations (Anthropic, 2026).',
] as const;

export const CERTIFICATIONS = [
  {
    title: 'Claude Certified Associate, Foundations',
    issuer: 'Anthropic',
    year: '2026',
    url: 'https://www.anthropic.com/',
    skills: ['Claude', 'LLMs', 'Prompting', 'Agents'],
    note: 'The credential that matches the work: agent tooling and MCP servers, built and shipped.',
  },
] as const;

/** Completed through Udemy Business, provided by the employer. Each entry is [course, author]. */
export const COURSES: { group: string; courses: [string, string][] }[] = [
  {
    group: 'AI and LLMs',
    courses: [
      ['Claude Code: The Practical Guide', 'Academind, Maximilian Schwarzmüller'],
      ['Generative AI for Beginners', 'Aakriti E-Learning'],
      ['Executive Briefing: AI and ChatGPT', 'Kirill Eremenko, SuperDataScience'],
      ['Intro to MCP (Model Context Protocol)', 'Yash Thakker'],
      ['AI Ethics and Responsible Use', 'Aggarwal, Singla'],
      ['Vibe Coding from Scratch', 'Federico Garay'],
    ],
  },
  { group: 'Machine learning', courses: [['Intro to ML for Data Engineers', 'Mike West']] },
  {
    group: 'Python',
    courses: [
      ['Python for Beginners (Python 3)', 'Jason Cannon'],
      ['Practical Python Step by Step (Python 3)', 'Edouard Renard'],
      ['Automate the Boring Stuff with Python', 'Al Sweigart'],
    ],
  },
  {
    group: 'Compliance',
    courses: [
      ['EU AI Act Compliance Masterclass 2026', 'Taimur Ijlal'],
      ['Credit Card Security Basics', 'Carrie White'],
    ],
  },
  { group: 'JavaScript', courses: [['Master KnockoutJS: JavaScript MVVM', 'SkillBakery Studio']] },
  {
    group: 'Productivity',
    courses: [
      ['Agile Project Management in 30 Minutes', 'Crystal Richards'],
      ['A Mini Course on Time Management', 'Brandon Hakim'],
    ],
  },
  {
    group: 'Soft skills',
    courses: [
      ['Write Better Emails', 'Hassan Osman'],
      ['Building Your English Brain', 'Luke Priddy'],
      ['Negotiation Secrets for Master Negotiators', 'Dr. Claudia Winkler'],
      ['Successful Negotiation: Master Your Negotiating Skills', 'Chris Croft'],
    ],
  },
];
