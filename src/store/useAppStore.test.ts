import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './useAppStore'

describe('useAppStore', () => {
  beforeEach(() => {
    useAppStore.setState(useAppStore.getInitialState(), true)
  })

  it('togglePinNode pins and then unpins a node id', () => {
    useAppStore.getState().togglePinNode('node-llm')
    expect(useAppStore.getState().pinnedNodeIds).toEqual(['node-llm'])

    useAppStore.getState().togglePinNode('node-bm25')
    expect(useAppStore.getState().pinnedNodeIds).toEqual(['node-llm', 'node-bm25'])

    useAppStore.getState().togglePinNode('node-llm')
    expect(useAppStore.getState().pinnedNodeIds).toEqual(['node-bm25'])
  })

  it('togglePinFact pins and then unpins a fact id', () => {
    useAppStore.getState().togglePinFact('fact-01')
    expect(useAppStore.getState().pinnedFactIds).toEqual(['fact-01'])

    useAppStore.getState().togglePinFact('fact-02')
    expect(useAppStore.getState().pinnedFactIds).toEqual(['fact-01', 'fact-02'])

    useAppStore.getState().togglePinFact('fact-01')
    expect(useAppStore.getState().pinnedFactIds).toEqual(['fact-02'])
  })

  it('clearPinnedContext clears both pinned nodes and pinned facts', () => {
    useAppStore.getState().togglePinNode('node-llm')
    useAppStore.getState().togglePinFact('fact-01')

    useAppStore.getState().clearPinnedContext()

    expect(useAppStore.getState().pinnedNodeIds).toEqual([])
    expect(useAppStore.getState().pinnedFactIds).toEqual([])
  })

  it('toggleTheme switches between light and dark themes', () => {
    expect(useAppStore.getState().theme).toBe('light')

    useAppStore.getState().toggleTheme()
    expect(useAppStore.getState().theme).toBe('dark')

    useAppStore.getState().toggleTheme()
    expect(useAppStore.getState().theme).toBe('light')
  })

  it('setGraphLayout updates the active graph layout', () => {
    expect(useAppStore.getState().graphLayout).toBe('cose')

    useAppStore.getState().setGraphLayout('breadthfirst')
    expect(useAppStore.getState().graphLayout).toBe('breadthfirst')

    useAppStore.getState().setGraphLayout('circle')
    expect(useAppStore.getState().graphLayout).toBe('circle')
  })

  it('toggleCategoryFilter toggles categories and resetCategoryFilters clears them', () => {
    useAppStore.getState().toggleCategoryFilter('model')
    useAppStore.getState().toggleCategoryFilter('retrieval')
    expect(useAppStore.getState().selectedCategories).toEqual(['model', 'retrieval'])

    useAppStore.getState().toggleCategoryFilter('model')
    expect(useAppStore.getState().selectedCategories).toEqual(['retrieval'])

    useAppStore.getState().resetCategoryFilters()
    expect(useAppStore.getState().selectedCategories).toEqual([])
  })

  it('addToast, dismissToast, and clearToasts manage notifications', () => {
    const firstId = useAppStore.getState().addToast({
      type: 'success',
      title: 'Node created',
      message: 'Added to graph',
    })
    const secondId = useAppStore.getState().addToast({
      type: 'error',
      title: 'Request failed',
    })
    const thirdId = useAppStore.getState().addToast({
      type: 'info',
      title: 'Audit updated',
    })

    expect(firstId).toBeTruthy()
    expect(useAppStore.getState().toasts).toEqual([
      { id: firstId, type: 'success', title: 'Node created', message: 'Added to graph' },
      { id: secondId, type: 'error', title: 'Request failed' },
      { id: thirdId, type: 'info', title: 'Audit updated' },
    ])

    useAppStore.getState().dismissToast(secondId)
    expect(useAppStore.getState().toasts.map((toast) => toast.id)).toEqual([firstId, thirdId])

    useAppStore.getState().clearToasts()
    expect(useAppStore.getState().toasts).toEqual([])
  })
})
