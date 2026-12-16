import type { SubjectAccentColor } from '../../types/learning'

export const SUBJECT_ACCENT_OPTIONS: Array<{
  id: SubjectAccentColor
  label: string
}> = [
  { id: 'indigo', label: 'Indigo' },
  { id: 'violet', label: 'Violet' },
  { id: 'sky', label: 'Blue' },
  { id: 'emerald', label: 'Emerald' },
]

export const SUBJECT_BADGE_STYLES: Record<SubjectAccentColor, string> = {
  indigo: 'border-indigo-400/20 bg-indigo-500/10 text-indigo-300',
  violet: 'border-violet-400/20 bg-violet-500/10 text-violet-300',
  sky: 'border-sky-400/20 bg-sky-500/10 text-sky-300',
  emerald: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300',
}

export const SUBJECT_BAR_STYLES: Record<SubjectAccentColor, string> = {
  indigo: 'bg-indigo-400',
  violet: 'bg-violet-400',
  sky: 'bg-sky-400',
  emerald: 'bg-emerald-400',
}
