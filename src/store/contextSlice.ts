import type { StateCreator } from 'zustand'
import type { AppStore } from './useAppStore'

export interface ContextSlice {
  pinnedNodeIds: string[]
  pinnedFactIds: string[]
  togglePinNode: (nodeId: string) => void
  togglePinFact: (factId: string) => void
  clearPinnedContext: () => void
}

export const createContextSlice: StateCreator<AppStore, [], [], ContextSlice> = (set) => ({
  pinnedNodeIds: [],
  pinnedFactIds: [],
  togglePinNode: (nodeId) =>
    set((state) => ({
      pinnedNodeIds: state.pinnedNodeIds.includes(nodeId)
        ? state.pinnedNodeIds.filter((id) => id !== nodeId)
        : [...state.pinnedNodeIds, nodeId],
    })),
  togglePinFact: (factId) =>
    set((state) => ({
      pinnedFactIds: state.pinnedFactIds.includes(factId)
        ? state.pinnedFactIds.filter((id) => id !== factId)
        : [...state.pinnedFactIds, factId],
    })),
  clearPinnedContext: () => set({ pinnedNodeIds: [], pinnedFactIds: [] }),
})
