/**
 * Public "Me" content for chirag127.com, carried over from the public chirag127/chirag-me repo
 * (src/pages/me/*.astro, read from GitHub on 2026-12-10) and lightly edited for accuracy.
 * Never add phone numbers, pay, family details, home or office city, or job-search targets here.
 */

export interface Titled {
  title: string;
  body: string;
}

export const INTERESTS = [
  'AI and LLMs',
  'Open source',
  'MCP servers',
  'Personal knowledge management',
  'Backend engineering',
  'Music',
] as const;

export const STORY = {
  origin: [
    {
      title: 'The seed',
      body: 'Started as a scratchpad for personal utilities. Grew into a family of repos with shared branding, shared infrastructure and shared rules.',
    },
    {
      title: 'The taste',
      body: 'Free tier only. No card on file. Static by default. Every rule written down in plain Markdown knowledge files.',
    },
    { title: 'The path forward', body: 'A 100-year lens: build things that outlive the tools that made them.' },
  ],
  longGame: [
    {
      title: 'Storage',
      body: 'Git first, mirrored to more than one host. Any surviving copy preserves the whole tree.',
    },
    {
      title: 'Format',
      body: 'Plain Markdown with Open Knowledge Format frontmatter. No proprietary databases and no artefacts that need a special runtime.',
    },
    {
      title: 'Hosting',
      body: 'Static HTML on free tiers. If every host disappears, the repos still render locally from a clone.',
    },
    { title: 'Licence', body: 'MIT for code and CC-BY-4.0 for prose, with explicit rights to copy and fork.' },
  ],
  openQuestions: [
    { title: 'Craft', body: 'How do I balance breadth (many small repos) with depth (fewer, deeper ones)?' },
    {
      title: 'Business',
      body: 'Can free tools stay sustainable on sponsorships alone, or do they need a supporting layer?',
    },
    {
      title: 'Life',
      body: 'What is the smallest set of habits that actually compounds? Journaling suggests fewer than I thought.',
    },
  ],
} as const;

export const TIMELINE = [
  {
    range: '2026',
    items: [
      ['Dec', 'Rebuilt this site on Astro 7 with React islands and the default shadcn/ui look.'],
      ['Jun', 'Adopted the Open Knowledge Format for all project notes.'],
      ['May', 'Shipped agent-config parity across Claude Code, OpenCode, Kilo and Antigravity.'],
    ],
  },
  {
    range: '2025',
    items: [
      ['Jun', 'Joined Tata Consultancy Services as a Software Engineer on SAP CPQ and Lead-to-Cash.'],
      ['Q3', 'Extracted a shared Astro template from three sites.'],
    ],
  },
  {
    range: '2023 to 2025',
    items: [
      ['Jul 2023', 'Software Developer, Full Stack, at QRsay.com (remote): order pipelines, payments and caching.'],
    ],
  },
  { range: '2020 to 2024', items: [['', 'B.Tech in Computer Science and Engineering. Rank 1 in the branch.']] },
  { range: '2020', items: [['', 'CBSE Class XII, 97%. JEE Advanced 2020, All India Rank 11870.']] },
] as const;

export const ACHIEVEMENTS = {
  Software: [
    'Hundreds of public repositories on GitHub, most of them MIT licensed.',
    'Open-source MCP servers used with AI coding agents.',
    'Contributions to upstream open-source tools, including MCP servers and agent CLIs.',
  ],
  Writing: ['A public, cross-referenced Open Knowledge Format bundle.', 'Technical articles on DEV.'],
} as const;

export const MANIFESTO: Titled[] = [
  {
    title: 'Small over large',
    body: 'Small static sites. Small packages. Small commits. Small decisions, well cited.',
  },
  { title: 'Public over private', body: 'Public knowledge and public code by default. The exception is private.' },
  {
    title: 'Durable over disposable',
    body: 'Plain Markdown, Git first, more than one mirror. If every commercial host dies tomorrow, the archive still renders from a clone.',
  },
  { title: 'Free over paid', body: 'No card on file and no subscriptions for anything I run.' },
  { title: 'Agents over apps', body: 'Composable agent skills beat single-vendor apps. MCP is the common language.' },
];

export const VALUES: Titled[] = [
  {
    title: 'Free tier or nothing',
    body: 'No card on file. This rule has ruled out several popular services. It is a values lock, not a preference.',
  },
  {
    title: 'Free to use',
    body: 'No paywalls or Pro tiers on what I ship. Support comes from sponsorships and donations.',
  },
  {
    title: 'Deletion over archival',
    body: 'Superseded knowledge is deleted. Git history is the audit trail. Status flags rot faster than files.',
  },
  { title: 'Parallel by default', body: 'Independent work fans out. Sequential is a bug.' },
  { title: 'Read before edit', body: 'No memory-only claims about a project. Cite the file and line or do not cite.' },
];

export const DECISION_PRINCIPLES: Titled[] = [
  {
    title: 'Deep modules over shallow',
    body: 'Narrow interface, thick implementation (Ousterhout, chapter 4). Every new file justifies its own surface.',
  },
  { title: 'Delete instead of flag', body: 'Superseded knowledge is removed. History is the audit trail.' },
  {
    title: 'Search twice before deciding',
    body: 'No memory-only answers about pricing, tool availability or library status. Two independent sources minimum.',
  },
  { title: 'One decision, one commit', body: 'When a decision lands, write the file and commit it in the same turn.' },
];

export const GOALS_2026 = {
  Shipping: [
    'A complete personal site with every page and feed in one place',
    'Own repositories at a green health check',
    'Agent tooling parity across four coding agents',
  ],
  Learning: ['Read 24 books', 'Contribute to 12 upstream open-source repositories'],
  Health: ['10,000 steps a day, tracked publicly', 'A fixed sleep window'],
} as const;

export const GOALS_2030: Titled[] = [
  {
    title: 'Craft',
    body: 'Ship one library other engineers depend on, measurable through downloads and real issue traffic.',
  },
  { title: 'Autonomy', body: 'Work on my own stack with zero recurring paid dependencies for anything I run.' },
  { title: 'Community', body: 'A durable open-knowledge exchange between people and their agents.' },
  { title: 'Health', body: 'Top-decile cardio fitness for my age, or an honest note on why I chose not to.' },
];

export const LIFE_GOALS: Titled[] = [
  { title: 'Build tools that outlive me', body: 'Small, static, permissively licensed and ready to hand over.' },
  { title: 'Leave a searchable trail', body: 'Notes, decisions and code: public, durable and cross-linked.' },
  { title: 'Be present', body: 'The only failure mode that cannot be recovered. Everything else can be re-planned.' },
];

export const ROADMAP = {
  'Next 30 days': ['Finish the redesign across my sites.', 'Ship workspace-wide agent configuration sync.'],
  'Next 90 days': ['Publish the knowledge bundle publicly.', 'Formalise a shared template for small APIs.'],
} as const;

export const GEAR = [
  { category: 'Operating system', items: ['Windows 11'] },
  { category: 'Editor', items: ['VS Code', 'Cursor'] },
  { category: 'Terminal', items: ['Windows Terminal', 'PowerShell 7'] },
  { category: 'AI agents', items: ['Claude Code', 'OpenCode', 'Antigravity', 'Qwen Code'] },
  { category: 'Browser', items: ['Microsoft Edge', 'Chrome'] },
  { category: 'Apps', items: ['Obsidian', 'Pieces', 'Screenpipe', 'Wispr Flow'] },
  { category: 'Hardware', items: ['Windows laptop', 'Dual monitor setup'] },
] as const;

export const PRINCIPLES = [
  {
    n: '01',
    title: 'Ship fast, iterate',
    body: 'Working software beats perfect software. Release early, learn from real use, iterate with data.',
  },
  {
    n: '02',
    title: 'Measure, do not guess',
    body: 'Every performance claim needs a benchmark. Every design decision needs a metric.',
  },
  {
    n: '03',
    title: 'Deep modules',
    body: 'Narrow interfaces hiding deep implementation. Less surface means less load.',
  },
  {
    n: '04',
    title: 'Build in public',
    body: 'Open source everything that is not a secret. The community makes it better.',
  },
  { n: '05', title: 'No card on file', body: 'Free tiers only. Constraints breed creativity.' },
  { n: '06', title: 'Automate the boring', body: 'If you do it twice, script it. If you script it, schedule it.' },
  {
    n: '07',
    title: 'Stay curious',
    body: 'Every tool is a puzzle and every codebase is a story. Read source code, file upstream PRs, learn by doing.',
  },
] as const;

export const FAQ = [
  { q: 'What do you do?', a: 'Software engineer by day, building agent tooling and static sites by night.' },
  {
    q: 'Why the name oriz?',
    a: 'It is the product brand, rooted in "origin", the source of a project. My personal handle is chirag127 everywhere.',
  },
  { q: 'Is everything here free?', a: 'Yes. Free tier or nothing, with no card on file.' },
  {
    q: 'Can I hire you?',
    a: 'I work full time at Tata Consultancy Services. Long-form collaborations are considered; email me.',
  },
  { q: 'Can I reuse content from here?', a: 'Yes. Code is MIT and prose is CC-BY-4.0. Attribution is appreciated.' },
] as const;

export const AVAILABILITY = [
  ['Full-time', 'Currently in a role.'],
  [
    'Consulting',
    'Occasional, short scoping work: agent-tooling audits, static-web architecture reviews and free-tier hosting migrations.',
  ],
  ['Mentorship', 'Limited slots. Async and text first, focused on decision-making frameworks.'],
  ['Speaking', 'Open. Topics: agent tooling, static sites and the Open Knowledge Format.'],
] as const;

export const LEARNING = [
  'Web typography.',
  'Free-tier CDN choreography.',
  'MIT 6.824 Distributed Systems (self-study).',
  'Karpathy "Zero to Hero" neural networks.',
] as const;

export const COLOPHON = [
  { k: 'Stack', v: 'Astro 7 (static), React 19 islands, Tailwind CSS 4 and shadcn/ui with its default look.' },
  {
    k: 'Data',
    v: 'Public feeds refreshed by a daily GitHub Action into JSON snapshots. No API key reaches the browser.',
  },
  { k: 'Themes', v: 'Light and dark, following your system setting, with a switch in the header.' },
  { k: 'Hosting', v: 'One Cloudflare Worker with static assets. No card on file.' },
  { k: 'Source', v: 'github.com/chirag127/chirag127.com. MIT for code, CC-BY-4.0 for prose.' },
] as const;
