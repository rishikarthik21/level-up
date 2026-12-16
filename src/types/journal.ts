export type JournalMood =
  | 'Focused'
  | 'Energized'
  | 'Calm'
  | 'Tired'
  | 'Stressed'

export interface JournalReflections {
  wentWell: string
  couldImprove: string
  learned: string
  gratefulFor: string
  tomorrowPriority: string
}

export interface JournalEntry {
  id: string
  date: string
  title: string
  content: string
  mood: JournalMood | null
  tags: string[]
  reflections: JournalReflections
  createdAt: number
  updatedAt: number
}

export interface JournalEntryInput {
  date: string
  title: string
  content: string
  mood: JournalMood | null
  tags: string[]
  reflections: JournalReflections
}

export interface ReflectionPromptConfig {
  key: keyof JournalReflections
  label: string
  placeholder: string
}
