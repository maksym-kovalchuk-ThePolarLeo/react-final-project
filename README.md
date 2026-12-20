# Semantic Knowledge Graph — HITL Curation Studio

Вебзастосунок на **React 19 + TypeScript** для візуалізації та ручної курації (**Human-in-the-Loop**) семантичного графа знань у предметній області **ШІ та RAG-систем** (_LLM, Embeddings, Chunking, Hybrid Search, GraphRAG, Reranking, Hallucinations_).

Застосунок об'єднує чотири пов'язані сутності:

- **Nodes (`GraphNode`)** — вузли топології у 5 категоріях (`model`, `retrieval`, `pipeline`, `storage`, `evaluation`);
- **Edges (`GraphEdge`)** — типізовані семантичні зв'язки (`USES`, `MITIGATES`, `DEPENDS_ON`, `PRODUCES`, `EXTENDS`, `EVALUATES`, `PART_OF`) із вагою `0..1`;
- **Facts (`EvidenceFact`)** — атомарні факти, прикріплені до вузлів і підкріплені сирими фрагментами першоджерел (`rawExcerpt`);
- **AuditGaps (`AuditGap`)** — черга пропозицій нових зв'язків/прогалин для ручного підтвердження (`Approve`, що автоматично додає `Edge` у граф) або відхилення (`Dismiss`).

---

## Публікація (Live Demo)

- **Production (Vercel):** https://react-final-project-alpha-wine.vercel.app/
- SPA-маршрутизація та заборона кешування `mockServiceWorker.js` налаштовані у [`vercel.json`](./vercel.json) (`rewrites` усіх шляхів на `/index.html`, `Cache-Control: no-cache, no-store, must-revalidate` для воркера MSW).

---

## Технологічний стек

| Категорія            | Інструменти                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| Збірка та рантайм    | Vite 8, React 19, TypeScript 6 (`strict: true`, `verbatimModuleSyntax`, `erasableSyntaxOnly`, без `any`)  |
| Стилізація           | Tailwind CSS v4 (`@custom-variant dark`, `color-scheme`), `clsx`, `tailwind-merge` (`cn`), `lucide-react` |
| Маршрутизація        | React Router v7 Data Mode (`createBrowserRouter`, `RouterProvider`, `RouteObject[]`)                      |
| Серверний стан       | TanStack Query v5 (фабрика `queryKey`, `AbortSignal`, `useMutation` + `invalidateQueries`, `select`)      |
| Клієнтський стан     | Zustand v5 (`contextSlice`, `uiSlice`, `notificationsSlice` — без копіювання серверних даних)             |
| Граф знань           | Cytoscape.js (5 розкладок, `closedNeighborhood`, підсвічування підграфа, `ResizeObserver`)                |
| Форми та валідація   | React Hook Form + Zod + `@hookform/resolvers` (`aria-invalid`, `aria-describedby`, `role="alert"`)        |
| Мок-бекенд           | MSW v2 (`setupWorker` у браузері та на Vercel + `setupServer` у Vitest, авто-реактивація `MOCK_ACTIVATE`) |
| Тестування та якість | Vitest 5, React Testing Library, `@testing-library/user-event`, ESLint 10, Prettier 3                     |

---

## Локальний запуск і перевірки якості

Вимоги: **Node.js ≥ 20** та **npm ≥ 10**.

```bash
# 1. Встановлення залежностей
npm install

# 2. Запуск локального dev-сервера (Vite HMR)
npm run dev
```

### Скрипти перевірки якості

```bash
npm run lint          # Перевірка коду ESLint (заборона any, Rules of Hooks, react-refresh)
npm run format        # Автоформатування коду Prettier
npm run format:check  # Перевірка форматування без зміни файлів
npx tsc -b            # Сувора перевірка типів TypeScript (tsconfig.app.json + tsconfig.node.json, noEmit)
npm run build         # Перевірка типів + продакшен-збірка у dist/
npm test              # Одноразовий запуск усіх тестів Vitest (5 файлів, 18 тестів)
```

---

## Маршрути та функціональність

| Маршрут          | Сторінка                     | Основні можливості                                                                                                                                                                                                                                                                                  |
| ---------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`              | **Topology Explorer**        | Інтерактивний граф Cytoscape.js (5 розкладок, підсвічування сусідів `closedNeighborhood`, hover/click, zoom/fit), пошук (`useDebouncedValue`), фільтрація за категоріями (`localStorage`), створення нового вузла (`NodeForm`), клавіатурний список вузлів (`NodeDirectory`), швидкий `<Inspector>` |
| `/nodes/:nodeId` | **Node Details**             | Метадані вузла, категорія, псевдоніми, вхідні/вихідні зв'язки з навігацією й видаленням, прикріплені факти, редагування та видалення вузла, додавання факту (`FactForm`)                                                                                                                            |
| `/facts`         | **Evidence Facts Registry**  | Реєстр фактів із серверною фільтрацією за джерелом/вузлом і текстовим пошуком, перегляд сирого фрагмента першоджерела (`rawExcerpt`) та оцінки токенів у `<Inspector>`, повний CRUD фактів                                                                                                          |
| `/audit`         | **HITL Topology Audit**      | Черга пропозицій зв'язків/прогалин із фільтром за статусом, підтримуючими фактами та діями `Approve` (створює новий `Edge` у графі) / `Dismiss`; спільний кеш із бейджем у шапці через `select`                                                                                                     |
| `/query`         | **Subgraph Query Inspector** | Детермінований пошук стартових вузлів за ключовими словами + 1–2 hop BFS-розширення, збереження останнього запиту (`useLocalStorageState`), підсвічування підграфа в Cytoscape.js, список відібраних фактів (із копіюванням тексту) та дашборд **Context Reduction (%)**                            |
| `*`              | **Not Found (404)**          | Сторінка неіснуючого маршруту з поверненням на головну                                                                                                                                                                                                                                              |

### Використання `useEffect`

- **Синхронізація теми та фільтрів із `localStorage`:** в `AppLayout` (клас `.dark` на `<html>` + запис `kg-theme` і `kg-category-filters`), а також у хуку `useLocalStorageState` (`kg-last-subgraph-query` на `/query`).
- **Динамічний `document.title`:** хук `useDocumentTitle` на всіх 6 маршрутах (на `/nodes/:nodeId` — із реальною назвою завантаженого вузла).
- **Життєвий цикл Cytoscape.js:** 4 розділених `useEffect` у `CytoscapeGraph` (ініціалізація + `ResizeObserver` + `cy.destroy()` для React 19 `StrictMode`; оновлення стилів теми; оновлення елементів і розкладки з `activeLayout.stop()`; підсвічування виділення/сусідів/підграфа).
- **Таймери та підписки з очищенням:** `useDebouncedValue` (`clearTimeout`), автозакриття тостів у `ToastContainer`, `Escape` / outside-click у `NetworkSimControls`, синхронізація `reset()` у формах.

---

## Архітектура, дерево компонентів і потік даних

### 1. Дерево компонентів із пропсами та станом (фінальна архітектура)

На діаграмі поруч із кожним компонентом показано **локальний стан (`state`)**, **підписки на серверний стан (`query` / `mutation`)**, **селектори клієнтського стору (`store`)** та **контекст (`ctx`)**, а на ребрах — **передані пропси**.

- Фіолетовий — точка входу; синій — провайдери; зелений — сторінки маршрутів; м'ятний із товстою рамкою — мемоїзовані компоненти (`React.memo`); жовтий — функціональні/допоміжні компоненти.

```mermaid
flowchart TD
  classDef entry fill:#f3e8ff,stroke:#7e22ce,color:#1e1b4b
  classDef provider fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
  classDef page fill:#dcfce7,stroke:#16a34a,color:#14532d
  classDef comp fill:#fef9c3,stroke:#ca8a04,color:#422006
  classDef memo fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b

  Main["main.tsx<br/>bootstrap: startMockWorker + visibilitychange"]:::entry
  App["App<br/>QueryClientProvider (queryClient)"]:::provider
  Router["RouterProvider<br/>routes: RouteObject[]"]:::provider
  Layout["AppLayout<br/>store: theme, selectedCategories, pinnedIds<br/>query: usePendingAuditCount (select)<br/>effect: localStorage + html.dark"]:::provider

  NetSim["NetworkSimControls<br/>state: isOpen (useToggle)<br/>store: mockDelayMs, mockErrorMode"]:::comp
  Toasts["ToastContainer<br/>store: toasts, dismissToast"]:::comp
  ToastCard["ToastItemCard<br/>effect: auto-dismiss 4s"]:::comp

  Main --> App -->|"router"| Router --> Layout
  Layout --> NetSim
  Layout --> Toasts -->|"toast, onDismiss"| ToastCard

  %% Route 1: /
  Explorer["TopologyExplorerPage (/)<br/>state: searchQuery, debouncedSearch,<br/>selectedNodeId, isCreatingNode<br/>query: useNodes, useEdges<br/>store: theme, layout, showEdgeLabels, categories<br/>memo: nodesById, filteredNodes, visibleEdgesCount"]:::page

  CreateNode["CreateNodePanel<br/>state: serverError<br/>mut: useCreateNode<br/>store: addToast"]:::comp
  TopoToolbar["TopologyToolbar (memo)<br/>store: graphLayout, showEdgeLabels,<br/>selectedCategories"]:::memo
  GraphSec["TopologyGraphSection (memo)<br/>state: hoveredNodeId"]:::memo
  CyGraph1["CytoscapeGraph (memo)<br/>refs: containerRef, cyRef<br/>effects: init/destroy, style, layout, highlight"]:::memo
  NodeDir["NodeDirectory (memo)<br/>store: pinnedNodeIds<br/>memo: connectionCounts"]:::memo
  NodeInsp["NodeInspectorPanel (memo)<br/>store: pinnedNodeIds, togglePinNode, addToast<br/>memo: connectedEdges, pinnedNodes"]:::memo

  Layout -->|"Outlet: /"| Explorer
  Explorer -->|"onCreated, onCancel"| CreateNode
  Explorer -->|"searchQuery, onSearchChange,<br/>onResetFilters"| TopoToolbar
  Explorer -->|"filteredNodes, edges, nodesById,<br/>layout, theme, selectedNodeId, onSelectNode"| GraphSec
  GraphSec -->|"nodes, edges, layout, theme,<br/>selectedNodeId, onSelectNode, onHoverNode"| CyGraph1
  Explorer -->|"nodes, edges,<br/>selectedNodeId, onSelectNode"| NodeDir
  Explorer -->|"selectedNode, nodesById, edges,<br/>onSelectNode, onClose"| NodeInsp

  %% Route 2: /nodes/:nodeId
  NodePage["NodeDetailsPage (/nodes/:nodeId)<br/>params: nodeId (key=nodeId)<br/>query: useNodeDetails, useNodes"]:::page
  NodeHeader["NodeHeaderCard<br/>state: editToggle, deleteConfirmToggle, editError<br/>mut: useUpdateNode, useDeleteNode<br/>store: pinnedNodeIds, addToast"]:::comp
  NodeRels["NodeRelationsSection<br/>state: deletingEdgeId<br/>mut: useDeleteEdge<br/>store: addToast"]:::comp
  RelCard["RelationListCard (x2: in/out)"]:::comp
  NodeFacts["NodeFactsSection<br/>state: addFactToggle, factError<br/>mut: useCreateFact<br/>store: pinnedFactIds"]:::comp

  Layout -->|"Outlet: /nodes/:nodeId"| NodePage
  NodePage -->|"node"| NodeHeader
  NodePage -->|"incomingEdges, outgoingEdges, nodesById"| NodeRels
  NodeRels -->|"direction, edges, nodesById,<br/>deletingEdgeId, onDeleteEdge"| RelCard
  NodePage -->|"nodeId, facts, availableNodes"| NodeFacts

  %% Route 3: /facts
  FactsPage["FactsRegistryPage (/facts)<br/>state: searchQuery, debouncedSearch, selectedSource,<br/>selectedNodeId, selectedFactId, isCreatingFact<br/>query: useFacts (x2), useNodes<br/>memo: nodesById, sources, visibleFacts, selectedFact"]:::page
  CreateFact["CreateFactPanel<br/>state: serverError<br/>mut: useCreateFact<br/>store: addToast"]:::comp
  FactsToolbar["FactsToolbar (memo)"]:::memo
  FactList["FactList (memo)<br/>store: pinnedFactIds, togglePinFact, addToast<br/>memo: pinnedSet"]:::memo
  FactItem["FactListItem (memo)"]:::memo
  FactInsp["FactInspectorPanel (memo)<br/>state: editToggle, deleteConfirmToggle, editError<br/>mut: useUpdateFact, useDeleteFact<br/>store: pinnedFactIds"]:::memo

  Layout -->|"Outlet: /facts"| FactsPage
  FactsPage -->|"availableNodes, onCreated, onCancel"| CreateFact
  FactsPage -->|"searchQuery, selectedSource, selectedNodeId,<br/>sources, nodes, onReset, handlers"| FactsToolbar
  FactsPage -->|"facts, nodesById,<br/>selectedFactId, onSelectFact"| FactList
  FactList -->|"fact, nodesById, isSelected,<br/>isPinned, onSelect, onTogglePin"| FactItem
  FactsPage -->|"selectedFact, allFacts, availableNodes,<br/>nodesById, onSelectFact, onClose, onDeleted"| FactInsp

  %% Route 4: /audit
  AuditPage["AuditQueuePage (/audit)<br/>state: selectedStatus, resolvingId<br/>query: useAuditGaps, useNodes, useFacts<br/>mut: useResolveAudit<br/>store: addToast"]:::page
  AuditTabs["AuditFilterTabs"]:::comp
  AuditCard["AuditGapCard"]:::comp

  Layout -->|"Outlet: /audit"| AuditPage
  AuditPage -->|"selectedStatus, counts, onChange"| AuditTabs
  AuditPage -->|"gap, nodesById, factsById,<br/>isResolving, onResolve"| AuditCard

  %% Route 5: /query
  QueryPage["SubgraphQueryPage (/query)<br/>state: selectedNodeId<br/>query: useNodes, useEdges<br/>mut: useSubgraphQuery<br/>store: theme, graphLayout, showEdgeLabels"]:::page
  QueryBar["QueryControlBar<br/>state: savedQuery (useLocalStorageState)"]:::comp
  CyGraph2["CytoscapeGraph (memo)<br/>Subgraph Highlight Mode"]:::memo
  Metrics["ContextMetricsDashboard"]:::comp
  SelFacts["SelectedFactsPanel<br/>store: pinnedFactIds, togglePinFact, addToast"]:::comp

  Layout -->|"Outlet: /query"| QueryPage
  QueryPage -->|"isRunning, hasResult,<br/>onRunQuery, onClearResult"| QueryBar
  QueryPage -->|"nodes, edges, seedNodeIds,<br/>highlightedNodeIds, highlightedEdgeIds"| CyGraph2
  QueryPage -->|"metrics, seedCount"| Metrics
  QueryPage -->|"facts, subgraphFactsText, nodesById"| SelFacts

  %% Route 6: *
  NotFound["NotFoundPage (*)<br/>404 + Link to /"]:::page
  Layout -->|"Outlet: *"| NotFound

  %% Shared Compound & Form Leaves
  Inspector["Inspector (Compound Component)<br/>ctx: InspectorContext (titleId, onClose)<br/>Header / Body / Section (useToggle) / Actions"]:::comp
  NodeForm["NodeForm<br/>RHF + Zod (nodeFormSchema)<br/>FormField (aria-invalid, aria-describedby)"]:::comp
  FactForm["FactForm<br/>RHF + Zod (factFormSchema)<br/>FormField (aria-invalid, aria-describedby)"]:::comp

  NodeInsp -->|"onClose + children"| Inspector
  FactInsp -->|"onClose + children"| Inspector
  CreateNode -->|"onSubmit, isSubmitting, serverError"| NodeForm
  NodeHeader -->|"initialNode, onSubmit, serverError"| NodeForm
  NodeFacts -->|"availableNodes, defaultNodeIds, onSubmit"| FactForm
  CreateFact -->|"availableNodes, onSubmit, serverError"| FactForm
  FactInsp -->|"initialFact, availableNodes, onSubmit"| FactForm
```

---

### 2. Еволюція проблемних компонентів: «ДО» vs «ПІСЛЯ» (декомпозиція та оптимізація)

Схема нижче показує, які саме вузли викликали каскадні перерендери (**червоний** — джерело проблеми / God Component; **помаранчевий** — зайвий перерендер на hover або кожну клавішу) і як **декомпозиція + State Colocation + `React.memo` / `useMemo` / `useCallback`** ізолювали оновлення (**зелений**).

```mermaid
flowchart TD
  classDef problem fill:#fee2e2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d
  classDef hot fill:#ffedd5,stroke:#ea580c,stroke-width:2px,color:#7c2d12
  classDef clean fill:#dcfce7,stroke:#16a34a,stroke-width:2px,color:#14532d
  classDef memo fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b

  subgraph Before["ДО оптимізації (God Components і каскадні рендери)"]
    direction TB
    B_Exp["TopologyExplorerPage (607 LoC)<br/>state: hoveredNodeId, searchQuery, createNodeError<br/>new Map / new filter на кожен рендер<br/>Hover: 13.8 ms · Keystroke: 18.0 ms"]:::problem
    B_Tool["Toolbar (inline)<br/>1.9-2.4 ms на кожен hover/клавішу"]:::hot
    B_Cy["CytoscapeGraph<br/>перерендер на hover і пошук"]:::hot
    B_Dir["NodeDirectory (inline)<br/>5.6-7.5 ms · O(N*E) edges.filter"]:::hot
    B_Insp["Inspector (inline)<br/>перерендер на hover і пошук"]:::hot

    B_Exp -->|"new props + hoveredNodeId"| B_Tool
    B_Exp -->|"new filteredNodes"| B_Cy
    B_Exp -->|"new filteredNodes"| B_Dir
    B_Exp -->|"new nodesById + inline onClose"| B_Insp

    B_Facts["FactsRegistryPage<br/>state: searchQuery<br/>new Map(nodes) без useMemo<br/>Keystroke: 49.3 ms"]:::problem
    B_FList["FactList (~70 волокон)<br/>21.4 ms на кожну клавішу"]:::hot
    B_FInsp["FactInspectorPanel<br/>перерендер на кожну клавішу"]:::hot

    B_Facts -->|"new nodesById"| B_FList
    B_Facts -->|"new nodesById + inline onClose"| B_FInsp
  end

  subgraph After["ПІСЛЯ декомпозиції, State Colocation та мемоїзації"]
    direction TB
    A_Exp["TopologyExplorerPage (203 LoC)<br/>useMemo: nodesById, filteredNodes, visibleEdgesCount<br/>useCallback: handleResetFilters, handleCloseInspector<br/>Keystroke: 5.8 ms (3.1x швидше)"]:::clean
    A_Tool["TopologyToolbar (memo)<br/>store: uiSlice (без prop drilling)"]:::memo
    A_Create["CreateNodePanel<br/>state: serverError + useCreateNode"]:::clean
    A_GSec["TopologyGraphSection (memo)<br/>state: hoveredNodeId (ізольовано!)<br/>Hover: ~0.5 ms (27x швидше)"]:::memo
    A_Cy["CytoscapeGraph (memo)<br/>0 ms при hover і до debounce"]:::memo
    A_Dir["NodeDirectory (memo)<br/>useMemo: connectionCounts O(E)<br/>0 ms при hover і до debounce"]:::memo
    A_Insp["NodeInspectorPanel (memo)<br/>0 ms при hover і до debounce"]:::memo

    A_Exp -->|"searchQuery, stable handlers"| A_Tool
    A_Exp -->|"stable callbacks"| A_Create
    A_Exp -->|"memoized nodes, nodesById"| A_GSec
    A_GSec -->|"setHoveredNodeId"| A_Cy
    A_Exp -->|"memoized filteredNodes"| A_Dir
    A_Exp -->|"memoized selectedNode, nodesById"| A_Insp

    A_Facts["FactsRegistryPage<br/>useMemo: nodesById, sources, visibleFacts, selectedFact<br/>useCallback: handleResetFilters, handleClearSelectedFact<br/>Keystroke: 5.5 ms (9x) · Debounce: 2.2 ms (13x)"]:::clean
    A_FTool["FactsToolbar (memo)<br/>0 ms на debounce"]:::memo
    A_FList["FactList (memo)<br/>0 ms на клавішах до debounce"]:::memo
    A_FItem["FactListItem (memo)<br/>0 ms для незмінених рядків"]:::memo
    A_FInsp["FactInspectorPanel (memo)<br/>0 ms при пошуку"]:::memo

    A_Facts -->|"searchQuery, memoized sources"| A_FTool
    A_Facts -->|"memoized visibleFacts, nodesById"| A_FList
    A_FList -->|"isSelected, isPinned, stable handlers"| A_FItem
    A_Facts -->|"memoized selectedFact, nodesById"| A_FInsp
  end
```

---

### 3. Системний потік даних (Server State vs Client State vs MSW)

```mermaid
flowchart LR
  UI["React Pages & Components"]

  subgraph ServerState["Server State (TanStack Query)"]
    Queries["useQuery (queryKey factory + AbortSignal)"]
    Mutations["useMutation + invalidateQueries"]
    AuditSelect["Header Audit Badge (select)"]
  end

  subgraph ApiLayer["HTTP + Mock Backend"]
    Client["src/api/httpClient.ts (Typed fetch + SW auto-recovery)"]
    MSW["MSW v2 (setupWorker / setupServer + MOCK_ACTIVATE)"]
    MemoryDB["In-Memory AI/RAG Graph DB (15 nodes, 20 edges, 14 facts, 5 gaps)"]
  end

  subgraph ClientState["Client State (Zustand)"]
    ContextSlice["contextSlice (pinnedNodeIds, pinnedFactIds)"]
    UISlice["uiSlice (theme, graphLayout, filters, Net Sim)"]
    ToastSlice["notificationsSlice (toasts)"]
  end

  LS["localStorage (useEffect sync)"]

  UI --> Queries
  UI --> Mutations
  Queries --> AuditSelect
  Queries --> Client
  Mutations --> Client
  Client --> MSW
  MSW --> MemoryDB
  Mutations -.->|"invalidateQueries"| Queries

  UI <--> ContextSlice
  UI <--> UISlice
  UI <--> ToastSlice
  UISlice <--> LS
```

---

## Контракт Mock-API (`/api/*`)

Усі HTTP-запити винесено в типізований модуль [`src/api/graphApi.ts`](./src/api/graphApi.ts) та [`src/api/httpClient.ts`](./src/api/httpClient.ts) із відносними адресами `/api/...` і передачею `AbortSignal`. Серверний шар перехоплюється **MSW v2** (включно з продакшеном на Vercel) зі збереженням змін в оперативній пам'яті до оновлення сторінки та механізмом автоматичної реактивації сплячого Service Worker (`MOCK_ACTIVATE` при `visibilitychange` і fallback у `httpClient`).

| Метод    | Ендпоінт         | Запит (Query / Body)                    | Успішна відповідь                                                                  | Помилки            |
| -------- | ---------------- | --------------------------------------- | ---------------------------------------------------------------------------------- | ------------------ |
| `GET`    | `/api/nodes`     | —                                       | `200` `GraphNode[]`                                                                | `404`, `500` (sim) |
| `POST`   | `/api/nodes`     | `CreateNodeInput`                       | `201` `GraphNode`                                                                  | `500` (sim)        |
| `GET`    | `/api/nodes/:id` | —                                       | `200` `NodeDetailsResponse`                                                        | `404`, `500`       |
| `PATCH`  | `/api/nodes/:id` | `UpdateNodeInput`                       | `200` `GraphNode`                                                                  | `404`, `500`       |
| `DELETE` | `/api/nodes/:id` | —                                       | `200` `GraphNode` _(каскадно чистить ребра, `fact.nodeIds` та `auditGaps`)_        | `404`, `500`       |
| `GET`    | `/api/edges`     | —                                       | `200` `GraphEdge[]`                                                                | `404`, `500`       |
| `POST`   | `/api/edges`     | `CreateEdgeInput`                       | `201` `GraphEdge`                                                                  | `500`              |
| `DELETE` | `/api/edges/:id` | —                                       | `200` `GraphEdge`                                                                  | `404`, `500`       |
| `GET`    | `/api/facts`     | `?sourceTitle=...&nodeId=...`           | `200` `EvidenceFact[]`                                                             | `404`, `500`       |
| `POST`   | `/api/facts`     | `CreateFactInput`                       | `201` `EvidenceFact`                                                               | `500`              |
| `PATCH`  | `/api/facts/:id` | `UpdateFactInput`                       | `200` `EvidenceFact`                                                               | `404`, `500`       |
| `DELETE` | `/api/facts/:id` | —                                       | `200` `EvidenceFact` _(чистить `supportingFactIds`)_                               | `404`, `500`       |
| `GET`    | `/api/audit`     | —                                       | `200` `AuditGap[]`                                                                 | `404`, `500`       |
| `PATCH`  | `/api/audit/:id` | `{ status: 'approved' \| 'dismissed' }` | `200` `{ auditGap, createdEdge? }` _(при `approved` додає новий `Edge` у пам'яті)_ | `404`, `500`       |
| `POST`   | `/api/query`     | `{ keywords: string, hops: 1 \| 2 }`    | `200` `SubgraphQueryResponse`                                                      | `404`, `500`       |

### Приклади форматів запитів і відповідей

**`POST /api/query` — запит і відповідь:**

```json
// Request
{
  "keywords": "bm25",
  "hops": 1
}

// Response (200 OK)
{
  "seedNodeIds": ["node-bm25"],
  "activatedNodeIds": ["node-bm25", "node-hybrid-search"],
  "activatedEdgeIds": ["edge-08"],
  "facts": [ /* EvidenceFact[] */ ],
  "subgraphFactsText": "- Hybrid search fuses dense vector rankings with BM25 lexical scores...\n- ...",
  "metrics": {
    "subgraphNodes": 2,
    "totalNodes": 15,
    "nodesPercent": 13.3,
    "subgraphEdges": 1,
    "totalEdges": 20,
    "edgesPercent": 5,
    "selectedFacts": 3,
    "totalFacts": 14,
    "factsPercent": 21.4,
    "subgraphChars": 330,
    "subgraphTokens": 83,
    "rawBaselineChars": 5840,
    "rawBaselineTokens": 1460,
    "contextReductionPercent": 94.3
  }
}
```

**Формат помилок (`ApiErrorResponse`) і симуляція мережі (`Net Sim` у шапці):**

```json
// 404 Not Found / 500 Internal Server Error
{
  "code": "SIMULATED_SERVER_ERROR",
  "message": "Simulated 500 Internal Server Error"
}
```

- `404 Not Found` — сутність за `id` відсутня або ввімкнено `Net Sim → 404`;
- `500 Internal Server Error` — контрольована симуляція серверного збою (`Net Sim → 500` або `?mockError=500`) для перевірки `ErrorState` із кнопкою **Retry** та помилок у формах;
- `503 Service Unavailable` (`MOCK_WORKER_INACTIVE`) — запасна діагностика, якщо Service Worker недоступний у середовищі браузера;
- Затримка відповіді (`0ms` / `250ms` / `1500ms` або `?delay=...`) керується через `Net Sim` для перевірки `PageSkeleton` і скасування застарілих запитів через `AbortSignal`.

---

## Патерни проєктування та їх обґрунтування

1. **Compound Components (`<Inspector>` — [`src/components/inspector/Inspector.tsx`](./src/components/inspector/Inspector.tsx)):**
   - _Навіщо:_ права панель інспектора потрібна на двох різних сторінках із різним вмістом (`/` — метадані вузла й сусіди; `/facts` — сирий уривок першоджерела `rawExcerpt`, оцінка токенів і вбудована форма редагування `FactForm`).
   - _Як реалізовано:_ `<Inspector>` генерує `titleId = useId()` і передає `{ titleId, onClose }` через внутрішній `InspectorContext` дочірнім `<Inspector.Header>`, `<Inspector.Body>`, `<Inspector.Section collapsible>` і `<Inspector.Actions>`. Це дає автоматичний `aria-labelledby` без prop drilling і дозволяє довільно компонувати секції.
2. **State Colocation та композиція компонентів:**
   - Локальний стан і мутації тримаються максимально близько до місця використання (`hoveredNodeId` перенесено в `TopologyGraphSection`; `CreateNodePanel`, `CreateFactPanel`, `NodeHeaderCard`, `NodeRelationsSection`, `NodeFactsSection` самі володіють своїми `useMutation`, `useToggle` і `serverError`). Це усунуло God Components (`TopologyExplorerPage`: `607 → 203` рядків, `NodeDetailsPage`: `583 → 92` рядки) і скоротило каскадні рендери.
3. **Slice Pattern (Zustand — [`src/store/`](./src/store/useAppStore.ts)):**
   - Спільний клієнтський стан розбито на 3 незалежні слайси (`contextSlice`, `uiSlice`, `notificationsSlice`) з атомарними селекторами. У `contextSlice` зберігаються лише ID (`pinnedNodeIds`, `pinnedFactIds`), щоб не дублювати серверні дані.
4. **Query Key Factory + Selector (`select`) (TanStack Query — [`src/queries/`](./src/queries/queryKeys.ts)):**
   - Ієрархічні ключі (`['nodes']`, `['nodes', 'detail', id]`, `['facts', 'list', filters]`, `['audit']`) забезпечують типобезпечну префіксну інвалідацію. Бейдж у шапці (`usePendingAuditCount`) і `/audit` (`useAuditGapsQuery`) читають один кеш `['audit']` — шапка підписана через `select` і перерендерюється лише при зміні самого числа.
5. **Custom Hooks ([`src/hooks/`](./src/hooks/)):**
   - Інкапсуляція повторюваної логіки у 4 хуки: `useDebouncedValue` (пошук на `/` і `/facts`), `useLocalStorageState` (збереження запиту на `/query` з lazy-ініціалізатором `useState`), `useToggle` (панелі/форми/секції з `useCallback`), `useDocumentTitle` (заголовок вкладки на кожному маршруті).

---

## Доступність (axe DevTools)

Увесь основний функціонал доступний з клавіатури: skip-link `Skip to main content`, повна клавіатурна альтернатива канвасу Cytoscape (`NodeDirectory`, `FactList`, `/nodes/:nodeId`), зв'язані `<label htmlFor>`, `aria-invalid`, `aria-describedby` і `role="alert"` у формах, закриття спливаючих панелей по `Escape`.

Перевірка **axe DevTools (Full Page Scan)** проведена на всіх 6 маршрутах у **світлій (Light)** та **темній (Dark)** темах:

| Маршрут                                                     | Light Theme (Violations) | Dark Theme (Violations) | Статус |
| ----------------------------------------------------------- | ------------------------ | ----------------------- | ------ |
| `/` (`TopologyExplorerPage` + `<Inspector>` + `NodeForm`)   | **0**                    | **0**                   | Pass   |
| `/nodes/node-rag` (`NodeDetailsPage` + `Edit` + `Add Fact`) | **0**                    | **0**                   | Pass   |
| `/facts` (`FactsRegistryPage` + `<Inspector>`)              | **0**                    | **0**                   | Pass   |
| `/audit` (`AuditQueuePage`)                                 | **0**                    | **0**                   | Pass   |
| `/query` (`SubgraphQueryPage` після запиту `bm25`)          | **0**                    | **0**                   | Pass   |
| `*` (`NotFoundPage` — 404)                                  | **0**                    | **0**                   | Pass   |

### Виявлені та виправлені порушення під час аудиту (PR #11)

1. **`WCAG 2.5.3` (`label-content-name-mismatch`) у `NetworkSimControls`:** видимий текст кнопки (`Net Sim`) не входив у `aria-label="Network simulation controls"` → замінено на `title="Network simulation controls"` + `<span className="sr-only sm:not-sr-only">Net Sim</span>`.
2. **`WCAG 1.4.3` (`color-contrast`, `3.74:1 < 4.5:1`) в `Inspector` (Dark Mode):** підзаголовок `text-slate-500` на `bg-slate-900` → оновлено до `text-slate-600 dark:text-slate-400` (`~6.7–7.1:1`).
3. **`WCAG 1.4.3` (`color-contrast`, `3.65:1 < 4.5:1`) у `AuditGapCard` та бейджі `AppLayout`:** кнопка `Approve` (`bg-emerald-600` → `bg-emerald-700 hover:bg-emerald-800`, `~5.3:1`) і лічильник аудиту (`bg-amber-700 text-white dark:bg-amber-400 dark:text-slate-950`).

---

## Продуктивність (React Profiler — «до» і «після»)

Заміри проведено в **React DevTools Profiler** (з опцією _Record why each component rendered while profiling_) на трьох інтерактивних сценаріях до і після оптимізацій:

| Сценарій                                                             | ДО оптимізації                                                                                                                                       | ПІСЛЯ оптимізації                                                                                                                      | Прискорення                        | Що зроблено                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/` — Hover по вузлах графа** (5 вузлів, 10–20 комітів)            | **`13.8 ms`** / hover _(рендерились `TopologyExplorerPage`, `NodeDirectory 5.6ms`, `TopologyToolbar 1.9ms`, `CytoscapeGraph`, `NodeInspectorPanel`)_ | **`~0.5 ms`** / hover _(19/20 комітів; рендериться лише `TopologyGraphSection`; решта компонентів = `0 ms`)_                           | **~27×**                           | **Архітектурна композиція (State Colocation):** `hoveredNodeId` винесено в `TopologyGraphSection (memo)`, `CytoscapeGraph` обгорнуто в `React.memo`                                                                                                   |
| **`/` — Введення `"rag"` у пошук** (клавіша до debounce)             | **`18.0 ms`** / клавіша _(зайві рендери `NodeDirectory 7.5ms`, `CytoscapeGraph`, `NodeInspectorPanel`)_                                              | **`5.8 ms`** / клавіша _(лише `TopologyToolbar 2.8ms` + `TopologyExplorerPage 1.3ms`; граф, список та інспектор = `0 ms`)_             | **3.1×**                           | `React.memo` для `NodeDirectory`, `NodeInspectorPanel`, `TopologyToolbar`, `CytoscapeGraph` + `useMemo` (`nodesById`, `filteredNodes`, `visibleEdgesCount`, `connectionCounts` `O(E)`) + `useCallback` (`handleResetFilters`, `handleCloseInspector`) |
| **`/facts` — Введення `"rag"` у пошук при відкритому `<Inspector>`** | **`49.3 ms`** / клавіша _(`FactList 21.4ms` + `FactInspectorPanel` + ~70 дочірніх волокон через `new Map` на кожному рендері)_                       | **`5.5 ms`** / клавіша _(до debounce — `FactList`, `FactListItem` і `FactInspectorPanel` = `0 ms`)_ та **`2.2 ms`** на коміті debounce | **~9×** _(і **>13×** на debounce)_ | `React.memo` для `FactsToolbar`, `FactList`, `FactListItem`, `FactInspectorPanel` + `useMemo` (`nodesById`, `sources`, `visibleFacts`, `selectedFact`) + `useCallback` (`handleResetFilters`, `handleClearSelectedFact`, `handleTogglePin`)           |

---

## Тестування (Vitest + React Testing Library + MSW)

Запуск: `npm test` — **5 тестових файлів, 18 тестів (усі проходять)**:

- [`src/test/NodeForm.test.tsx`](./src/test/NodeForm.test.tsx) _(3 тести)_ — Zod-валідація порожніх полів, перевірка `aria-invalid` і зв'язку `aria-describedby` → елемент із `role="alert"`, успішне створення вузла `POST /api/nodes` через TanStack Query + MSW (збереження 16-го вузла), відображення банера помилки при `500` від MSW.
- [`src/test/AuditQueuePage.test.tsx`](./src/test/AuditQueuePage.test.tsx) _(2 тести)_ — повний цикл асинхронного завантаження з MSW (`PageSkeleton` → 5 пропозицій → `Approve` створює новий `Edge` і зменшує лічильник `usePendingAuditCount` з `4` до `3`), а також сценарій помилки `500` → кнопка **Retry** → успішне відновлення.
- [`src/store/useAppStore.test.ts`](./src/store/useAppStore.test.ts) _(7 тестів)_ — перевірка всіх 3 слайсів Zustand (`contextSlice`, `uiSlice`, `notificationsSlice`) з ізоляцією через `getInitialState()`.
- [`src/api/graphApi.test.ts`](./src/api/graphApi.test.ts) _(5 тестів)_ — інтеграційні тести HTTP-клієнта через MSW (`fetchNodes`, `resolveAuditGap`, детермінований N-hop `runSubgraphQuery` та формула токенів `ceil(chars / 4)`, обробка `404` і `500` як `ApiError`).
- [`src/lib/cn.test.ts`](./src/lib/cn.test.ts) _(1 тест)_ — умовне об'єднання класів і вирішення конфліктів Tailwind.

---

## Підсумок та використання AI

### Підсумок зробленого

- Реалізовано повноцінний SPA-застосунок рівня **A** на **Vite 8 + React 19 + TypeScript 6 (`strict: true`, 0 `any`)** із 6 маршрутами, детермінованим N-hop пошуком підграфа та розрахунком **Context Reduction (%)** без викликів LLM.
- Побудовано типізований мок-бекенд на **MSW v2** (15 ендпоінтів, симуляція затримки й помилок `404`/`500`, авто-відновлення сплячого Service Worker на Vercel) із чітким розділенням **TanStack Query** (серверний кеш, `AbortSignal`, `select`, мутації) і **Zustand** (3 клієнтські слайси).
- Проведено декомпозицію сторінок, аудит доступності **axe DevTools** (**0 порушень** на всіх маршрутах у Light/Dark темах) і профілювання **React Profiler** із підтвердженим прискоренням рендерів у **3–27 разів**.
- Весь цикл розробки проведено через окремі тематичні гілки та Pull Request'и з проходженням усіх 5 перевірок (`lint`, `format:check`, `tsc -b`, `build`, `test`) і продакшен-деплоєм на Vercel.

### Опис використання AI

AI-асистент **Google Antigravity** (`model: Gemini 4 Neon High / Extra High`) використовувався у ролі ментора, архітектурного консультанта та код-рев'юера: для складання дорожньої карти розробки, пояснення концепцій React/TypeScript/TanStack Query/Zustand/MSW, рев'ю написаного коду, аналізу знятих результатів axe DevTools і React Profiler, генерації стартового текстового контенту датасету AI/RAG (`src/mocks/seed.ts`) та оформлення документації `README.md`. Реалізація функціоналу, налаштування середовища, Git-workflow (гілки, коміти, Pull Request'и), тестування, аудит доступності, заміри продуктивності та деплой на Vercel виконувались автором проєкту самостійно.

