export interface WeightEntry {
  id: string
  date: string
  weightKg: number
  createdAt: number
}

export interface WeightEntryInput {
  date: string
  weightKg: number
}

export interface WorkoutExercise {
  id: string
  name: string
  sets: number
  reps: number
  weightKg: number | null
}

export interface WorkoutSession {
  id: string
  date: string
  workoutType: string
  exercises: WorkoutExercise[]
  createdAt: number
}

export interface WorkoutSessionInput {
  date: string
  workoutType: string
  exercises: Array<{
    id?: string
    name: string
    sets: number
    reps: number
    weightKg: number | null
  }>
}

export interface FootballSession {
  id: string
  date: string
  durationMinutes: number
  sessionType: string
  createdAt: number
}

export interface FootballSessionInput {
  date: string
  durationMinutes: number
  sessionType: string
}
