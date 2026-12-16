import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { resetDb } from '../mocks/db'
import { resetMockNetworkConfig } from '../mocks/networkConfig'
import { server } from '../mocks/server'

beforeAll(() => {
  resetMockNetworkConfig({ delayMs: 0, errorMode: 'none' })
  server.listen({ onUnhandledRequest: 'error' })
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetDb()
  resetMockNetworkConfig({ delayMs: 0, errorMode: 'none' })
})

afterAll(() => {
  server.close()
})
