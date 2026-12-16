import { useEffect, useRef } from 'react'
import {
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  X,
} from 'lucide-react'
import type { SectionId } from '../../types/dashboard'
import { NAV_ITEMS } from './navigation'

interface SidebarProps {
  activeSection: SectionId
  onSelectSection: (section: SectionId) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  completedCount: number
  totalCount: number
  username: string
}

interface SidebarContentProps {
  activeSection: SectionId
  onSelectSection: (section: SectionId) => void
  collapsed: boolean
  isMobile?: boolean
  onToggleCollapse?: () => void
  onCloseMobile?: () => void
  completedCount: number
  totalCount: number
  username: string
}

function SidebarContent({
  activeSection,
  onSelectSection,
  collapsed,
  isMobile = false,
  onToggleCollapse,
  onCloseMobile,
  completedCount,
  totalCount,
  username,
}: SidebarContentProps) {
  const showLabels = isMobile || !collapsed

  const handleSelect = (id: SectionId) => {
    onSelectSection(id)
    if (isMobile && onCloseMobile) {
      onCloseMobile()
    }
  }

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand header */}
        <div
          className={[
            'flex h-16 items-center border-b border-white/[0.06] px-4',
            showLabels ? 'justify-between' : 'justify-center',
          ].join(' ')}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-[0_0_20px_-4px_rgba(129,140,248,0.65)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            {showLabels && (
              <div className="min-w-0">
                <span className="block text-sm font-semibold tracking-[0.08em] text-zinc-100">
                  LEVEL UP
                </span>
                <span className="block text-[11px] text-zinc-500">
                  Personal OS
                </span>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            showLabels && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                aria-expanded={!collapsed}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
              >
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              </button>
            )
          )}
        </div>

        {/* Navigation links */}
        <nav aria-label="Main navigation" className="px-3 py-4">
          {showLabels && (
            <p className="mb-2 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Workspace
            </p>
          )}
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeSection === item.id

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={!showLabels ? item.label : undefined}
                    aria-current={isActive ? 'page' : undefined}
                    className={[
                      'group relative flex w-full items-center rounded-xl text-sm font-medium transition-colors',
                      'min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400',
                      showLabels ? 'gap-3 px-3 py-2' : 'justify-center px-2 py-2.5',
                      isActive
                        ? 'border border-indigo-400/20 bg-indigo-500/[0.12] text-zinc-100'
                        : 'border border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200',
                    ].join(' ')}
                  >
                    <Icon
                      className={[
                        'h-4 w-4 shrink-0 transition-colors',
                        isActive
                          ? 'text-indigo-300'
                          : 'text-zinc-500 group-hover:text-zinc-300',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                    {showLabels && <span className="truncate">{item.label}</span>}
                    {isActive && showLabels && (
                      <span
                        className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>

      {/* Footer / Expand trigger */}
      <div className="border-t border-white/[0.06] p-3">
        {!isMobile && collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            aria-expanded={!collapsed}
            title="Expand sidebar"
            className="flex h-10 w-full items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-white/[0.05] hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <div className="rounded-xl border border-white/[0.06] bg-[#141722] px-3 py-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-200">Daily Focus</span>
              <span className="rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-medium text-indigo-300 tabular-nums">
                {completedCount}/{totalCount} done
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] text-zinc-500">
              Signed in as {username}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar({
  activeSection,
  onSelectSection,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  completedCount,
  totalCount,
  username,
}: SidebarProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (mobileOpen && !dialog.open) {
      dialog.showModal()
    } else if (!mobileOpen && dialog.open) {
      dialog.close()
    }
  }, [mobileOpen])

  return (
    <>
      {/* Desktop persistent collapsible sidebar */}
      <aside
        aria-label="Primary sidebar"
        className={[
          'hidden lg:flex lg:shrink-0 lg:flex-col border-r border-white/[0.06] bg-[#0D0F16]',
          'motion-safe:transition-[width] motion-safe:duration-200 motion-safe:ease-out',
          collapsed ? 'lg:w-[76px]' : 'lg:w-[244px]',
        ].join(' ')}
      >
        <SidebarContent
          activeSection={activeSection}
          onSelectSection={onSelectSection}
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          completedCount={completedCount}
          totalCount={totalCount}
          username={username}
        />
      </aside>

      {/* Mobile accessible modal drawer */}
      <dialog
        ref={dialogRef}
        id="mobile-navigation-drawer"
        aria-label="Navigation menu"
        onCancel={(event) => {
          event.preventDefault()
          onCloseMobile()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            onCloseMobile()
          }
        }}
        className="mobile-nav-dialog m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-zinc-100 lg:hidden"
      >
        <div className="h-full w-[272px] max-w-[82vw] border-r border-white/[0.08] bg-[#0D0F16] shadow-2xl">
          <SidebarContent
            activeSection={activeSection}
            onSelectSection={onSelectSection}
            collapsed={false}
            isMobile
            onCloseMobile={onCloseMobile}
            completedCount={completedCount}
            totalCount={totalCount}
            username={username}
          />
        </div>
      </dialog>
    </>
  )
}
