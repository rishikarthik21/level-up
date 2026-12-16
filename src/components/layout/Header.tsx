import { LogOut, Menu, User } from 'lucide-react'
import type { SectionId } from '../../types/dashboard'
import { NAV_ITEMS } from './navigation'

interface HeaderProps {
  activeSection: SectionId
  mobileOpen: boolean
  onOpenMobile: () => void
  completedCount: number
  totalCount: number
  username: string
  isLoggingOut: boolean
  onLogout: () => void
}

export function Header({
  activeSection,
  mobileOpen,
  onOpenMobile,
  completedCount,
  totalCount,
  username,
  isLoggingOut,
  onLogout,
}: HeaderProps) {
  const currentItem =
    NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0]

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#090A0F]/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          aria-controls="mobile-navigation-drawer"
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-[#11131C] text-zinc-300 hover:border-white/[0.14] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-medium text-zinc-500">LEVEL UP</span>
          <span aria-hidden="true" className="text-zinc-600">
            /
          </span>
          <span className="font-medium text-zinc-200">{currentItem.label}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-2 rounded-full border border-white/[0.07] bg-[#11131C] px-3 py-1.5 text-xs text-zinc-300">
          <span
            className="h-1.5 w-1.5 rounded-full bg-indigo-400"
            aria-hidden="true"
          />
          <span className="tabular-nums">
            {completedCount}/{totalCount} habits done
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-[#11131C] px-3 py-1.5 text-xs text-zinc-300">
          <User className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
          <span className="max-w-[140px] truncate font-medium text-zinc-200">
            {username}
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          aria-label="Sign out"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/[0.07] bg-[#11131C] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/[0.16] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {isLoggingOut ? 'Signing out...' : 'Sign out'}
          </span>
        </button>
      </div>
    </header>
  )
}
