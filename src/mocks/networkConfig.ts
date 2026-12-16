export type SimulatedErrorMode = 'none' | '404' | '500'

export interface MockNetworkConfig {
  delayMs: number
  errorMode: SimulatedErrorMode
}

const DEFAULT_CONFIG: MockNetworkConfig = {
  delayMs: 250,
  errorMode: 'none',
}

let config: MockNetworkConfig = { ...DEFAULT_CONFIG }

export function getMockNetworkConfig(): MockNetworkConfig {
  return { ...config }
}

export function setMockNetworkConfig(next: Partial<MockNetworkConfig>): void {
  config = { ...config, ...next }
}

export function resetMockNetworkConfig(overrides?: Partial<MockNetworkConfig>): void {
  config = { ...DEFAULT_CONFIG, ...overrides }
}
