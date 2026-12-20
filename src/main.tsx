import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { startMockWorker } from './mocks/browser'
import { registerMockWorkerRecovery } from './api/httpClient'

const SW_RELOAD_KEY = 'msw-sw-reloaded'

async function bootstrap() {
  await startMockWorker(false)

  registerMockWorkerRecovery(() => startMockWorker(true))

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void startMockWorker(true)
    }
  })

  if ('serviceWorker' in navigator && !navigator.serviceWorker.controller) {
    if (!sessionStorage.getItem(SW_RELOAD_KEY)) {
      sessionStorage.setItem(SW_RELOAD_KEY, '1')
      window.location.reload()
      return
    }
  } else {
    sessionStorage.removeItem(SW_RELOAD_KEY)
  }

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
