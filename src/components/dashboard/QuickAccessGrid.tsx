import { ArrowUpRight } from 'lucide-react'
import type { QuickAccessItem, SectionId } from '../../types/dashboard'
import { SECTION_ICON_MAP } from '../layout/navigation'

interface QuickAccessGridProps {
  items: QuickAccessItem[]
  onNavigate: (section: SectionId) => void
}

const ACCENT_ICON_BG: Record<QuickAccessItem['accent'], string> = {
  indigo: 'text-indigo-300 bg-indigo-500/10 border-indigo-400/20',
  violet: 'text-violet-300 bg-violet-500/10 border-violet-400/20',
  blue: 'text-sky-300 bg-sky-500/10 border-sky-400/20',
  purple: 'text-purple-300 bg-purple-500/10 border-purple-400/20',
  slate: 'text-zinc-300 bg-white/[0.05] border-white/[0.1]',
}

export function QuickAccessGrid({
  items,
  onNavigate,
}: QuickAccessGridProps) {
  return (
    <section aria-labelledby="quick-access-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2
          id="quick-access-heading"
          className="text-xs font-semibold uppercase tracking-wider text-zinc-400"
        >
          Quick Access
        </h2>
        <span className="text-xs text-zinc-500">Jump to a workspace section</span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((item) => {
          const Icon = SECTION_ICON_MAP[item.id]

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={[
                'group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#11131C] p-4 text-left',
                'transition-all hover:border-indigo-400/30 hover:bg-[#141724]',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
              ].join(' ')}
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div
                  className={[
                    'flex h-9 w-9 items-center justify-center rounded-xl border',
                    ACCENT_ICON_BG[item.accent],
                  ].join(' ')}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <ArrowUpRight
                  className="h-4 w-4 text-zinc-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-300"
                  aria-hidden="true"
                />
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-semibold text-zinc-100">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-400">{item.subtitle}</p>
                <p className="mt-2.5 text-[11px] font-medium text-zinc-500 tabular-nums">
                  {item.metric}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
