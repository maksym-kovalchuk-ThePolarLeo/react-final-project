import type { StateCreator } from 'zustand'
import type { AppStore } from './useAppStore'
import { NODE_CATEGORIES, type NodeCategory } from '../domain/types'
import { setMockNetworkConfig, type SimulatedErrorMode } from '../mocks/networkConfig'

export const GRAPH_LAYOUTS = ['cose', 'breadthfirst', 'circle', 'grid', 'concentric'] as const
export type GraphLayout = (typeof GRAPH_LAYOUTS)[number]
export type ThemeMode = 'light' | 'dark'
export const THEME_STORAGE_KEY = 'kg-theme'
export const CATEGORY_FILTERS_STORAGE_KEY = 'kg-category-filters'

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    return saved === 'dark' || saved === 'light' ? saved : 'light'
  } catch {
    return 'light'
  }
}

function readInitialCategories(): NodeCategory[] {
  try {
    const raw = localStorage.getItem(CATEGORY_FILTERS_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is NodeCategory =>
      (NODE_CATEGORIES as readonly string[]).includes(String(item)),
    )
  } catch {
    return []
  }
}

export interface UiSlice {
  theme: ThemeMode
  graphLayout: GraphLayout
  showEdgeLabels: boolean
  selectedCategories: NodeCategory[]
  mockDelayMs: number
  mockErrorMode: SimulatedErrorMode
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setGraphLayout: (layout: GraphLayout) => void
  toggleEdgeLabels: () => void
  toggleCategoryFilter: (category: NodeCategory) => void
  setSelectedCategories: (categories: NodeCategory[]) => void
  resetCategoryFilters: () => void
  setMockDelayMs: (delayMs: number) => void
  setMockErrorMode: (mode: SimulatedErrorMode) => void
}

export const createUiSlice: StateCreator<AppStore, [], [], UiSlice> = (set) => ({
  theme: readInitialTheme(),
  graphLayout: 'cose',
  showEdgeLabels: true,
  selectedCategories: readInitialCategories(),
  mockDelayMs: 250,
  mockErrorMode: 'none',
  setTheme: (theme) => set({ theme }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
  setGraphLayout: (graphLayout) => set({ graphLayout }),
  toggleEdgeLabels: () => set((state) => ({ showEdgeLabels: !state.showEdgeLabels })),
  toggleCategoryFilter: (category) =>
    set((state) => {
      const selectedCategories = state.selectedCategories.includes(category)
        ? state.selectedCategories.filter((c) => c !== category)
        : [...state.selectedCategories, category]
      return { ...state, selectedCategories }
    }),
  setSelectedCategories: (categories: NodeCategory[]) =>
    set((state) => ({ ...state, selectedCategories: categories })),
  resetCategoryFilters: () => set({ selectedCategories: [] }),
  setMockDelayMs: (mockDelayMs) => {
    setMockNetworkConfig({ delayMs: mockDelayMs })
    set({ mockDelayMs })
  },
  setMockErrorMode: (mockErrorMode) => {
    setMockNetworkConfig({ errorMode: mockErrorMode })
    set({ mockErrorMode })
  },
})
