import { apiRequest, fetchAllPages } from './client'
import type {
  FootballSession,
  FootballSessionInput,
  WeightEntry,
  WeightEntryInput,
  WorkoutExercise,
  WorkoutSession,
  WorkoutSessionInput,
} from '../types/fitness'

export interface WeightEntryDto {
  id: number
  date: string
  weight_kg: string | number
  created_at: string
  updated_at: string
}

export interface TargetWeightDto {
  target_weight_kg: string | number | null
  updated_at: string
}

export interface WorkoutExerciseDto {
  id: number
  name: string
  sets: number
  reps: number
  weight_kg: string | number | null
  order: number
}

export interface WorkoutSessionDto {
  id: number
  date: string
  workout_type: string
  notes: string
  exercises: WorkoutExerciseDto[]
  created_at: string
  updated_at: string
}

export interface FootballSessionDto {
  id: number
  date: string
  duration_minutes: number
  session_type: string
  notes: string
  created_at: string
  updated_at: string
}

export function mapWeightEntryFromDto(dto: WeightEntryDto): WeightEntry {
  return {
    id: String(dto.id),
    date: dto.date,
    weightKg: Number(dto.weight_kg),
    createdAt: Date.parse(dto.created_at) || 0,
  }
}

export function mapTargetWeightFromDto(dto: TargetWeightDto): number | null {
  return dto.target_weight_kg === null ? null : Number(dto.target_weight_kg)
}

export function mapWorkoutExerciseFromDto(
  dto: WorkoutExerciseDto,
): WorkoutExercise {
  return {
    id: String(dto.id),
    name: dto.name,
    sets: dto.sets,
    reps: dto.reps,
    weightKg: dto.weight_kg === null ? null : Number(dto.weight_kg),
  }
}

export function mapWorkoutSessionFromDto(
  dto: WorkoutSessionDto,
): WorkoutSession {
  return {
    id: String(dto.id),
    date: dto.date,
    workoutType: dto.workout_type,
    exercises: dto.exercises.map(mapWorkoutExerciseFromDto),
    createdAt: Date.parse(dto.created_at) || 0,
  }
}

export function mapWorkoutInputToDto(input: WorkoutSessionInput) {
  return {
    date: input.date,
    workout_type: input.workoutType.trim(),
    exercises: input.exercises.map((exercise, index) => ({
      name: exercise.name.trim(),
      sets: Math.max(1, Math.round(exercise.sets)),
      reps: Math.max(1, Math.round(exercise.reps)),
      weight_kg:
        exercise.weightKg !== null && Number.isFinite(exercise.weightKg)
          ? Math.round(exercise.weightKg * 10) / 10
          : null,
      order: index,
    })),
  }
}

export function mapFootballSessionFromDto(
  dto: FootballSessionDto,
): FootballSession {
  return {
    id: String(dto.id),
    date: dto.date,
    durationMinutes: dto.duration_minutes,
    sessionType: dto.session_type,
    createdAt: Date.parse(dto.created_at) || 0,
  }
}

export async function fetchWeightEntries(
  signal?: AbortSignal,
): Promise<WeightEntry[]> {
  const dtos = await fetchAllPages<WeightEntryDto>('/fitness/weights/', signal)
  return dtos.map(mapWeightEntryFromDto)
}

export async function createWeightEntryApi(
  input: WeightEntryInput,
): Promise<WeightEntry> {
  const dto = await apiRequest<WeightEntryDto>('/fitness/weights/', {
    method: 'POST',
    body: {
      date: input.date,
      weight_kg: Math.round(input.weightKg * 10) / 10,
    },
  })
  return mapWeightEntryFromDto(dto)
}

export async function updateWeightEntryApi(
  id: string,
  input: WeightEntryInput,
): Promise<WeightEntry> {
  const dto = await apiRequest<WeightEntryDto>(
    `/fitness/weights/${Number(id)}/`,
    {
      method: 'PATCH',
      body: {
        date: input.date,
        weight_kg: Math.round(input.weightKg * 10) / 10,
      },
    },
  )
  return mapWeightEntryFromDto(dto)
}

export async function deleteWeightEntryApi(id: string): Promise<void> {
  await apiRequest<void>(`/fitness/weights/${Number(id)}/`, {
    method: 'DELETE',
  })
}

export async function fetchTargetWeight(
  signal?: AbortSignal,
): Promise<number | null> {
  const dto = await apiRequest<TargetWeightDto>('/fitness/target-weight/', {
    method: 'GET',
    signal,
  })
  return mapTargetWeightFromDto(dto)
}

export async function updateTargetWeightApi(
  targetKg: number | null,
): Promise<number | null> {
  const dto = await apiRequest<TargetWeightDto>('/fitness/target-weight/', {
    method: 'PATCH',
    body: {
      target_weight_kg:
        targetKg === null ? null : Math.round(targetKg * 10) / 10,
    },
  })
  return mapTargetWeightFromDto(dto)
}

export async function fetchWorkoutSessions(
  signal?: AbortSignal,
): Promise<WorkoutSession[]> {
  const dtos = await fetchAllPages<WorkoutSessionDto>(
    '/fitness/workouts/',
    signal,
  )
  return dtos.map(mapWorkoutSessionFromDto)
}

export async function createWorkoutSessionApi(
  input: WorkoutSessionInput,
): Promise<WorkoutSession> {
  const dto = await apiRequest<WorkoutSessionDto>('/fitness/workouts/', {
    method: 'POST',
    body: mapWorkoutInputToDto(input),
  })
  return mapWorkoutSessionFromDto(dto)
}

export async function updateWorkoutSessionApi(
  id: string,
  input: WorkoutSessionInput,
): Promise<WorkoutSession> {
  const dto = await apiRequest<WorkoutSessionDto>(
    `/fitness/workouts/${Number(id)}/`,
    {
      method: 'PATCH',
      body: mapWorkoutInputToDto(input),
    },
  )
  return mapWorkoutSessionFromDto(dto)
}

export async function deleteWorkoutSessionApi(id: string): Promise<void> {
  await apiRequest<void>(`/fitness/workouts/${Number(id)}/`, {
    method: 'DELETE',
  })
}

export async function fetchFootballSessions(
  signal?: AbortSignal,
): Promise<FootballSession[]> {
  const dtos = await fetchAllPages<FootballSessionDto>(
    '/fitness/football/',
    signal,
  )
  return dtos.map(mapFootballSessionFromDto)
}

export async function createFootballSessionApi(
  input: FootballSessionInput,
): Promise<FootballSession> {
  const dto = await apiRequest<FootballSessionDto>('/fitness/football/', {
    method: 'POST',
    body: {
      date: input.date,
      duration_minutes: Math.round(input.durationMinutes),
      session_type: input.sessionType.trim(),
    },
  })
  return mapFootballSessionFromDto(dto)
}

export async function updateFootballSessionApi(
  id: string,
  input: FootballSessionInput,
): Promise<FootballSession> {
  const dto = await apiRequest<FootballSessionDto>(
    `/fitness/football/${Number(id)}/`,
    {
      method: 'PATCH',
      body: {
        date: input.date,
        duration_minutes: Math.round(input.durationMinutes),
        session_type: input.sessionType.trim(),
      },
    },
  )
  return mapFootballSessionFromDto(dto)
}

export async function deleteFootballSessionApi(id: string): Promise<void> {
  await apiRequest<void>(`/fitness/football/${Number(id)}/`, {
    method: 'DELETE',
  })
}
