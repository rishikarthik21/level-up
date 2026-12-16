export type SubjectAccentColor = 'indigo' | 'violet' | 'sky' | 'emerald'

export interface LearningSubject {
  id: string
  name: string
  description: string
  weeklyGoalHours: number
  accentColor: SubjectAccentColor
}

export interface LearningSubjectInput {
  name: string
  description?: string
  weeklyGoalHours: number
  accentColor?: SubjectAccentColor
}

export interface StudySession {
  id: string
  subjectId: string
  topic: string
  date: string
  durationMinutes: number
  notes: string
  createdAt: number
}

export interface StudySessionInput {
  subjectId: string
  topic: string
  date: string
  durationMinutes: number
  notes?: string
}

export interface SubjectProgress {
  subject: LearningSubject
  hoursThisWeek: number
  totalHours: number
  sessionCountThisWeek: number
  progressPercent: number
}

export interface StudyChartPoint {
  date: string
  label: string
  hours: number
  minutes: number
  topicsSummary: string
}
