import {
  BarChart3,
  BookOpen,
  CheckSquare,
  Dumbbell,
  LayoutDashboard,
  NotebookPen,
  type LucideIcon,
} from 'lucide-react'
import type { SectionId } from '../../types/dashboard'

export interface NavItem {
  id: SectionId
  label: string
  description: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Daily overview, active habits & weekly momentum',
    icon: LayoutDashboard,
  },
  {
    id: 'habits',
    label: 'Habits',
    description: 'Daily routines, streaks & consistency targets',
    icon: CheckSquare,
  },
  {
    id: 'learning',
    label: 'Learning',
    description: 'Python, Data Science & Backend study logs',
    icon: BookOpen,
  },
  {
    id: 'fitness',
    label: 'Fitness',
    description: 'Workouts, football sessions & weight tracking',
    icon: Dumbbell,
  },
  {
    id: 'journal',
    label: 'Journal',
    description: 'Daily reflections, wins & focus notes',
    icon: NotebookPen,
  },
  {
    id: 'analytics',
    label: 'Analytics',
    description: 'Long-term trends & habit correlations',
    icon: BarChart3,
  },
]

export const SECTION_ICON_MAP: Record<SectionId, LucideIcon> = {
  dashboard: LayoutDashboard,
  habits: CheckSquare,
  learning: BookOpen,
  fitness: Dumbbell,
  journal: NotebookPen,
  analytics: BarChart3,
}
