import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { worker } from './mocks/browser'

const SW_RELOAD_KEY = 'msw-sw-reloaded'

async function bootstrap() {
  await worker.start({
    serviceWorker: { url: '/mockServiceWorker.js' },
    onUnhandledRequest: 'bypass',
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
