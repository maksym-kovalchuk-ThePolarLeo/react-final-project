import { useEffect } from 'react'
import { Moon, Network, Pin, Sun } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router'
import { cn } from '../../lib/cn'
import { usePendingAuditCount } from '../../queries/useAuditQueries'
import { CATEGORY_FILTERS_STORAGE_KEY, THEME_STORAGE_KEY } from '../../store/uiSlice'
import { useAppStore } from '../../store/useAppStore'
import { NetworkSimControls } from './NetworkSimControls'
import { ToastContainer } from './ToastContainer'

const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
  )

export function AppLayout() {
  const theme = useAppStore((state) => state.theme)
  const toggleTheme = useAppStore((state) => state.toggleTheme)
  const selectedCategories = useAppStore((state) => state.selectedCategories)
  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)

  const { data: pendingAuditCount = 0 } = usePendingAuditCount()
  const pinnedCount = pinnedNodeIds.length + pinnedFactIds.length

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      /* empty */
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(CATEGORY_FILTERS_STORAGE_KEY, JSON.stringify(selectedCategories))
    } catch {
      /* empty */
    }
  }, [selectedCategories])

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100"
            >
              <Network
                className="h-5 w-5 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <span>GraphRAG Studio</span>
            </Link>

            <nav aria-label="Main navigation" className="flex items-center gap-1">
              <NavLink to="/" end className={navLinkClassName}>
                Explorer
              </NavLink>
              <NavLink to="/facts" className={navLinkClassName}>
                Facts
              </NavLink>
              <NavLink to="/audit" className={navLinkClassName}>
                <span>Audit</span>
                {pendingAuditCount > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 py-0.5 text-xs font-semibold leading-none text-white dark:bg-amber-600">
                    {pendingAuditCount}
                  </span>
                )}
              </NavLink>
              <NavLink to="/query" className={navLinkClassName}>
                Query
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <div
              title="Pinned context items"
              aria-label={`Pinned context items: ${pinnedCount}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Pin
                className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <span>{pinnedCount}</span>
            </div>

            <NetworkSimControls />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <ToastContainer />
    </div>
  )
}
