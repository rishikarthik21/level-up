import { useState } from 'react'
import { ArrowLeft, Dumbbell, Scale, Trophy } from 'lucide-react'
import type {
  FootballSession,
  FootballSessionInput,
  WeightEntry,
  WeightEntryInput,
  WorkoutSession,
  WorkoutSessionInput,
} from '../../types/fitness'
import { formatDateKeyShort } from '../../utils/date'
import { Card } from '../ui/Card'
import { FootballTrackerSection } from './FootballTrackerSection'
import { WeightTrackerSection } from './WeightTrackerSection'
import { WorkoutTrackerSection } from './WorkoutTrackerSection'

type FitnessTab = 'weight' | 'workouts' | 'football'

interface FitnessViewProps {
  todayKey: string
  weightEntriesAsc: WeightEntry[]
  weightEntriesDesc: WeightEntry[]
  latestWeightEntry: WeightEntry | null
  weightDeltaKg: number | null
  targetWeightKg: number | null
  workoutSessionsDesc: WorkoutSession[]
  weeklyWorkoutCount: number
  footballSessionsDesc: FootballSession[]
  weeklyFootballCount: number
  weeklyFootballMinutes: number
  onAddWeightEntry: (input: WeightEntryInput) => Promise<boolean> | boolean
  onUpdateWeightEntry: (id: string, input: WeightEntryInput) => Promise<boolean> | boolean
  onDeleteWeightEntry: (id: string) => Promise<boolean> | boolean
  onUpdateTargetWeight: (targetKg: number | null) => Promise<boolean> | boolean
  onAddWorkoutSession: (input: WorkoutSessionInput) => Promise<boolean> | boolean
  onUpdateWorkoutSession: (id: string, input: WorkoutSessionInput) => Promise<boolean> | boolean
  onDeleteWorkoutSession: (id: string) => Promise<boolean> | boolean
  onAddFootballSession: (input: FootballSessionInput) => Promise<boolean> | boolean
  onUpdateFootballSession: (id: string, input: FootballSessionInput) => Promise<boolean> | boolean
  onDeleteFootballSession: (id: string) => Promise<boolean> | boolean
  onBackToDashboard: () => void
}

const TABS: Array<{ id: FitnessTab; label: string }> = [
  { id: 'weight', label: 'Weight' },
  { id: 'workouts', label: 'Workouts' },
  { id: 'football', label: 'Football' },
]

export function FitnessView({
  todayKey,
  weightEntriesAsc,
  weightEntriesDesc,
  latestWeightEntry,
  weightDeltaKg,
  targetWeightKg,
  workoutSessionsDesc,
  weeklyWorkoutCount,
  footballSessionsDesc,
  weeklyFootballCount,
  weeklyFootballMinutes,
  onAddWeightEntry,
  onUpdateWeightEntry,
  onDeleteWeightEntry,
  onUpdateTargetWeight,
  onAddWorkoutSession,
  onUpdateWorkoutSession,
  onDeleteWorkoutSession,
  onAddFootballSession,
  onUpdateFootballSession,
  onDeleteFootballSession,
  onBackToDashboard,
}: FitnessViewProps) {
  const [activeTab, setActiveTab] = useState<FitnessTab>('weight')

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Physical Training
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Fitness Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Track body weight progression, structured workouts, and football
            sessions.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11131C] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.16] hover:bg-[#161926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </button>
      </div>

      {/* Real-time Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Latest Weight
            </span>
            <Scale className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          {latestWeightEntry ? (
            <>
              <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
                {latestWeightEntry.weightKg.toFixed(1)} kg
              </p>
              <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                {formatDateKeyShort(latestWeightEntry.date)}
                {weightDeltaKg !== null
                  ? ` · ${weightDeltaKg > 0 ? '+' : ''}${weightDeltaKg.toFixed(1)} kg`
                  : ' · Baseline'}
                {targetWeightKg !== null
                  ? ` · Target ${targetWeightKg.toFixed(1)} kg`
                  : ''}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-semibold text-zinc-300">
                No entries
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Log your first weight entry below
              </p>
            </>
          )}
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Workouts (7d)
            </span>
            <Dumbbell className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {weeklyWorkoutCount}
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            {workoutSessionsDesc.length} total logged
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Football (7d)
            </span>
            <Trophy className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {weeklyFootballCount}
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            {weeklyFootballMinutes} min in last 7 days
          </p>
        </Card>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Fitness tracker modules"
        className="inline-flex w-full flex-wrap gap-1.5 rounded-2xl border border-white/[0.07] bg-[#0D0F16] p-1.5 sm:w-fit"
      >
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'min-h-[38px] flex-1 rounded-xl px-4 py-1.5 text-xs font-medium transition-colors sm:flex-initial',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                isSelected
                  ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-400/30'
                  : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Active Module */}
      {activeTab === 'weight' && (
        <WeightTrackerSection
          todayKey={todayKey}
          entriesAsc={weightEntriesAsc}
          entriesDesc={weightEntriesDesc}
          targetWeightKg={targetWeightKg}
          onAddEntry={onAddWeightEntry}
          onUpdateEntry={onUpdateWeightEntry}
          onDeleteEntry={onDeleteWeightEntry}
          onUpdateTargetWeight={onUpdateTargetWeight}
        />
      )}

      {activeTab === 'workouts' && (
        <WorkoutTrackerSection
          todayKey={todayKey}
          sessionsDesc={workoutSessionsDesc}
          weeklyCount={weeklyWorkoutCount}
          onAddSession={onAddWorkoutSession}
          onUpdateSession={onUpdateWorkoutSession}
          onDeleteSession={onDeleteWorkoutSession}
        />
      )}

      {activeTab === 'football' && (
        <FootballTrackerSection
          todayKey={todayKey}
          sessionsDesc={footballSessionsDesc}
          weeklyCount={weeklyFootballCount}
          weeklyMinutes={weeklyFootballMinutes}
          onAddSession={onAddFootballSession}
          onUpdateSession={onUpdateFootballSession}
          onDeleteSession={onDeleteFootballSession}
        />
      )}
    </div>
  )
}
