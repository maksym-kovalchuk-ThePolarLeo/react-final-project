import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { CreateFactPanel } from '../components/facts/CreateFactPanel'
import { FactInspectorPanel } from '../components/facts/FactInspectorPanel'
import { FactList } from '../components/facts/FactList'
import { FactsToolbar } from '../components/facts/FactsToolbar'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToggle } from '../hooks/useToggle'
import { useFactsQuery, useNodesQuery } from '../queries/useGraphQueries'

export function FactsRegistryPage() {
  useDocumentTitle('Facts Registry')

  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebouncedValue(searchQuery, 200)
  const [selectedSource, setSelectedSource] = useState('')
  const [selectedNodeId, setSelectedNodeId] = useState('')
  const [selectedFactId, setSelectedFactId] = useState<string | null>(null)
  const newFactToggle = useToggle(false)

  const serverFilters =
    selectedSource || selectedNodeId
      ? {
          sourceTitle: selectedSource || undefined,
          nodeId: selectedNodeId || undefined,
        }
      : undefined

  const allFactsQuery = useFactsQuery()
  const factsQuery = useFactsQuery(serverFilters)
  const nodesQuery = useNodesQuery()

  if (allFactsQuery.isPending || nodesQuery.isPending) {
    return <PageSkeleton />
  }

  if (allFactsQuery.isError || factsQuery.isError || nodesQuery.isError) {
    const error = factsQuery.error ?? allFactsQuery.error ?? nodesQuery.error
    const message = error instanceof Error ? error.message : 'Failed to load evidence facts.'

    return (
      <ErrorState
        title="Unable to load facts registry"
        message={message}
        onRetry={() => {
          void allFactsQuery.refetch()
          void factsQuery.refetch()
          void nodesQuery.refetch()
        }}
      />
    )
  }

  const allFacts = allFactsQuery.data
  const nodes = nodesQuery.data
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const sources = [...new Set(allFacts.map((fact) => fact.sourceTitle))].sort((a, b) =>
    a.localeCompare(b),
  )

  const normalizedSearch = debouncedSearch.trim().toLowerCase()
  const serverFilteredFacts = factsQuery.data ?? []
  const visibleFacts = normalizedSearch
    ? serverFilteredFacts.filter(
        (fact) =>
          fact.statement.toLowerCase().includes(normalizedSearch) ||
          fact.rawExcerpt.toLowerCase().includes(normalizedSearch),
      )
    : serverFilteredFacts

  const selectedFact = selectedFactId
    ? (allFacts.find((fact) => fact.id === selectedFactId) ?? null)
    : null

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedSource('')
    setSelectedNodeId('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Facts Registry
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Browse, filter, and curate verified evidence facts linked to knowledge graph entities.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={newFactToggle.value}
          onClick={newFactToggle.toggle}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Fact</span>
        </button>
      </div>

      {newFactToggle.value && (
        <CreateFactPanel
          availableNodes={nodes}
          onCreated={(factId) => {
            newFactToggle.setFalse()
            setSelectedFactId(factId)
          }}
          onCancel={newFactToggle.setFalse}
        />
      )}

      <FactsToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedSource={selectedSource}
        onSourceChange={setSelectedSource}
        selectedNodeId={selectedNodeId}
        onNodeChange={setSelectedNodeId}
        sources={sources}
        nodes={nodes}
        onReset={handleResetFilters}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-4">
          {factsQuery.isPending ? (
            <PageSkeleton />
          ) : visibleFacts.length === 0 ? (
            <EmptyState
              title="No matching facts"
              description="No evidence facts match your current search or filters."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset filters
                </button>
              }
            />
          ) : (
            <>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Showing{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {visibleFacts.length}
                </strong>{' '}
                of {allFacts.length} facts
              </p>

              <FactList
                facts={visibleFacts}
                nodesById={nodesById}
                selectedFactId={selectedFact?.id ?? null}
                onSelectFact={setSelectedFactId}
              />
            </>
          )}
        </div>

        <div className="min-w-0">
          <FactInspectorPanel
            key={selectedFact?.id ?? 'empty'}
            selectedFact={selectedFact}
            allFacts={allFacts}
            availableNodes={nodes}
            nodesById={nodesById}
            onSelectFact={setSelectedFactId}
            onClose={() => setSelectedFactId(null)}
            onDeleted={() => setSelectedFactId(null)}
          />
        </div>
      </div>
    </div>
  )
}
