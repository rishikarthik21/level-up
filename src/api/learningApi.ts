import { apiRequest, fetchAllPages } from './client'
import type {
  LearningSubject,
  LearningSubjectInput,
  StudySession,
  StudySessionInput,
  SubjectAccentColor,
} from '../types/learning'

export interface SubjectDto {
  id: number
  name: string
  description: string
  accent_color: SubjectAccentColor
  weekly_goal_hours: string | number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface StudySessionDto {
  id: number
  subject: number
  subject_name: string
  subject_accent_color: SubjectAccentColor
  topic: string
  date: string
  duration_minutes: number
  notes: string
  created_at: string
  updated_at: string
}

export function mapSubjectFromDto(dto: SubjectDto): LearningSubject {
  return {
    id: String(dto.id),
    name: dto.name,
    description: dto.description,
    weeklyGoalHours: Number(dto.weekly_goal_hours),
    accentColor: dto.accent_color,
  }
}

export function mapStudySessionFromDto(dto: StudySessionDto): StudySession {
  return {
    id: String(dto.id),
    subjectId: String(dto.subject),
    topic: dto.topic,
    date: dto.date,
    durationMinutes: dto.duration_minutes,
    notes: dto.notes,
    createdAt: Date.parse(dto.created_at) || 0,
  }
}

export async function fetchSubjects(
  signal?: AbortSignal,
): Promise<LearningSubject[]> {
  const dtos = await fetchAllPages<SubjectDto>('/learning/subjects/', signal)
  return dtos.map(mapSubjectFromDto)
}

export async function createSubjectApi(
  input: LearningSubjectInput,
): Promise<LearningSubject> {
  const dto = await apiRequest<SubjectDto>('/learning/subjects/', {
    method: 'POST',
    body: {
      name: input.name.trim(),
      description: input.description?.trim() ?? '',
      weekly_goal_hours: Math.round(input.weeklyGoalHours * 10) / 10,
      ...(input.accentColor ? { accent_color: input.accentColor } : {}),
    },
  })
  return mapSubjectFromDto(dto)
}

export async function updateSubjectApi(
  subjectId: string,
  input: LearningSubjectInput,
): Promise<LearningSubject> {
  const dto = await apiRequest<SubjectDto>(
    `/learning/subjects/${Number(subjectId)}/`,
    {
      method: 'PATCH',
      body: {
        name: input.name.trim(),
        description: input.description?.trim() ?? '',
        weekly_goal_hours: Math.round(input.weeklyGoalHours * 10) / 10,
        ...(input.accentColor ? { accent_color: input.accentColor } : {}),
      },
    },
  )
  return mapSubjectFromDto(dto)
}

export async function deleteSubjectApi(subjectId: string): Promise<void> {
  await apiRequest<void>(`/learning/subjects/${Number(subjectId)}/`, {
    method: 'DELETE',
  })
}

export async function fetchStudySessions(
  signal?: AbortSignal,
): Promise<StudySession[]> {
  const dtos = await fetchAllPages<StudySessionDto>(
    '/learning/sessions/',
    signal,
  )
  return dtos.map(mapStudySessionFromDto)
}

export async function createStudySessionApi(
  input: StudySessionInput,
): Promise<StudySession> {
  const dto = await apiRequest<StudySessionDto>('/learning/sessions/', {
    method: 'POST',
    body: {
      subject: Number(input.subjectId),
      topic: input.topic.trim(),
      date: input.date,
      duration_minutes: Math.round(input.durationMinutes),
      notes: input.notes?.trim() ?? '',
    },
  })
  return mapStudySessionFromDto(dto)
}

export async function updateStudySessionApi(
  sessionId: string,
  input: StudySessionInput,
): Promise<StudySession> {
  const dto = await apiRequest<StudySessionDto>(
    `/learning/sessions/${Number(sessionId)}/`,
    {
      method: 'PATCH',
      body: {
        subject: Number(input.subjectId),
        topic: input.topic.trim(),
        date: input.date,
        duration_minutes: Math.round(input.durationMinutes),
        notes: input.notes?.trim() ?? '',
      },
    },
  )
  return mapStudySessionFromDto(dto)
}

export async function deleteStudySessionApi(sessionId: string): Promise<void> {
  await apiRequest<void>(`/learning/sessions/${Number(sessionId)}/`, {
    method: 'DELETE',
  })
}
