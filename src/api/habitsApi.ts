import { apiRequest, fetchAllPages } from './client'
import type { HabitCategory, HabitHistory, HabitInput, HabitItem } from '../types/dashboard'

export interface HabitDto {
  id: number
  name: string
  description: string
  category: HabitCategory
  tag: string
  duration_label: string
  frequency: 'daily' | 'weekly'
  target: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface HabitCompletionDto {
  id: number
  habit: number
  habit_name: string
  date: string
  completed: boolean
  created_at: string
  updated_at: string
}

export function mapHabitFromDto(dto: HabitDto): HabitItem {
  return {
    id: String(dto.id),
    title: dto.name,
    category: dto.category,
    tag: dto.tag || dto.category,
    durationLabel: dto.duration_label,
  }
}

export function mapHabitInputToDto(input: HabitInput) {
  const trimmedTag = input.tag?.trim() ?? ''
  const trimmedDuration = input.durationLabel?.trim() ?? ''
  return {
    name: input.title.trim(),
    category: input.category,
    tag: trimmedTag.length > 0 ? trimmedTag : input.category,
    duration_label: trimmedDuration,
  }
}

export function buildHabitHistoryFromCompletions(
  completions: HabitCompletionDto[],
): HabitHistory {
  const history: HabitHistory = {}
  for (const item of completions) {
    if (!item.completed) continue
    const habitId = String(item.habit)
    const existing = history[item.date]
    if (existing) {
      if (!existing.includes(habitId)) {
        existing.push(habitId)
      }
    } else {
      history[item.date] = [habitId]
    }
  }
  return history
}

export async function fetchHabits(signal?: AbortSignal): Promise<HabitItem[]> {
  const dtos = await fetchAllPages<HabitDto>('/habits/', signal)
  return dtos.map(mapHabitFromDto)
}

export async function fetchHabitCompletions(
  signal?: AbortSignal,
): Promise<HabitHistory> {
  const dtos = await fetchAllPages<HabitCompletionDto>(
    '/habits/completions/?completed=true',
    signal,
  )
  return buildHabitHistoryFromCompletions(dtos)
}

export async function createHabitApi(input: HabitInput): Promise<HabitItem> {
  const dto = await apiRequest<HabitDto>('/habits/', {
    method: 'POST',
    body: mapHabitInputToDto(input),
  })
  return mapHabitFromDto(dto)
}

export async function updateHabitApi(
  habitId: string,
  input: HabitInput,
): Promise<HabitItem> {
  const dto = await apiRequest<HabitDto>(`/habits/${Number(habitId)}/`, {
    method: 'PATCH',
    body: mapHabitInputToDto(input),
  })
  return mapHabitFromDto(dto)
}

export async function deleteHabitApi(habitId: string): Promise<void> {
  await apiRequest<void>(`/habits/${Number(habitId)}/`, {
    method: 'DELETE',
  })
}

export async function setHabitCompletionApi(
  habitId: string,
  date: string,
  completed: boolean,
): Promise<HabitCompletionDto> {
  return apiRequest<HabitCompletionDto>(
    `/habits/${Number(habitId)}/completions/`,
    {
      method: 'POST',
      body: { date, completed },
    },
  )
}
