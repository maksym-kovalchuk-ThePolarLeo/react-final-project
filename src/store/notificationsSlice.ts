import type { StateCreator } from 'zustand'
import type { AppStore } from './useAppStore'

export const TOAST_TYPE = ['success', 'error', 'info'] as const

export type ToastType = (typeof TOAST_TYPE)[number]

export interface ToastItem {
  id: string
  type: ToastType
  title: string
  message?: string
}

export interface NotificationsSlice {
  toasts: ToastItem[]
  addToast: (toast: Omit<ToastItem, 'id'>) => string
  dismissToast: (id: string) => void
  clearToasts: () => void
}

export const createNotificationsSlice: StateCreator<AppStore, [], [], NotificationsSlice> = (
  set,
) => ({
  toasts: [],
  addToast: (toast) => {
    const id = crypto.randomUUID()
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }))
    return id
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  clearToasts: () => set({ toasts: [] }),
})
