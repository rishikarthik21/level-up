import type { HabitItem, QuickAccessItem } from '../types/dashboard'

export const DEFAULT_HABITS: HabitItem[] = [
  {
    id: 'habit-workout',
    title: 'Upper-body strength workout',
    category: 'Fitness',
    tag: 'Workout',
    durationLabel: '50 min',
  },
  {
    id: 'habit-python',
    title: 'Python algorithms & clean code drills',
    category: 'Learning',
    tag: 'Python',
    durationLabel: '45 min',
  },
  {
    id: 'habit-datascience',
    title: 'Data Science feature engineering module',
    category: 'Learning',
    tag: 'Data Science',
    durationLabel: '60 min',
  },
  {
    id: 'habit-backend',
    title: 'Backend REST API & auth patterns review',
    category: 'Learning',
    tag: 'Backend',
    durationLabel: '40 min',
  },
  {
    id: 'habit-football',
    title: 'Evening 7v7 football training session',
    category: 'Fitness',
    tag: 'Football',
    durationLabel: '75 min',
  },
  {
    id: 'habit-journal',
    title: 'Evening reflection & next-day priorities',
    category: 'Journal',
    tag: 'Journal',
    durationLabel: '10 min',
  },
]

export const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    id: 'habits',
    title: 'Habits',
    subtitle: 'Daily routines & check-ins',
    metric: 'Manage daily checklist',
    accent: 'indigo',
  },
  {
    id: 'learning',
    title: 'Learning',
    subtitle: 'Python, Data Science & Backend',
    metric: '11.8 hrs this week',
    accent: 'violet',
  },
  {
    id: 'fitness',
    title: 'Fitness',
    subtitle: 'Workout, football & weight',
    metric: '74.2 kg · 6 sessions',
    accent: 'blue',
  },
  {
    id: 'journal',
    title: 'Journal',
    subtitle: 'Daily notes & reflections',
    metric: 'Last entry yesterday',
    accent: 'purple',
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Trends & weekly consistency',
    metric: '+14% vs last week',
    accent: 'slate',
  },
]
