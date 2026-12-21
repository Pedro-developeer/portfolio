import type { StaticImageData } from 'next/image'

export type Language = 'pt' | 'en'

export type SkillCategoryId =
  | 'mobile'
  | 'architecture'
  | 'state'
  | 'data'
  | 'quality'
  | 'delivery'
  | 'stores'
  | 'languages'

export interface StatItem {
  value: string
  label: string
  detail: string
}

export interface CareerItemData {
  id: number
  role: string
  company: string
  period: string
  current?: boolean
  location?: string
  description: string
  highlights: string[]
  tags: string[]
}

export interface SkillGroupData {
  id: SkillCategoryId
  title: string
  skills: string[]
}

export interface ProjectItemData {
  id: string
  name: string
  subtitle: string
  category: 'published' | 'ongoing' | 'opensource'
  categoryLabel: string
  period: string
  metric?: string
  description: string
  highlights: string[]
  tags: string[]
  image?: StaticImageData
  linkProject: string
  isRepository?: boolean
  accent: string
}

export interface RecommendationItemData {
  id: string
  name: string
  position: string
  quote: string
  image?: string
}

export interface PortfolioTranslations {
  meta: {
    skipToContent: string
    availableBadge: string
  }
  navbar: {
    navigationLabel: string
    openMenu: string
    closeMenu: string
    about: string
    skills: string
    experience: string
    projects: string
    contact: string
  }
  aboutSection: {
    eyebrow: string
    greeting: string
    title: string
    specialty: string
    description: string
    button: string
    secondaryButton: string
    scrollLabel: string
  }
  heroVisual: {
    ariaLabel: string
    switchHint: string
    apps: {
      forja: {
        tabLabel: string
        brand: string
        title: string
        status: string
        progressLabel: string
        sessionUnit: string
        currentSession: string
        workoutTitle: string
        workoutDetails: string
        tapAction: string
        completedAction: string
        consistency: string
        thisWeek: string
        evolution: string
        progressPhrase: string
      }
      wealt: {
        tabLabel: string
        brand: string
        title: string
        status: string
        balanceLabel: string
        monthlyChange: string
        categoriesLabel: string
        cat1: string
        cat2: string
        goalLabel: string
        goalValue: string
      }
      sdui: {
        tabLabel: string
        brand: string
        title: string
        status: string
        themeLabel: string
        previewTitle: string
        previewSubtitle: string
        primaryAction: string
        tokenLabel: string
      }
    }
  }
  highlightsSection: {
    eyebrow: string
    label: string
    stats: StatItem[]
  }
  skillsSection: {
    eyebrow: string
    title: string
    subtitle: string
    allFilter: string
    searchPlaceholder: string
    emptyState: string
    groups: SkillGroupData[]
  }
  careerSection: {
    eyebrow: string
    title: string
    subtitle: string
    presentBadge: string
    highlightsLabel: string
    stackLabel: string
    expandAll: string
    compactView: string
    careerItems: CareerItemData[]
  }
  projectsSection: {
    eyebrow: string
    title: string
    subtitle: string
    allFilter: string
    publishedFilter: string
    ongoingFilter: string
    opensourceFilter: string
    buttonText: string
    repositoryButtonText: string
    detailsButtonText: string
    closeModalLabel: string
    highlightsLabel: string
    projectsList: ProjectItemData[]
  }
  educationSection: {
    eyebrow: string
    title: string
    subtitle: string
    educationHeading: string
    degree: string
    institution: string
    educationPeriod: string
    awardHeading: string
    awardName: string
    awardDescription: string
    awardPeriod: string
  }
  recommendationsSection: {
    eyebrow: string
    title: string
    subtitle: string
    previousLabel: string
    nextLabel: string
    viewAllLabel: string
    carouselViewLabel: string
    linkedinButtonText: string
    recommendationsList: RecommendationItemData[]
  }
  contactSection: {
    eyebrow: string
    title: string
    description: string
    buttonText: string
    copyEmailText: string
    copiedEmailText: string
    whatsappText: string
  }
  footer: {
    rights: string
    socialLabel: string
    backToTop: string
  }
}
