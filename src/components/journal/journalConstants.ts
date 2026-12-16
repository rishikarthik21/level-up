import type {
  JournalMood,
  JournalReflections,
  ReflectionPromptConfig,
} from '../../types/journal'

export const JOURNAL_MOODS: JournalMood[] = [
  'Focused',
  'Energized',
  'Calm',
  'Tired',
  'Stressed',
]

export const JOURNAL_MOOD_STYLES: Record<JournalMood, string> = {
  Focused: 'border-indigo-400/25 bg-indigo-500/12 text-indigo-300',
  Energized: 'border-emerald-400/25 bg-emerald-500/12 text-emerald-300',
  Calm: 'border-sky-400/25 bg-sky-500/12 text-sky-300',
  Tired: 'border-amber-400/25 bg-amber-500/12 text-amber-300',
  Stressed: 'border-rose-400/25 bg-rose-500/12 text-rose-300',
}

export const EMPTY_REFLECTIONS: JournalReflections = {
  wentWell: '',
  couldImprove: '',
  learned: '',
  gratefulFor: '',
  tomorrowPriority: '',
}

export const REFLECTION_PROMPTS: ReflectionPromptConfig[] = [
  {
    key: 'wentWell',
    label: 'What went well today?',
    placeholder: 'Wins, progress, or moments that felt strong...',
  },
  {
    key: 'couldImprove',
    label: 'What could I have done better?',
    placeholder: 'Friction points, distractions, or adjustments to make...',
  },
  {
    key: 'learned',
    label: 'What did I learn?',
    placeholder: 'Concepts, technical insights, or personal lessons...',
  },
  {
    key: 'gratefulFor',
    label: 'What am I grateful for?',
    placeholder: 'People, health, opportunities, or small moments...',
  },
  {
    key: 'tomorrowPriority',
    label: "What's tomorrow's priority?",
    placeholder: 'The single most important outcome for tomorrow...',
  },
]
