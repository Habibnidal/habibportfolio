export type ProjectCategoryId = 'all' | 'academic' | 'automation' | 'zoho' | 'business'

export type SkillCategoryId =
  | 'all'
  | 'automation'
  | 'development'
  | 'devops'
  | 'zoho'
  | 'ai-data'

export interface PortfolioService {
  number: string
  title: string
  iconName: 'Code2' | 'Sparkles' | 'Workflow' | 'Network' | 'Database'
  text: string
  tags: string[]
}

export interface PortfolioProject {
  title: string
  type: Exclude<ProjectCategoryId, 'all'>
  category: string
  description: string
  tags: string[]
  accent: 'cream' | 'teal' | 'gold'
  link: string
  linkText: string
  isExternal: boolean
  isAI?: boolean
}

export interface PortfolioSkill {
  name: string
  category: Exclude<SkillCategoryId, 'all'>
  role: string
}

export interface PortfolioExperience {
  year: string
  role: string
  company: string
  description: string
  location: string
}

export const PORTFOLIO_PROFILE = {
  name: 'Habib Nidal',
  role: 'System Engineer | AI Automation | CRM & Business Application Integration',
  tagline:
    'I build software solutions that turn business ideas and problems into practical digital products.',
  summary:
    'Building software, AI solutions & business automation for teams ready to work smarter.',
  location: 'Based in Kerala, India · Working globally',
  expertise: [
    'Zoho CRM, Zoho Bigin, and Zoho Books customization and implementation',
    'AI workflow automation using n8n',
    'Python REST API development (FastAPI, Django)',
    'Webhook integrations',
    'OAuth 2.0 integrations',
    'Business process automation',
    'AI-powered application development',
    'Full-stack application development',
    'Business application integrations',
  ],
  principles: [
    {
      number: '01',
      title: 'Listen first',
      description: 'Every strong solution begins with the right questions.',
    },
    {
      number: '02',
      title: 'Build with intent',
      description: 'Technology should solve a real problem, not add another layer.',
    },
    {
      number: '03',
      title: 'Leave it better',
      description: 'Clean systems, clear handoffs, and room to grow.',
    },
  ],
  contact: {
    email: 'habibnidal2003@gmail.com',
    linkedin: 'https://www.linkedin.com/in/habibnidal',
    github: 'https://github.com/habibnidal',
    whatsapp: 'https://wa.me/917306020083',
  },
} as const

export const SERVICES: PortfolioService[] = [
  {
    number: '01',
    title: 'Full-Stack\nApplications',
    iconName: 'Code2',
    text: 'Business-ready products with thoughtful interfaces, dependable APIs, and data foundations built to last.',
    tags: ['Django', 'FastAPI', 'PostgreSQL'],
  },
  {
    number: '02',
    title: 'AI-Integrated\nApplications',
    iconName: 'Sparkles',
    text: 'Useful AI experiences that connect models to real workflows, human context, and measurable business value.',
    tags: ['LLM APIs', 'Conversational AI', 'Python'],
  },
  {
    number: '03',
    title: 'Automations',
    iconName: 'Workflow',
    text: 'The repetitive work between your tools, orchestrated into reliable systems your team can trust.',
    tags: ['n8n', 'APIs', 'Google Workspace'],
  },
  {
    number: '04',
    title: 'Business\nApplications',
    iconName: 'Network',
    text: 'Purpose-built systems for operations, scheduling, customer communication, and growth.',
    tags: ['FastAPI', 'Supabase', 'Telegram'],
  },
  {
    number: '05',
    title: 'Zoho\nDevelopment',
    iconName: 'Database',
    text: 'Connected Zoho ecosystems that bring customer, finance, and operations data into focus.',
    tags: ['Zoho CRM', 'Zoho Books', 'Integrations'],
  },
]

export const PROJECT_NAVS: { id: ProjectCategoryId; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'academic', label: 'Academic Projects' },
  { id: 'automation', label: 'Automation Projects' },
  { id: 'zoho', label: 'Zoho Projects' },
  { id: 'business', label: 'Business Applications' },
]

export const PROJECTS: PortfolioProject[] = [
  {
    title: 'Restaurant Management System',
    type: 'academic',
    category: 'Academic Project',
    description:
      'A complete food ordering platform with role-based auth (Customers, Vendors, Admins), cart checkout, and PostgreSQL backend.',
    tags: ['Django', 'Python', 'PostgreSQL', 'Cloudinary'],
    accent: 'cream',
    link: 'https://github.com/Habibnidal/Restaurant_management_system_using_Django',
    linkText: 'View on GitHub',
    isExternal: true,
    isAI: false,
  },
  {
    title: 'Veloria – Emotional AI Assistant',
    type: 'academic',
    category: 'Academic Project',
    description:
      'Multilingual wellness & emotion-aware assistant generating empathetic responses in English and Malayalam with real-time voice output.',
    tags: ['Python', 'FastAPI', 'LLM APIs', 'gTTS'],
    accent: 'teal',
    link: 'https://github.com/Habibnidal/life_backend',
    linkText: 'View on GitHub',
    isExternal: true,
    isAI: true,
  },
  {
    title: 'n8n Workflow Automations',
    type: 'automation',
    category: 'Automation Project',
    description:
      'Resilient event-driven automation pipelines connecting APIs, webhooks, Google Workspace, and notification channels with error handling.',
    tags: ['n8n', 'APIs', 'Webhooks', 'Workflow Design'],
    accent: 'gold',
    link: '#contact',
    linkText: 'Discuss System',
    isExternal: false,
    isAI: false,
  },
  {
    title: 'Bill Automation Project',
    type: 'automation',
    category: 'Automation Project',
    description:
      'End-to-end invoice automation system with n8n, SHA-256 duplicate checking, AI extraction, and direct draft bill creation in Zoho Books.',
    tags: ['n8n', 'Zoho Books API', 'OpenRouter AI', 'SHA-256'],
    accent: 'teal',
    link: '#contact',
    linkText: 'View Case Study',
    isExternal: false,
    isAI: true,
  },
  {
    title: 'GST Reconciliation Project',
    type: 'automation',
    category: 'Automation Project',
    description:
      'Automated tax ledger reconciliation engine that cross-verifies government GST portal data with purchase registers and highlights discrepancies.',
    tags: ['Python', 'n8n', 'Tax Data Matching', 'Excel / CSV'],
    accent: 'cream',
    link: '#contact',
    linkText: 'View Architecture',
    isExternal: false,
    isAI: false,
  },
  {
    title: 'Zoho Bigin Logistics CRM & Pipeline',
    type: 'zoho',
    category: 'Zoho Project',
    description:
      'Complete CRM migration from Google Sheets to Zoho Bigin for a freight and logistics company. Configured a 6-stage sales pipeline, custom rate-card tracking, Facebook Lead Ads & webform sync, and automated follow-up tasks.',
    tags: ['Zoho Bigin', 'Sales Pipeline', 'Facebook Lead Ads', 'Workflows'],
    accent: 'gold',
    link: '#contact',
    linkText: 'View Case Study',
    isExternal: false,
    isAI: false,
  },
  {
    title: 'Zoho Bigin Industrial Equipment CRM',
    type: 'zoho',
    category: 'Zoho Project',
    description:
      'End-to-end sales CRM in Zoho Bigin Premier for an industrial energy equipment manufacturer. Structured an 8-stage engineered sales pipeline from inbound Email-In to PO, with custom multi-line turbine specs, power output formulas, and stage-transition guards.',
    tags: ['Zoho Bigin Premier', 'Engineered Pipeline', 'Product Line Specs', 'Email-In Sync'],
    accent: 'cream',
    link: '#contact',
    linkText: 'View Implementation',
    isExternal: false,
    isAI: false,
  },
  {
    title: 'Zoho CRM Enterprise Freight & Books Platform',
    type: 'zoho',
    category: 'Zoho Project',
    description:
      'Enterprise-scale Zoho CRM architecture and Bigin migration for a multi-branch freight forwarding and courier firm. Implemented role-gated Blueprints (Sales, Operations, Accounting), automated bidirectional Zoho Books financial sync via custom Deluge functions, and strict GSTIN/E.164 normalization.',
    tags: ['Zoho CRM Enterprise', 'Deluge Functions', 'Zoho Books Sync', 'Blueprint Process'],
    accent: 'teal',
    link: '#contact',
    linkText: 'View Architecture',
    isExternal: false,
    isAI: false,
  },
  {
    title: 'AI Receptionist',
    type: 'business',
    category: 'Business Application',
    description:
      'Voice-enabled AI receptionist and automated appointment scheduler for medical clinics, handling 24/7 calendar reservations and patient inquiries.',
    tags: ['Retell AI', 'FastAPI', 'Supabase', 'Python'],
    accent: 'gold',
    link: '#contact',
    linkText: 'View Case Study',
    isExternal: false,
    isAI: true,
  },
]

export const ADDITIONAL_KNOWLEDGE_PROJECTS = [
  {
    title: 'CareerLink (AI Recruitment Screening & ATS Automation)',
    description:
      'AI-powered recruitment automation that processes candidate applications, extracts and parses resume information, evaluates candidates, and automates recruitment workflows.',
    tags: ['n8n', 'LLMs', 'Webhooks', 'Google Workspace'],
    link: 'https://github.com/Habibnidal/AI-Recruitment-Screening-ATS-Automation-Platform',
  },
  {
    title: 'FoodHub (Restaurant Management System)',
    description:
      'Full-stack restaurant management and ordering application with customer ordering and restaurant/vendor/admin workflows.',
    tags: ['Python', 'Django', 'PostgreSQL', 'Cloudinary'],
    link: 'https://github.com/Habibnidal/Restaurant_management_system_using_Django',
  },
] as const

export const SKILL_NAVS: { id: SkillCategoryId; label: string }[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'automation', label: 'Automation Tools' },
  { id: 'development', label: 'Development Tools' },
  { id: 'devops', label: 'DevOps Tools' },
  { id: 'zoho', label: 'Zoho Ecosystem' },
  { id: 'ai-data', label: 'AI & Data Tools' },
]

export const SKILLS_DATA: PortfolioSkill[] = [
  { name: 'n8n', category: 'automation', role: 'Workflow Orchestration' },
  { name: 'Webhooks', category: 'automation', role: 'Real-Time Triggers' },
  { name: 'API Integrations', category: 'automation', role: 'Cross-System Bridges' },
  { name: 'Process Automation', category: 'automation', role: 'End-to-End Workflows' },
  { name: 'Google Workspace', category: 'automation', role: 'Sheets, Drive, Gmail' },

  { name: 'Python', category: 'development', role: 'Core Backend Language' },
  { name: 'FastAPI', category: 'development', role: 'High-Performance APIs' },
  { name: 'Django', category: 'development', role: 'Full-Stack Apps & ORM' },
  { name: 'JavaScript', category: 'development', role: 'Modern Web & UI' },
  { name: 'TypeScript', category: 'development', role: 'Type-Safe Architecture' },
  { name: 'PostgreSQL', category: 'development', role: 'Relational Database' },
  { name: 'REST APIs', category: 'development', role: 'API Design & Contracts' },
  { name: 'SQL', category: 'development', role: 'Queries & Data Schemas' },

  { name: 'Docker', category: 'devops', role: 'Containerization & Envs' },
  { name: 'GitHub Actions', category: 'devops', role: 'CI / CD Pipelines' },
  { name: 'Vercel', category: 'devops', role: 'Frontend & Edge Hosting' },
  { name: 'Render', category: 'devops', role: 'Cloud Service Deployment' },
  { name: 'Cloudflare', category: 'devops', role: 'DNS, SSL & Edge' },
  { name: 'Git & GitHub', category: 'devops', role: 'Version Control' },

  { name: 'Zoho CRM', category: 'zoho', role: 'Enterprise Data Architecture' },
  { name: 'Zoho Bigin', category: 'zoho', role: 'Sales Pipeline Velocity' },
  { name: 'Zoho Books', category: 'zoho', role: 'Financial & Invoice APIs' },
  { name: 'Deluge', category: 'zoho', role: 'Zoho Automation Scripts' },

  { name: 'AI / LLMs', category: 'ai-data', role: 'Model Orchestration' },
  { name: 'Power BI', category: 'ai-data', role: 'Interactive Dashboards' },
  { name: 'Pandas & NumPy', category: 'ai-data', role: 'Data Analysis & ETL' },
  { name: 'Prompt Engineering', category: 'ai-data', role: 'Context Optimization' },
  { name: 'gTTS / Speech AI', category: 'ai-data', role: 'Voice & Conversational AI' },
]

export const EXPERIENCE_DATA: PortfolioExperience[] = [
  {
    year: '2026 - Now',
    role: 'System Engineer',
    company: 'HyprFlow Business Solutions',
    description:
      'Building business applications, intelligent automations, and connected systems that turn operational friction into momentum.',
    location: 'Kannur, Kerala',
  },
  {
    year: '2025 - 2026',
    role: 'Full Stack Developer',
    company: 'Uptrail Ltd',
    description:
      'Developing full-stack products and automation workflows with a focus on practical user experiences and reliable delivery.',
    location: 'London, UK',
  },
]
