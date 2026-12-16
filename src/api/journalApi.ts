import { apiRequest, fetchAllPages } from './client'
import type {
  JournalEntry,
  JournalEntryInput,
  JournalMood,
} from '../types/journal'

export interface JournalEntryDto {
  id: number
  date: string
  title: string
  content: string
  mood: JournalMood | null
  tags: string[]
  went_well: string
  could_improve: string
  learned: string
  grateful_for: string
  tomorrow_priority: string
  created_at: string
  updated_at: string
}

export function mapJournalEntryFromDto(dto: JournalEntryDto): JournalEntry {
  return {
    id: String(dto.id),
    date: dto.date,
    title: dto.title,
    content: dto.content,
    mood: dto.mood,
    tags: dto.tags ?? [],
    reflections: {
      wentWell: dto.went_well ?? '',
      couldImprove: dto.could_improve ?? '',
      learned: dto.learned ?? '',
      gratefulFor: dto.grateful_for ?? '',
      tomorrowPriority: dto.tomorrow_priority ?? '',
    },
    createdAt: Date.parse(dto.created_at) || 0,
    updatedAt: Date.parse(dto.updated_at) || 0,
  }
}

export function mapJournalInputToDto(input: JournalEntryInput) {
  return {
    date: input.date,
    title: input.title.trim(),
    content: input.content.trim(),
    mood: input.mood,
    tags: input.tags,
    went_well: input.reflections.wentWell.trim(),
    could_improve: input.reflections.couldImprove.trim(),
    learned: input.reflections.learned.trim(),
    grateful_for: input.reflections.gratefulFor.trim(),
    tomorrow_priority: input.reflections.tomorrowPriority.trim(),
  }
}

export async function fetchJournalEntries(
  signal?: AbortSignal,
): Promise<JournalEntry[]> {
  const dtos = await fetchAllPages<JournalEntryDto>('/journal/entries/', signal)
  return dtos.map(mapJournalEntryFromDto)
}

export async function createJournalEntryApi(
  input: JournalEntryInput,
): Promise<JournalEntry> {
  const dto = await apiRequest<JournalEntryDto>('/journal/entries/', {
    method: 'POST',
    body: mapJournalInputToDto(input),
  })
  return mapJournalEntryFromDto(dto)
}

export async function updateJournalEntryApi(
  entryId: string,
  input: JournalEntryInput,
): Promise<JournalEntry> {
  const dto = await apiRequest<JournalEntryDto>(
    `/journal/entries/${Number(entryId)}/`,
    {
      method: 'PATCH',
      body: mapJournalInputToDto(input),
    },
  )
  return mapJournalEntryFromDto(dto)
}

export async function deleteJournalEntryApi(entryId: string): Promise<void> {
  await apiRequest<void>(`/journal/entries/${Number(entryId)}/`, {
    method: 'DELETE',
  })
}
