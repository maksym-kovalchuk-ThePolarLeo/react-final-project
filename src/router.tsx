import { createBrowserRouter, type RouteObject } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { PageSkeleton } from './components/ui/StateViews'
import { AuditQueuePage } from './pages/AuditQueuePage'
import { FactsRegistryPage } from './pages/FactsRegistryPage'
import { NodeDetailsPage } from './pages/NodeDetailsPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { SubgraphQueryPage } from './pages/SubgraphQueryPage'
import { TopologyExplorerPage } from './pages/TopologyExplorerPage'

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: AppLayout,
    HydrateFallback: PageSkeleton,
    children: [
      { index: true, Component: TopologyExplorerPage },
      { path: 'nodes/:nodeId', Component: NodeDetailsPage },
      { path: 'facts', Component: FactsRegistryPage },
      { path: 'audit', Component: AuditQueuePage },
      { path: 'query', Component: SubgraphQueryPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
]

export const router = createBrowserRouter(routes)
