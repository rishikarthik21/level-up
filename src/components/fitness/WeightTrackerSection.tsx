import { useId, useMemo, useRef, useState } from 'react'
import { Pencil, Plus, Scale, Target } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { WeightEntry, WeightEntryInput } from '../../types/fitness'
import { formatDateKeyLong, formatDateKeyShort } from '../../utils/date'
import { Card, CardHeader } from '../ui/Card'
import { ConfirmDeleteButton } from '../ui/ConfirmDeleteButton'

interface WeightTrackerSectionProps {
  todayKey: string
  entriesAsc: WeightEntry[]
  entriesDesc: WeightEntry[]
  targetWeightKg: number | null
  onAddEntry: (input: WeightEntryInput) => Promise<boolean> | boolean
  onUpdateEntry: (id: string, input: WeightEntryInput) => Promise<boolean> | boolean
  onDeleteEntry: (id: string) => Promise<boolean> | boolean
  onUpdateTargetWeight: (targetKg: number | null) => Promise<boolean> | boolean
}

interface WeightChartPoint {
  date: string
  label: string
  weightKg: number
}

interface WeightTooltipProps {
  active?: boolean
  payload?: Array<{
    payload?: WeightChartPoint
  }>
}

function WeightChartTooltip({ active, payload }: WeightTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  const point = payload[0]?.payload
  if (!point) return null

  return (
    <div className="rounded-xl border border-white/[0.1] bg-[#141722]/95 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
      <p className="text-[11px] text-zinc-400">{formatDateKeyLong(point.date)}</p>
      <p className="mt-1 text-sm font-semibold text-zinc-100 tabular-nums">
        {point.weightKg.toFixed(1)} kg
      </p>
    </div>
  )
}

export function WeightTrackerSection({
  todayKey,
  entriesAsc,
  entriesDesc,
  targetWeightKg,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onUpdateTargetWeight,
}: WeightTrackerSectionProps) {
  const formId = useId()
  const weightInputRef = useRef<HTMLInputElement>(null)
  const targetInputRef = useRef<HTMLInputElement>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [dateValue, setDateValue] = useState(todayKey)
  const [weightValue, setWeightValue] = useState('')
  const [formError, setFormError] = useState('')

  const [isEditingTarget, setIsEditingTarget] = useState(false)
  const [targetValue, setTargetValue] = useState(
    targetWeightKg !== null ? targetWeightKg.toFixed(1) : '',
  )
  const [targetError, setTargetError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const chartData = useMemo<WeightChartPoint[]>(
    () =>
      entriesAsc.map((entry) => ({
        date: entry.date,
        label: formatDateKeyShort(entry.date),
        weightKg: entry.weightKg,
      })),
    [entriesAsc],
  )

  const yDomain = useMemo<[number, number]>(() => {
    const values = entriesAsc.map((e) => e.weightKg)
    if (targetWeightKg !== null) {
      values.push(targetWeightKg)
    }
    if (values.length === 0) return [50, 70]
    const min = Math.min(...values)
    const max = Math.max(...values)
    const padding = Math.max(1.5, (max - min) * 0.25)
    return [
      Math.floor((min - padding) * 10) / 10,
      Math.ceil((max + padding) * 10) / 10,
    ]
  }, [entriesAsc, targetWeightKg])

  const resetForm = () => {
    setEditingId(null)
    setDateValue(todayKey)
    setWeightValue('')
    setFormError('')
  }

  const startEditEntry = (entry: WeightEntry) => {
    setEditingId(entry.id)
    setDateValue(entry.date)
    setWeightValue(entry.weightKg.toFixed(1))
    setFormError('')
    setConfirmDeleteId(null)
    weightInputRef.current?.focus()
  }

  const handleWeightSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const parsedWeight = Number(weightValue)
    if (!dateValue) {
      setFormError('Please choose a valid date.')
      return
    }
    if (!Number.isFinite(parsedWeight) || parsedWeight < 20 || parsedWeight > 400) {
      setFormError('Enter a valid weight between 20 and 400 kg.')
      weightInputRef.current?.focus()
      return
    }

    const ok = editingId
      ? await onUpdateEntry(editingId, { date: dateValue, weightKg: parsedWeight })
      : await onAddEntry({ date: dateValue, weightKg: parsedWeight })

    if (ok) {
      resetForm()
    }
  }

  const handleTargetSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmed = targetValue.trim()
    if (!trimmed) {
      const ok = await onUpdateTargetWeight(null)
      if (ok) {
        setIsEditingTarget(false)
        setTargetError('')
      }
      return
    }

    const parsed = Number(trimmed)
    if (!Number.isFinite(parsed) || parsed < 20 || parsed > 400) {
      setTargetError('Enter a target between 20 and 400 kg, or clear it.')
      targetInputRef.current?.focus()
      return
    }

    const ok = await onUpdateTargetWeight(parsed)
    if (ok) {
      setIsEditingTarget(false)
      setTargetError('')
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Add / Edit Weight Form & Target Weight Config */}
        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader
              title={editingId ? 'Edit Weight Entry' : 'Log Weight'}
              subtitle={
                editingId
                  ? 'Update the date or measurement below'
                  : 'Record a weight measurement in kg'
              }
              icon={<Scale className="h-4 w-4" aria-hidden="true" />}
            />

            <form
              onSubmit={handleWeightSubmit}
              noValidate
              className="mt-4 space-y-4"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${formId}-date`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Date
                  </label>
                  <input
                    id={`${formId}-date`}
                    name="date"
                    type="date"
                    required
                    value={dateValue}
                    onChange={(event) => {
                      setDateValue(event.target.value)
                      if (formError) setFormError('')
                    }}
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-weight`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Weight (kg)
                  </label>
                  <input
                    ref={weightInputRef}
                    id={`${formId}-weight`}
                    name="weightKg"
                    type="number"
                    step="0.1"
                    min="20"
                    max="400"
                    required
                    value={weightValue}
                    onChange={(event) => {
                      setWeightValue(event.target.value)
                      if (formError) setFormError('')
                    }}
                    aria-invalid={formError ? 'true' : undefined}
                    aria-describedby={formError ? `${formId}-error` : undefined}
                    placeholder="e.g., 58.5"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                </div>
              </div>

              {formError && (
                <p
                  id={`${formId}-error`}
                  role="alert"
                  className="text-xs text-rose-400"
                >
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="min-h-[40px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {editingId ? 'Save Entry' : 'Add Weight'}
                </button>
              </div>
            </form>
          </Card>

          {/* Target Weight Configuration */}
          <Card>
            <CardHeader
              title="Target Weight"
              subtitle="Optional goal line on your progression chart"
              icon={<Target className="h-4 w-4" aria-hidden="true" />}
              action={
                !isEditingTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      setTargetValue(
                        targetWeightKg !== null ? targetWeightKg.toFixed(1) : '',
                      )
                      setTargetError('')
                      setIsEditingTarget(true)
                    }}
                    className="rounded-lg border border-white/[0.08] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-indigo-300 transition-colors hover:border-indigo-400/30 hover:bg-indigo-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    {targetWeightKg !== null ? 'Edit' : 'Configure'}
                  </button>
                )
              }
            />

            {isEditingTarget ? (
              <form
                onSubmit={handleTargetSubmit}
                noValidate
                className="mt-4 space-y-3"
              >
                <div>
                  <label
                    htmlFor={`${formId}-target`}
                    className="mb-1.5 block text-xs font-medium text-zinc-300"
                  >
                    Target weight (kg)
                  </label>
                  <input
                    ref={targetInputRef}
                    id={`${formId}-target`}
                    name="targetWeightKg"
                    type="number"
                    step="0.1"
                    min="20"
                    max="400"
                    value={targetValue}
                    onChange={(event) => {
                      setTargetValue(event.target.value)
                      if (targetError) setTargetError('')
                    }}
                    aria-invalid={targetError ? 'true' : undefined}
                    aria-describedby={
                      targetError ? `${formId}-target-error` : undefined
                    }
                    placeholder="Leave blank to clear target"
                    className="min-h-[44px] w-full rounded-xl border border-white/[0.1] bg-[#0D0F16] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 tabular-nums focus:border-indigo-400/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  />
                  {targetError && (
                    <p
                      id={`${formId}-target-error`}
                      role="alert"
                      className="mt-1.5 text-xs text-rose-400"
                    >
                      {targetError}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  {targetWeightKg !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateTargetWeight(null)
                        setTargetValue('')
                        setIsEditingTarget(false)
                        setTargetError('')
                      }}
                      className="mr-auto min-h-[38px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                    >
                      Clear Target
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingTarget(false)
                      setTargetError('')
                    }}
                    className="min-h-[38px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="min-h-[38px] rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
                  >
                    Save Target
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-4 flex items-baseline justify-between">
                {targetWeightKg !== null ? (
                  <>
                    <span className="text-xl font-semibold text-zinc-100 tabular-nums">
                      {targetWeightKg.toFixed(1)} kg
                    </span>
                    <span className="text-xs text-zinc-400">
                      Target configured
                    </span>
                  </>
                ) : (
                  <p className="text-xs text-zinc-400">
                    No target weight set yet. Click Configure to set your goal.
                  </p>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Weight Progression Chart */}
        <Card className="flex flex-col justify-between lg:col-span-7">
          <CardHeader
            title="Weight Progression"
            subtitle="Logged measurements ordered chronologically"
            action={
              <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
                {entriesAsc.length}{' '}
                {entriesAsc.length === 1 ? 'entry' : 'entries'}
              </span>
            }
          />

          {chartData.length === 0 ? (
            <div className="mt-6 flex h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-6 text-center">
              <p className="text-sm font-medium text-zinc-200">
                No weight entries yet
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Add a weight measurement on the left to plot your progression.
              </p>
            </div>
          ) : (
            <div className="mt-5 h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="weightChartGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#818CF8" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#818CF8" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="rgba(255, 255, 255, 0.06)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#71717A', fontSize: 11 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#71717A', fontSize: 11 }}
                    tickFormatter={(val: number) => `${val}kg`}
                    domain={yDomain}
                  />
                  <Tooltip
                    content={<WeightChartTooltip />}
                    cursor={{
                      stroke: 'rgba(129, 140, 248, 0.3)',
                      strokeWidth: 1,
                    }}
                  />
                  {targetWeightKg !== null && (
                    <ReferenceLine
                      y={targetWeightKg}
                      stroke="#A78BFA"
                      strokeDasharray="4 4"
                      label={{
                        value: `Target ${targetWeightKg.toFixed(1)} kg`,
                        fill: '#C4B5FD',
                        fontSize: 11,
                        position: 'insideTopRight',
                      }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="weightKg"
                    stroke="#818CF8"
                    strokeWidth={2}
                    fill="url(#weightChartGradient)"
                    dot={{
                      r: 4,
                      fill: '#818CF8',
                      stroke: '#090A0F',
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 5,
                      fill: '#A78BFA',
                      stroke: '#090A0F',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Weight History Table / List */}
      <Card>
        <CardHeader
          title="Weight History"
          subtitle="Newest entries appear first"
          action={
            <span className="rounded-lg border border-white/[0.07] bg-[#171A26] px-2.5 py-1 text-xs font-medium text-zinc-300 tabular-nums">
              {entriesDesc.length} logged
            </span>
          }
        />

        {entriesDesc.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/[0.1] bg-[#0D0F16] px-4 py-8 text-center">
            <p className="text-sm font-medium text-zinc-200">
              Your weight history is empty
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Log your first weight entry above to begin tracking changes.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.05]">
            {entriesDesc.map((entry, index) => {
              const previous = entriesDesc[index + 1]
              const entryDelta = previous
                ? Number((entry.weightKg - previous.weightKg).toFixed(1))
                : null

              return (
                <li
                  key={entry.id}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="text-base font-semibold text-zinc-100 tabular-nums">
                      {entry.weightKg.toFixed(1)} kg
                    </span>
                    {entryDelta !== null ? (
                      <span
                        className={[
                          'rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums',
                          entryDelta <= 0
                            ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-300'
                            : 'border-amber-400/20 bg-amber-500/10 text-amber-300',
                        ].join(' ')}
                      >
                        {entryDelta > 0 ? '+' : ''}
                        {entryDelta.toFixed(1)} kg
                      </span>
                    ) : (
                      <span className="rounded-full border border-white/[0.08] bg-[#171A26] px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                        Baseline
                      </span>
                    )}
                    <span className="text-xs text-zinc-400 tabular-nums">
                      {formatDateKeyLong(entry.date)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => startEditEntry(entry)}
                      aria-label={`Edit weight entry for ${entry.date}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <ConfirmDeleteButton
                      itemLabel={`weight entry for ${entry.date}`}
                      isConfirming={confirmDeleteId === entry.id}
                      onStartConfirm={() => setConfirmDeleteId(entry.id)}
                      onConfirmDelete={async () => {
                        const deleted = await onDeleteEntry(entry.id)
                        if (deleted) {
                          if (editingId === entry.id) resetForm()
                          setConfirmDeleteId(null)
                        }
                      }}
                      onCancelConfirm={() => setConfirmDeleteId(null)}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
