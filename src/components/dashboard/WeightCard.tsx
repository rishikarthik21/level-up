import { Minus, Scale, TrendingDown, TrendingUp } from 'lucide-react'
import type { WeightEntry } from '../../types/fitness'
import { formatDateKeyShort } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'

interface WeightCardProps {
  latestEntry: WeightEntry | null
  weightDeltaKg: number | null
  targetWeightKg: number | null
  weeklyWorkoutCount: number
  weeklyFootballCount: number
  onManageFitness?: () => void
}

export function WeightCard({
  latestEntry,
  weightDeltaKg,
  targetWeightKg,
  weeklyWorkoutCount,
  weeklyFootballCount,
  onManageFitness,
}: WeightCardProps) {
  const renderBadge = () => {
    if (weightDeltaKg !== null) {
      const isDecreaseOrFlat = weightDeltaKg <= 0
      const formattedDelta = `${weightDeltaKg > 0 ? '+' : ''}${weightDeltaKg.toFixed(1)} kg`

      return (
        <span
          className={[
            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tabular-nums',
            weightDeltaKg === 0
              ? 'border-white/[0.1] bg-[#171A26] text-zinc-300'
              : isDecreaseOrFlat
                ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-400/20 bg-amber-500/10 text-amber-300',
          ].join(' ')}
        >
          {weightDeltaKg === 0 ? (
            <Minus className="h-3 w-3" aria-hidden="true" />
          ) : isDecreaseOrFlat ? (
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
          ) : (
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
          )}
          {formattedDelta}
        </span>
      )
    }

    if (latestEntry) {
      return (
        <span className="rounded-full border border-white/[0.08] bg-[#171A26] px-2.5 py-0.5 text-[11px] font-medium text-zinc-400">
          Baseline
        </span>
      )
    }

    return null
  }

  return (
    <Card className="flex flex-col justify-between">
      <CardHeader
        title="Current Weight"
        subtitle={
          latestEntry
            ? `Logged ${formatDateKeyShort(latestEntry.date)}`
            : 'No weight entries yet'
        }
        icon={<Scale className="h-4 w-4" aria-hidden="true" />}
        action={
          <div className="flex items-center gap-2">
            {renderBadge()}
            {onManageFitness && (
              <button
                type="button"
                onClick={onManageFitness}
                className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                Manage
              </button>
            )}
          </div>
        }
      />

      <div className="mt-4">
        <div className="flex items-baseline gap-2.5">
          {latestEntry ? (
            <>
              <span className="text-3xl font-semibold tracking-tight text-zinc-100 tabular-nums">
                {latestEntry.weightKg.toFixed(1)}
              </span>
              <span className="text-sm font-medium text-zinc-400">kg</span>
            </>
          ) : (
            <span className="text-lg font-medium text-zinc-400">
              No weight logged
            </span>
          )}
          <span className="ml-auto text-xs text-zinc-500 tabular-nums">
            {targetWeightKg !== null
              ? `Target ${targetWeightKg.toFixed(1)} kg`
              : 'No target set'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-white/[0.06] bg-[#171A26] px-3 py-2.5">
            <span className="block text-[11px] text-zinc-400">
              Workout (7d)
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-zinc-100 tabular-nums">
              {weeklyWorkoutCount}{' '}
              {weeklyWorkoutCount === 1 ? 'session' : 'sessions'}
            </span>
          </div>
          <div className="rounded-xl border border-white/[0.06] bg-[#171A26] px-3 py-2.5">
            <span className="block text-[11px] text-zinc-400">
              Football (7d)
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-zinc-100 tabular-nums">
              {weeklyFootballCount}{' '}
              {weeklyFootballCount === 1 ? 'session' : 'sessions'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  )
}
