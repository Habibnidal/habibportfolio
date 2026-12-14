import type { ProjectCategoryId, SkillCategoryId } from './portfolio-data'

export const ALLOWED_NAV_TARGETS = [
  'home',
  'about',
  'services',
  'projects',
  'experience',
  'skills',
  'contact',
] as const

export type NavTarget = (typeof ALLOWED_NAV_TARGETS)[number]

export const NAV_TARGET_ROUTES: Record<NavTarget, string> = {
  home: '/#top',
  about: '/#about',
  services: '/#services',
  projects: '/#projects',
  experience: '/#experience',
  skills: '/#skills',
  contact: '/#contact',
}

export const NAV_TARGET_LABELS: Record<NavTarget, string> = {
  home: 'Home',
  about: 'About',
  services: 'Services',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Toolkit & Skills',
  contact: 'Contact',
}

const ALLOWED_PROJECT_CATEGORIES = new Set<ProjectCategoryId>([
  'all',
  'academic',
  'automation',
  'zoho',
  'business',
])

const ALLOWED_SKILL_CATEGORIES = new Set<SkillCategoryId>([
  'all',
  'automation',
  'development',
  'devops',
  'zoho',
  'ai-data',
])

export type ProjectHighlight = 'ai'

export interface ChatbotNavigationAction {
  action: 'navigate'
  target: NavTarget
  route: string
  projectCategory?: ProjectCategoryId
  skillCategory?: SkillCategoryId
  serviceIndex?: number
  highlight?: ProjectHighlight
}

const ROUTE_TO_TARGET: Record<string, NavTarget> = {
  '/': 'home',
  '/#top': 'home',
  '#top': 'home',
  '/#about': 'about',
  '#about': 'about',
  '/about': 'about',
  '/#services': 'services',
  '#services': 'services',
  '/services': 'services',
  '/#projects': 'projects',
  '#projects': 'projects',
  '/projects': 'projects',
  '/works': 'projects',
  '/#works': 'projects',
  '/#experience': 'experience',
  '#experience': 'experience',
  '/experience': 'experience',
  '/#skills': 'skills',
  '#skills': 'skills',
  '/skills': 'skills',
  '/#contact': 'contact',
  '#contact': 'contact',
  '/contact': 'contact',
}

/**
 * Validates and normalizes AI-returned navigation actions against the
 * verified in-page section allowlist so no arbitrary or unsafe URLs execute.
 */
export function validateNavigationAction(raw: unknown): ChatbotNavigationAction | null {
  if (!raw || typeof raw !== 'object') {
    return null
  }

  const candidate = raw as Record<string, unknown>
  if (candidate.action !== 'navigate' && candidate.type !== 'navigate') {
    return null
  }

  let target: NavTarget | undefined

  if (
    typeof candidate.target === 'string' &&
    (ALLOWED_NAV_TARGETS as readonly string[]).includes(candidate.target)
  ) {
    target = candidate.target as NavTarget
  } else if (typeof candidate.route === 'string') {
    const normalizedRoute = candidate.route.trim().toLowerCase()
    target = ROUTE_TO_TARGET[normalizedRoute]
  }

  if (!target) {
    return null
  }

  const sanitized: ChatbotNavigationAction = {
    action: 'navigate',
    target,
    route: NAV_TARGET_ROUTES[target],
  }

  if (
    target === 'projects' &&
    typeof candidate.projectCategory === 'string' &&
    ALLOWED_PROJECT_CATEGORIES.has(candidate.projectCategory as ProjectCategoryId)
  ) {
    sanitized.projectCategory = candidate.projectCategory as ProjectCategoryId
  }

  if (target === 'projects' && candidate.highlight === 'ai') {
    sanitized.highlight = 'ai'
  }

  if (
    target === 'skills' &&
    typeof candidate.skillCategory === 'string' &&
    ALLOWED_SKILL_CATEGORIES.has(candidate.skillCategory as SkillCategoryId)
  ) {
    sanitized.skillCategory = candidate.skillCategory as SkillCategoryId
  }

  if (
    target === 'services' &&
    typeof candidate.serviceIndex === 'number' &&
    Number.isInteger(candidate.serviceIndex) &&
    candidate.serviceIndex >= 0 &&
    candidate.serviceIndex <= 4
  ) {
    sanitized.serviceIndex = candidate.serviceIndex
  }

  return sanitized
}

export function describeNavigationAction(nav: ChatbotNavigationAction): string {
  if (nav.target === 'projects' && nav.highlight === 'ai') {
    return 'Projects · AI Highlighted'
  }
  if (nav.target === 'projects' && nav.projectCategory && nav.projectCategory !== 'all') {
    const labelMap: Record<Exclude<ProjectCategoryId, 'all'>, string> = {
      academic: 'Academic',
      automation: 'Automation',
      zoho: 'Zoho',
      business: 'Business Apps',
    }
    return `Projects · ${labelMap[nav.projectCategory]}`
  }
  if (nav.target === 'skills' && nav.skillCategory && nav.skillCategory !== 'all') {
    return `Toolkit · ${nav.skillCategory.toUpperCase()}`
  }
  return NAV_TARGET_LABELS[nav.target]
}
