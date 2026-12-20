import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

export const worker = setupWorker(...handlers)

export function startMockWorker(): Promise<unknown> {
  return worker.start({
    serviceWorker: { url: '/mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
  })
}

let reactivatePromise: Promise<void> | null = null

export function reactivateMockWorker(): Promise<void> {
  if (reactivatePromise) {
    return reactivatePromise
  }

  reactivatePromise = (async () => {
    if (!('serviceWorker' in navigator)) return

    const controller = navigator.serviceWorker.controller
    if (!controller) return

    await new Promise<void>((resolve) => {
      const cleanup = () => {
        window.clearTimeout(timeoutId)
        navigator.serviceWorker.removeEventListener('message', onMessage)
      }

      const timeoutId = window.setTimeout(() => {
        cleanup()
        resolve()
      }, 1000)

      const onMessage = (event: MessageEvent) => {
        const data: unknown = event.data
        if (
          typeof data === 'object' &&
          data !== null &&
          'type' in data &&
          (data as { type?: unknown }).type === 'MOCKING_ENABLED'
        ) {
          cleanup()
          resolve()
        }
      }

      navigator.serviceWorker.addEventListener('message', onMessage)
      controller.postMessage('MOCK_ACTIVATE')
    })
  })().finally(() => {
    reactivatePromise = null
  })

  return reactivatePromise
}
