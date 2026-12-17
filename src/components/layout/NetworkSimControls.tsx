import { useEffect, useRef } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { useToggle } from '../../hooks/useToggle'
import { cn } from '../../lib/cn'
import type { SimulatedErrorMode } from '../../mocks/networkConfig'
import { useAppStore } from '../../store/useAppStore'

const DELAY_OPTIONS = [0, 250, 1500] as const
const ERROR_MODE_OPTIONS: readonly SimulatedErrorMode[] = ['none', '404', '500'] as const

export function NetworkSimControls() {
  const { value: isOpen, toggle, setFalse: close } = useToggle(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const mockDelayMs = useAppStore((state) => state.mockDelayMs)
  const mockErrorMode = useAppStore((state) => state.mockErrorMode)
  const setMockDelayMs = useAppStore((state) => state.setMockDelayMs)
  const setMockErrorMode = useAppStore((state) => state.setMockErrorMode)

  const hasErrorSimulation = mockErrorMode !== 'none'

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close()
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        close()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handlePointerDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handlePointerDown)
    }
  }, [isOpen, close])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label="Network simulation controls"
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
          hasErrorSimulation
            ? 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-900/60'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
        )}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Net Sim</span>
        {hasErrorSimulation && (
          <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
            {mockErrorMode}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Mock network settings"
          className="absolute right-0 z-40 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-200">
              Network Simulation
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close network simulation panel"
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Delay (ms)
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {DELAY_OPTIONS.map((delay) => {
                  const active = mockDelayMs === delay
                  return (
                    <button
                      key={delay}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMockDelayMs(delay)}
                      className={cn(
                        'rounded-md border px-2 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
                      )}
                    >
                      {delay}ms
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Error mode
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {ERROR_MODE_OPTIONS.map((mode) => {
                  const active = mockErrorMode === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMockErrorMode(mode)}
                      className={cn(
                        'rounded-md border px-2 py-1 text-xs font-medium transition-colors',
                        active && mode !== 'none'
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : active
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
                      )}
                    >
                      {mode === 'none' ? 'None' : mode}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
