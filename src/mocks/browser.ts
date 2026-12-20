import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

let startPromise: Promise<unknown> | null = null

export function startMockWorker(quiet = false): Promise<unknown> {
  if (!startPromise) {
    startPromise = worker
      .start({
        serviceWorker: { url: '/mockServiceWorker.js' },
        onUnhandledRequest: 'bypass',
        quiet,
      })
      .finally(() => {
        startPromise = null
      })
  }
  return startPromise
}
