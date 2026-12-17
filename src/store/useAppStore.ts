import { create } from 'zustand'
import { createContextSlice, type ContextSlice } from './contextSlice'
import { createNotificationsSlice, type NotificationsSlice } from './notificationsSlice'
import { createUiSlice, type UiSlice } from './uiSlice'

export type AppStore = ContextSlice & UiSlice & NotificationsSlice

export const useAppStore = create<AppStore>()((...args) => ({
  ...createContextSlice(...args),
  ...createUiSlice(...args),
  ...createNotificationsSlice(...args),
}))
