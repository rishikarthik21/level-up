import { useState } from 'react'
import { ArrowLeft, BookOpen, Clock, Layers, Plus } from 'lucide-react'
import type {
  LearningSubject,
  LearningSubjectInput,
  StudyChartPoint,
  StudySession,
  StudySessionInput,
  SubjectProgress,
} from '../../types/learning'
import { Card } from '../ui/Card'
import { LearningAnalyticsSection } from './LearningAnalyticsSection'
import { StudySessionsSection } from './StudySessionsSection'
import { SubjectsSection } from './SubjectsSection'

type LearningTab = 'analytics' | 'sessions' | 'subjects'

interface LearningViewProps {
  todayKey: string
  subjects: LearningSubject[]
  subjectMap: Record<string, LearningSubject>
  sessionsDesc: StudySession[]
  sessionsAsc: StudySession[]
  hoursToday: number
  hoursThisWeek: number
  hoursThisMonth: number
  weeklyGoalHours: number
  subjectProgress: SubjectProgress[]
  weeklyChartData: StudyChartPoint[]
  monthlyChartData: StudyChartPoint[]
  onAddSubject: (input: LearningSubjectInput) => Promise<boolean> | boolean
  onUpdateSubject: (id: string, input: LearningSubjectInput) => Promise<boolean> | boolean
  onDeleteSubject: (id: string) => Promise<boolean> | boolean
  onAddSession: (input: StudySessionInput) => Promise<boolean> | boolean
  onUpdateSession: (id: string, input: StudySessionInput) => Promise<boolean> | boolean
  onDeleteSession: (id: string) => Promise<boolean> | boolean
  onBackToDashboard: () => void
}

const TABS: Array<{ id: LearningTab; label: string }> = [
  { id: 'analytics', label: 'Analytics' },
  { id: 'sessions', label: 'Study Sessions' },
  { id: 'subjects', label: 'Subjects' },
]

export function LearningView({
  todayKey,
  subjects,
  subjectMap,
  sessionsDesc,
  sessionsAsc,
  hoursToday,
  hoursThisWeek,
  hoursThisMonth,
  weeklyGoalHours,
  subjectProgress,
  weeklyChartData,
  monthlyChartData,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onAddSession,
  onUpdateSession,
  onDeleteSession,
  onBackToDashboard,
}: LearningViewProps) {
  const [activeTab, setActiveTab] = useState<LearningTab>('analytics')
  const [isSessionFormOpen, setIsSessionFormOpen] = useState(false)

  const weeklyGoalPercent =
    weeklyGoalHours > 0
      ? Math.round((hoursThisWeek / weeklyGoalHours) * 100)
      : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-indigo-300/90">
            Skill Development
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
            Learning Tracker
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage study subjects, log focused learning sessions, and monitor
            weekly goals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-white/[0.08] bg-[#11131C] px-3.5 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-white/[0.16] hover:bg-[#161926] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Dashboard
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('sessions')
              setIsSessionFormOpen(true)
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Log Study Session
          </button>
        </div>
      </div>

      {/* Real-time Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Studied Today
            </span>
            <Clock className="h-4 w-4 text-indigo-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {hoursToday.toFixed(1)}h
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            {sessionsDesc.length}{' '}
            {sessionsDesc.length === 1 ? 'session' : 'sessions'} logged total
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              This Week (7d)
            </span>
            <BookOpen className="h-4 w-4 text-violet-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {hoursThisWeek.toFixed(1)}h
            <span className="ml-1.5 text-sm font-normal text-zinc-500">
              / {weeklyGoalHours}h goal
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            {weeklyGoalPercent}% of weekly target
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Active Subjects
            </span>
            <Layers className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-zinc-100 tabular-nums">
            {subjects.length}
          </p>
          <p className="mt-1 truncate text-xs text-zinc-400">
            {subjects.length > 0
              ? subjects.map((s) => s.name).join(', ')
              : 'Add a subject to start'}
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Learning tracker sections"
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
                  ? 'border border-indigo-400/30 bg-indigo-500/20 text-indigo-200'
                  : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {activeTab === 'analytics' && (
        <LearningAnalyticsSection
          hoursThisWeek={hoursThisWeek}
          hoursThisMonth={hoursThisMonth}
          weeklyGoalHours={weeklyGoalHours}
          subjectProgress={subjectProgress}
          weeklyChartData={weeklyChartData}
          monthlyChartData={monthlyChartData}
          recentSessions={sessionsDesc}
          subjectMap={subjectMap}
          onViewAllSessions={() => setActiveTab('sessions')}
        />
      )}

      {activeTab === 'sessions' && (
        <StudySessionsSection
          todayKey={todayKey}
          subjects={subjects}
          subjectMap={subjectMap}
          sessionsDesc={sessionsDesc}
          sessionsAsc={sessionsAsc}
          isFormOpen={isSessionFormOpen}
          onOpenForm={() => setIsSessionFormOpen(true)}
          onCloseForm={() => setIsSessionFormOpen(false)}
          onAddSession={onAddSession}
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
          onGoToSubjects={() => setActiveTab('subjects')}
        />
      )}

      {activeTab === 'subjects' && (
        <SubjectsSection
          subjectProgress={subjectProgress}
          onAddSubject={onAddSubject}
          onUpdateSubject={onUpdateSubject}
          onDeleteSubject={onDeleteSubject}
        />
      )}
    </div>
  )
}
