export const siteData = {
  brand: {
    name: 'Saksham Sharma',
    short: 'SAKSHAM',
    handle: 'SAKSHAM237',
    location: 'Delhi-NCR, India',
    coords: '28°38′00″ N · 77°27′00″ E',
    email: '237saksham@gmail.com',
    secondaryEmail: '1973sandeepsharma@gmail.com',
    status: 'B.Tech CSE-DS ’29 · ABESEC',
  },
  nav: [
    { label: 'Work', href: '#work' },
    { label: 'About', href: '#about' },
    { label: 'Stack', href: '#stack' },
    { label: 'Signal', href: '#credentials' },
    { label: 'Contact', href: '#contact' },
  ],
  socials: [
    { text: 'GitHub', url: 'https://github.com/SAKSHAM237' },
    { text: 'LinkedIn', url: 'https://www.linkedin.com/in/saksham237' },
    { text: 'Kaggle', url: 'https://www.kaggle.com/saksham237' },
  ],
  hero: {
    eyebrow: 'Software Developer · CSE (Data Science)',
    titleLine1: 'Saksham',
    titleLine2: 'Sharma',
    summary:
      'Second-year undergrad at ABES Engineering College building Python FastAPI backends, React interfaces, C++ DSA fundamentals, and structured AI-assisted workflows.',
    metrics: [
      { value: '8.65', label: 'Year 1\nCGPA' },
      { value: '1,592', label: 'CodeChef\nrating' },
      { value: 'Top 2%', label: 'NPTEL Python\nData Science' },
      { value: '243+', label: 'Commits on\nkey repos' },
    ],
  },
  about: {
    label: '01 / Approach',
    heading: 'Built from first principles. Honest about scope.',
    paragraphs: [
      'I am a second-year B.Tech Computer Science (Data Science) student in Delhi-NCR focused on strong engineering fundamentals over buzzword stuffing. My core direction pairs Python backends with React interfaces, backed by consistent problem solving in C++.',
      'Outside coursework, I contribute to Technical Operations at Salaah — ABESEC’s student-alumni mentor community — and keep an active curiosity in astrophysics, celestial mechanics, and mathematical computing.',
    ],
    capabilities: [
      {
        index: 'A',
        title: 'Backend & APIs',
        detail: 'FastAPI services, Node/Express fundamentals, GraphQL schemas, MongoDB & PostgreSQL data modeling, cloud deployments on Render & Modal.',
      },
      {
        index: 'B',
        title: 'Frontend Interfaces',
        detail: 'React & JavaScript web apps, responsive layouts, CSS interaction craft, Sanity CMS content workflows, and Expo React web builds.',
      },
      {
        index: 'C',
        title: 'C++ DSA & Systems',
        detail: 'Balanced trees (AVL, RB, B/B+, Trie), recursion & Master Theorem, OOP in C++, operating systems concepts, and 150–200+ LeetCode solved.',
      },
      {
        index: 'D',
        title: 'AI Prompting & Workflows',
        detail: 'Structured prompt engineering, context-grounded specifications, multi-step AI-assisted debugging, and agentic development pipelines.',
      },
    ],
  },
  stack: {
    label: '02 / Tech & Coursework',
    heading: 'Tools I use cleanly today — and fundamentals I’m sharpening.',
    groups: [
      {
        title: 'Core Languages & Web',
        items: ['C++ (DSA / OOP)', 'Python', 'JavaScript', 'React', 'HTML / CSS', 'Node.js & Express (basics)'],
      },
      {
        title: 'APIs, Data & Infra',
        items: ['FastAPI', 'GraphQL / Apollo', 'MongoDB', 'PostgreSQL', 'Sanity CMS', 'Git & GitHub', 'Pandas & Matplotlib'],
      },
      {
        title: 'AI Prompting & Workflow',
        items: ['Prompt Engineering', 'Context Decomposition', 'Agentic Workflows', 'MCP Tooling', 'AI-Assisted Code Review'],
      },
      {
        title: '3rd-Sem Coursework',
        items: [
          'Algorithms & Data Structures',
          'Operating Systems',
          'OOP in C++',
          'Data Visualization (Python)',
          'Applied Math (25AS301)',
          'Discrete Markov & Chi-Square',
        ],
      },
    ],
    salaahNote: {
      text: 'Working Committee Member, Technical Operations at',
      linkText: 'Salaah — The Mentor Community',
      url: 'https://salaahcommunity.in',
      suffix: '(ABES Engineering College). Custom CSS components, directory maintenance, and motion polish.',
    },
  },
  projectsTitle: '03 / Selected Work',
  projectsHeading: 'Four shipped systems, scoped honestly.',
  projects: [
    {
      index: '01',
      name: 'Zenith',
      year: '2026',
      role: 'Solo · Full-Stack',
      summary:
        'Real-time 3D astronomical tracker & space telemetry platform using a hybrid architecture: server-cached ISS, NASA NeoWs, and EONET feeds in MongoDB paired with client-side ephemeris and a 60 FPS sky dome.',
      scopeNote: 'Live custom domain pending migration to zenith.saksham.software.',
      tags: ['React', 'Node.js', 'GraphQL', 'MongoDB', 'Ephemeris'],
      signal: '60 FPS Sky Dome · Hybrid Cache',
      link: { url: 'https://github.com/SAKSHAM237', text: 'GitHub' },
    },
    {
      index: '02',
      name: 'Trinetra',
      year: '2026',
      role: 'Collab · Backend & XAI',
      summary:
        'Cybersecurity & deepfake detection platform built collaboratively with Sribendu Prasad Muduli. My core focus was refactoring and deploying the FastAPI + Modal SwinV2 deepfake explainability engine.',
      scopeNote: 'Frontend uses Next.js/TS via collaboration; my direct ownership is backend & Modal deployment.',
      tags: ['FastAPI', 'Modal', 'SwinV2 XAI', 'Next.js (Collab)'],
      signal: 'Cloud XAI Refactor & Deploy',
      link: { url: 'https://github.com/SAKSHAM237', text: 'GitHub' },
    },
    {
      index: '03',
      name: 'm-r-s',
      year: '2026',
      role: 'SIH 2026 · Team',
      summary:
        'Medical Report Simplifier built for Smart India Hackathon 2026, pairing an Expo/React web interface deployed on Vercel with a FastAPI and PostgreSQL backend hosted on Render.',
      scopeNote: 'Collaborative team build under SIH 2026.',
      tags: ['Expo React', 'FastAPI', 'PostgreSQL', 'Render', 'Vercel'],
      signal: 'Smart India Hackathon 2026',
      link: { url: 'https://github.com/SAKSHAM237', text: 'GitHub' },
    },
    {
      index: '04',
      name: 'Salaah Community',
      year: '2026',
      role: 'Tech Ops · Production',
      summary:
        'Official student-alumni mentorship platform for ABES Engineering College. Maintained with custom CSS hover components, member directory updates, and intro animations across 243+ key-repo commits.',
      scopeNote: 'Live production website maintained with the Salaah Technical Operations team.',
      tags: ['React', 'Sanity CMS', 'CSS', 'Git'],
      signal: 'Production · 243+ Commits',
      link: { url: 'https://salaahcommunity.in', text: 'Visit Live' },
    },
  ],
  credentialsLabel: '04 / Verified Signal',
  credentialsHeading: 'Academic record, ratings & credentials.',
  credentials: [
    {
      label: 'Education',
      headline: 'B.Tech CSE (Data Science) · 2025–2029',
      detail: 'ABES Engineering College, Ghaziabad · 8.65 CGPA (Year 1) · 91% in CBSE Class XII & X.',
    },
    {
      label: 'Competitive Programming',
      headline: 'CodeChef 1,592 · 150–200+ LeetCode',
      detail: '50+ day streaks on LeetCode & CodeChef · Original problem submitted (Prime-Composite Tic-Tac-Toe) · Kaggle Community Competitor & Pandas Cert.',
    },
    {
      label: 'Certifications',
      headline: 'NPTEL Top 2% — Python for Data Science',
      detail: 'NPTEL Intro to Astrophysical Fluids · HCLTech Career Shaper (Data & Cyber Analyst) · Infosys Springboard ReactJS · NASSCOM EDA.',
    },
    {
      label: 'Active R&D',
      headline: 'Language Spec (WIP) & Algorithms',
      detail: 'Designing a custom language spec (numeric/boolean primitives, tetration/bitwise ops, parent-scope syntax). Next NPTEL targets: Algorithms & DBMS.',
    },
  ],
  footer: {
    label: '05 / Contact',
    heading: 'Let’s build something honest and sharp.',
    note: 'Open to software engineering internships, Python/React collaborations, and interesting technical problems.',
  },
}
