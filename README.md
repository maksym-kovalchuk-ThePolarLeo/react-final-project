# Semantic Knowledge Graph — HITL Curation Studio

Вебзастосунок на **React 19 + TypeScript** для візуалізації та ручної курації (**Human-in-the-Loop**) семантичного графа знань у предметній області **ШІ та RAG-систем** (_LLM, Embeddings, Chunking, Hybrid Search, GraphRAG, Reranking, Hallucinations_).

Застосунок об'єднує чотири пов'язані сутності:

- **Nodes (`GraphNode`)** — вузли топології (концепції, моделі, компоненти пайплайну, сховища, метрики);
- **Edges (`GraphEdge`)** — типізовані семантичні зв'язки між вузлами;
- **Facts (`EvidenceFact`)** — атомарні факти, прикріплені до вузлів і підкріплені сирими фрагментами першоджерел;
- **AuditGaps (`AuditGap`)** — черга пропозицій нових зв'язків/прогалин для ручного підтвердження (`Approve`) або відхилення (`Dismiss`).

---

## Публікація (Live Demo)

- **Production (Vercel):** `https://react-final-project-alpha-wine.vercel.app/`
- SPA-маршрутизація налаштована через [`vercel.json`](./vercel.json) (`rewrite` усіх шляхів на `/index.html`).

---

## Технологічний стек

| Категорія            | Інструменти                                                                         |
| -------------------- | ----------------------------------------------------------------------------------- |
| Збірка та рантайм    | Vite 8, React 19, TypeScript 6 (`strict: true`, без `any`)                          |
| Стилізація           | Tailwind CSS v4, `clsx`, `tailwind-merge` (`cn`)                                    |
| Маршрутизація        | React Router                                                                        |
| Серверний стан       | TanStack Query (фабрика `queryKey`, `AbortSignal`, `useMutation`, `select`)         |
| Клієнтський стан     | Zustand (`contextSlice`, `uiSlice`, `notificationsSlice`)                           |
| Граф знань           | Cytoscape.js                                                                        |
| Форми та валідація   | React Hook Form + Zod                                                               |
| Мок-бекенд           | MSW (Mock Service Worker — у браузері, продакшені та тестах)                        |
| Тестування та якість | Vitest, React Testing Library, `@testing-library/user-event`, ESLint 10, Prettier 3 |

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
npm run lint          # Перевірка коду ESLint (включно із забороною any та Rules of Hooks)
npm run format        # Автоформатування коду Prettier
npm run format:check  # Перевірка форматування без зміни файлів
npx tsc -b            # Сувора перевірка типів TypeScript (app + node конфіги)
npm run build         # Перевірка типів + продакшен-збірка у dist/
npm test              # Одноразовий запуск тестів Vitest
```

---

## Маршрути та функціональність

| Маршрут          | Сторінка                     | Основні можливості                                                                                                                                                                   |
| ---------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`              | **Topology Explorer**        | Інтерактивний граф Cytoscape.js (вибір розкладки, підсвічування сусідів, hover/click), пошук, фільтрація за категоріями, доступний з клавіатури список вузлів, швидкий `<Inspector>` |
| `/nodes/:nodeId` | **Node Details**             | Опис вузла, категорія, псевдоніми, вхідні/вихідні зв'язки, прикріплені факти, форми редагування вузла та додавання факту                                                             |
| `/facts`         | **Evidence Facts Registry**  | Реєстр фактів із фільтрацією за джерелом/вузлом, перегляд сирого фрагмента першоджерела, CRUD фактів                                                                                 |
| `/audit`         | **HITL Topology Audit**      | Черга пропозицій зв'язків/прогалин із діями `Approve` (створює новий `Edge` у графі) та `Dismiss`; спільний кеш із лічильником у шапці через `select`                                |
| `/query`         | **Subgraph Query Inspector** | Детермінований пошук стартових вузлів за ключовими словами + 1–2 hop розширення, підсвічування підграфа в Cytoscape.js, список фактів і метрики **Context Reduction (%)**            |
| `*`              | **Not Found (404)**          | Сторінка помилки маршруту з поверненням на головну                                                                                                                                   |

---

## Архітектура та потік даних

> _Заготовка діаграм — деталізуватиметься по мірі реалізації етапів 1–6._

### Дерево компонентів (Component Tree)

```mermaid
flowchart TD
  App["App (QueryClientProvider + RouterProvider)"] --> Layout["AppLayout"]

  Layout --> Header["Header (Nav + ThemeToggle + AuditBadge via select)"]
  Layout --> Main["Main (Outlet)"]
  Layout --> Toasts["ToastContainer (notificationsSlice)"]

  Main --> Explorer["/ TopologyExplorerPage"]
  Main --> NodeDetails["/nodes/:nodeId NodeDetailsPage"]
  Main --> Facts["/facts FactsRegistryPage"]
  Main --> Audit["/audit AuditQueuePage"]
  Main --> Query["/query SubgraphQueryPage"]
  Main --> NotFound["* NotFoundPage"]

  Explorer --> Graph1["CytoscapeGraph"]
  Explorer --> NodeList["AccessibleNodeList"]
  Explorer --> Inspector1["Inspector (Compound Components)"]

  NodeDetails --> NodeForm["NodeForm (RHF + Zod)"]
  NodeDetails --> FactForm1["FactForm (RHF + Zod)"]

  Facts --> FactFilters["FactFilters"]
  Facts --> FactForm2["FactForm (RHF + Zod)"]
  Facts --> Inspector2["Inspector (Raw Excerpt Viewer)"]

  Query --> QueryControls["QueryForm (keywords + 1-2 hops)"]
  Query --> Graph2["CytoscapeGraph (Subgraph Highlight)"]
  Query --> Metrics["ContextMetricsComparison"]
```

### Потік даних (Data Flow)

```mermaid
flowchart LR
  UI["React Pages & Components"]

  subgraph ServerState["Server State (TanStack Query)"]
    Queries["useQuery (queryKey factory + AbortSignal)"]
    Mutations["useMutation + invalidateQueries"]
    AuditSelect["Header Audit Badge (select)"]
  end

  subgraph ApiLayer["HTTP + Mock Backend"]
    Client["src/api/ (Typed fetch client)"]
    MSW["MSW (setupWorker / setupServer)"]
    MemoryDB["In-Memory AI/RAG Graph DB"]
  end

  subgraph ClientState["Client State (Zustand)"]
    ContextSlice["contextSlice (pinned nodes & facts)"]
    UISlice["uiSlice (theme, layout, filters)"]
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
  Mutations -. "invalidateQueries" .-> Queries

  UI <--> ContextSlice
  UI <--> UISlice
  UI <--> ToastSlice
  UISlice <--> LS
```

---

## Контракт Mock-API (`/api/*`)

Усі HTTP-запити проходять через типізований модуль `src/api/` на відносні шляхи `/api/...` і перехоплюються **MSW** (включно з продакшеном на Vercel) зі збереженням стану в оперативній пам'яті до перезавантаження сторінки.

| Метод    | Ендпоінт         | Призначення                                                                   |
| -------- | ---------------- | ----------------------------------------------------------------------------- |
| `GET`    | `/api/nodes`     | Отримати список усіх вузлів графа                                             |
| `POST`   | `/api/nodes`     | Створити новий вузол                                                          |
| `GET`    | `/api/nodes/:id` | Отримати деталі вузла, його вхідні/вихідні зв'язки та факти                   |
| `PATCH`  | `/api/nodes/:id` | Оновити поля вузла                                                            |
| `DELETE` | `/api/nodes/:id` | Видалити вузол (та пов'язані ребра)                                           |
| `GET`    | `/api/edges`     | Отримати список зв'язків                                                      |
| `POST`   | `/api/edges`     | Створити новий зв'язок                                                        |
| `DELETE` | `/api/edges/:id` | Видалити зв'язок                                                              |
| `GET`    | `/api/facts`     | Отримати реєстр фактів (підтримка фільтрів)                                   |
| `POST`   | `/api/facts`     | Створити атомарний факт                                                       |
| `PATCH`  | `/api/facts/:id` | Редагувати факт                                                               |
| `DELETE` | `/api/facts/:id` | Видалити факт                                                                 |
| `GET`    | `/api/audit`     | Отримати чергу пропозицій аудиту                                              |
| `PATCH`  | `/api/audit/:id` | Підтвердити (`approved` — також створює `Edge`) або відхилити (`dismissed`)   |
| `POST`   | `/api/query`     | Детермінований пошук за ключовими словами + 1–2 hop обхід і метрики контексту |

### Коди помилок та симуляція збоїв

- `400 Bad Request` — невалідне тіло запиту (`{ code, message, details }`);
- `404 Not Found` — сутність із переданим `id` не знайдена;
- `500 Internal Server Error` — контрольована симуляція серверної помилки для тестування UI-станів та кнопки **Retry**;
- Затримка відповіді (latency) налаштовується для перевірки станів завантаження (`Skeleton`) та скасування запитів через `AbortSignal`.

> _Детальні JSON-приклади запитів і відповідей будуть доповнені після завершення Етапу 1._

---

## Патерни проєктування

- **Compound Components (`<Inspector>`)** — універсальна інспектор-панель для перегляду вузла на `/` та сирого фрагмента першоджерела на `/facts` без перевантаження пропсами.
- **Custom Hooks** — інкапсуляція повторюваної логіки (`useDebouncedValue`, `useLocalStorageState`, `useToggle`, `useDocumentTitle`).
- _Фінальний перелік і детальне обґрунтування патернів будуть зафіксовані після реалізації Етапів 3–6._

---

## Доступність (axe DevTools)

Усі основні сценарії доступні з клавіатури (включно з альтернативними списками для графа Cytoscape.js) та мають зв'язані ARIA-атрибути для форм (`aria-invalid`, `aria-describedby`).

| Маршрут          | Порушення (Violations)       | Статус  |
| ---------------- | ---------------------------- | ------- |
| `/`              | _Буде перевірено на Етапі 7_ | Pending |
| `/nodes/:nodeId` | _Буде перевірено на Етапі 7_ | Pending |
| `/facts`         | _Буде перевірено на Етапі 7_ | Pending |
| `/audit`         | _Буде перевірено на Етапі 7_ | Pending |
| `/query`         | _Буде перевірено на Етапі 7_ | Pending |
| `*` (404)        | _Буде перевірено на Етапі 7_ | Pending |

---

## Продуктивність (React Profiler — «до» і «після»)

| Сценарій                   | До оптимізації | Після оптимізації | Що зроблено                                                     |
| -------------------------- | -------------- | ----------------- | --------------------------------------------------------------- |
| _Буде заміряно на Етапі 7_ | —              | —                 | Архітектурна композиція, `React.memo`, `useMemo`, `useCallback` |

---

## Підсумок та використання AI

- **Підсумок зробленого:** _буде заповнено на Етапі 8 перед фінальним захистом._
- **Використання AI:** AI-асистент використовувався у ролі ментора та код-рев'юера (пояснення концепцій React/TypeScript/інструментарію, перевірка архітектури та допомога зі структурою документації `README.md`); реалізація коду, налаштування середовища, Git-workflow та верифікація виконувались автором проєкту самостійно.
