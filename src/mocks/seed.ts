import type { AuditGap, EvidenceFact, GraphEdge, GraphNode } from '../domain/entities'

const BASE_TIMESTAMP = '2026-11-01T10:00:00.000Z'

export const SEED_NODES: GraphNode[] = [
  {
    id: 'node-llm',
    label: 'Large Language Model',
    category: 'model',
    description:
      'Autoregressive Transformer model responsible for reasoning over retrieved context and generating grounded natural language answers.',
    aliases: ['LLM', 'Transformer', 'Generator'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-bi-encoder',
    label: 'Bi-Encoder Embeddings',
    category: 'model',
    description:
      'Dual-encoder neural model that maps queries and document chunks independently into dense semantic vectors for fast similarity search.',
    aliases: ['Embeddings', 'Dense Encoder', 'Text Embeddings'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-cross-encoder',
    label: 'Cross-Encoder Reranker',
    category: 'model',
    description:
      'Pairwise scoring model that jointly attends to the query and each candidate passage to reorder top-k retrieval results with higher precision.',
    aliases: ['Reranker', 'Cross-Encoder', 'Neural Reranking'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-rag',
    label: 'RAG Pipeline',
    category: 'retrieval',
    description:
      'Retrieval-Augmented Generation architecture that fetches external knowledge at inference time and injects it into the LLM prompt.',
    aliases: ['RAG', 'Retrieval-Augmented Generation'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-graphrag',
    label: 'GraphRAG',
    category: 'retrieval',
    description:
      'Knowledge-graph-enhanced retrieval paradigm that extracts entities, relations, and community summaries to answer multi-hop and global queries.',
    aliases: ['Graph RAG', 'Topology Retrieval', 'Subgraph Retrieval'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-dense-search',
    label: 'Dense Vector Search',
    category: 'retrieval',
    description:
      'Approximate nearest-neighbor retrieval over dense embedding vectors using cosine similarity or inner product metrics.',
    aliases: ['Semantic Search', 'ANN Search', 'Vector Retrieval'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-bm25',
    label: 'BM25 Lexical Search',
    category: 'retrieval',
    description:
      'Probabilistic sparse retrieval algorithm ranking documents by exact term frequency, inverse document frequency, and length normalization.',
    aliases: ['BM25', 'Sparse Search', 'Keyword Search'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-hybrid-search',
    label: 'Hybrid Search',
    category: 'retrieval',
    description:
      'Combined retrieval strategy fusing dense semantic rankings and sparse lexical scores via Reciprocal Rank Fusion (RRF).',
    aliases: ['RRF', 'Reciprocal Rank Fusion', 'Hybrid Retrieval'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-chunking',
    label: 'Semantic Chunking',
    category: 'pipeline',
    description:
      'Document segmentation strategy that splits source texts along topic or structural boundaries instead of fixed token windows.',
    aliases: ['Chunking', 'Text Splitting', 'Document Segmentation'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-compression',
    label: 'Context Compression',
    category: 'pipeline',
    description:
      'Post-retrieval distillation step that strips irrelevant sentences or replaces raw passages with compact atomic facts to save tokens.',
    aliases: ['Prompt Compression', 'Distillation', 'Context Pruning'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-grounding',
    label: 'Prompt Grounding',
    category: 'pipeline',
    description:
      'Prompt engineering technique constraining the generator to cite only verified evidence passages and abstain when evidence is missing.',
    aliases: ['Citation Grounding', 'Grounded Prompting'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-vector-db',
    label: 'Vector Database',
    category: 'storage',
    description:
      'Specialized index store (e.g., HNSW, IVF) optimized for storing high-dimensional embeddings and metadata filters at low latency.',
    aliases: ['Vector Store', 'HNSW Index'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-kg-store',
    label: 'Knowledge Graph Store',
    category: 'storage',
    description:
      'Structured graph repository persisting typed entities, directional relations, and provenance links to atomic evidence facts.',
    aliases: ['Graph DB', 'Triple Store', 'KG'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-hallucination',
    label: 'Hallucination',
    category: 'evaluation',
    description:
      'Failure mode where a language model fabricates plausible-sounding claims unsupported by or contradicting the provided source evidence.',
    aliases: ['Confabulation', 'Factual Error', 'Ungrounded Claim'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'node-faithfulness',
    label: 'Faithfulness Metric',
    category: 'evaluation',
    description:
      'RAGAS evaluation score measuring the fraction of claims in a generated answer that can be directly inferred from the retrieved context.',
    aliases: ['RAGAS Faithfulness', 'Groundedness Score'],
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
]

export const SEED_EDGES: GraphEdge[] = [
  {
    id: 'edge-01',
    source: 'node-rag',
    target: 'node-llm',
    relation: 'USES',
    weight: 0.96,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-02',
    source: 'node-rag',
    target: 'node-hybrid-search',
    relation: 'USES',
    weight: 0.9,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-03',
    source: 'node-rag',
    target: 'node-hallucination',
    relation: 'MITIGATES',
    weight: 0.88,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-04',
    source: 'node-graphrag',
    target: 'node-rag',
    relation: 'EXTENDS',
    weight: 0.94,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-05',
    source: 'node-graphrag',
    target: 'node-kg-store',
    relation: 'DEPENDS_ON',
    weight: 0.95,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-06',
    source: 'node-graphrag',
    target: 'node-compression',
    relation: 'PRODUCES',
    weight: 0.86,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-07',
    source: 'node-hybrid-search',
    target: 'node-dense-search',
    relation: 'USES',
    weight: 0.93,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-08',
    source: 'node-hybrid-search',
    target: 'node-bm25',
    relation: 'USES',
    weight: 0.92,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-09',
    source: 'node-dense-search',
    target: 'node-bi-encoder',
    relation: 'DEPENDS_ON',
    weight: 0.95,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-10',
    source: 'node-dense-search',
    target: 'node-vector-db',
    relation: 'DEPENDS_ON',
    weight: 0.94,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-11',
    source: 'node-chunking',
    target: 'node-vector-db',
    relation: 'PRODUCES',
    weight: 0.85,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-12',
    source: 'node-chunking',
    target: 'node-rag',
    relation: 'PART_OF',
    weight: 0.9,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-13',
    source: 'node-cross-encoder',
    target: 'node-hybrid-search',
    relation: 'EXTENDS',
    weight: 0.89,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-14',
    source: 'node-compression',
    target: 'node-rag',
    relation: 'PART_OF',
    weight: 0.82,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-15',
    source: 'node-grounding',
    target: 'node-llm',
    relation: 'USES',
    weight: 0.87,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-16',
    source: 'node-grounding',
    target: 'node-hallucination',
    relation: 'MITIGATES',
    weight: 0.91,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-17',
    source: 'node-faithfulness',
    target: 'node-hallucination',
    relation: 'EVALUATES',
    weight: 0.93,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-18',
    source: 'node-faithfulness',
    target: 'node-rag',
    relation: 'EVALUATES',
    weight: 0.9,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-19',
    source: 'node-bi-encoder',
    target: 'node-vector-db',
    relation: 'PRODUCES',
    weight: 0.92,
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'edge-20',
    source: 'node-compression',
    target: 'node-llm',
    relation: 'MITIGATES',
    weight: 0.8,
    createdAt: BASE_TIMESTAMP,
  },
]

export const SEED_FACTS: EvidenceFact[] = [
  {
    id: 'fact-01',
    statement:
      'RAG combines parametric LLM memory with non-parametric external retrieval to reduce factual hallucinations.',
    sourceTitle: 'Lewis et al. (2020) — RAG',
    rawExcerpt:
      'Large pre-trained language models have been shown to store factual knowledge in their parameters, yet their ability to access and precisely manipulate knowledge is still limited and prone to hallucinations. By combining a pre-trained parametric sequence-to-sequence generator with a non-parametric dense retrieval index over Wikipedia, Retrieval-Augmented Generation produces more specific, diverse, and factually grounded responses while allowing knowledge updates without retraining.',
    nodeIds: ['node-rag', 'node-llm', 'node-hallucination'],
    confidence: 0.97,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-02',
    statement:
      'Updating external indexes in RAG lets teams refresh domain knowledge without expensive LLM weight retraining.',
    sourceTitle: 'Lewis et al. (2020) — RAG',
    rawExcerpt:
      'A decisive operational advantage of decoupling storage from generation is hot-swappable knowledge. When underlying facts change over time, operators can rebuild or incrementally update the non-parametric document store in minutes, immediately steering the language model toward up-to-date answers without running costly gradient updates or fine-tuning cycles over billions of model parameters.',
    nodeIds: ['node-rag', 'node-vector-db'],
    confidence: 0.95,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-03',
    statement:
      'Bi-encoder models embed queries and chunks separately so vectors can be precomputed and indexed in a vector database.',
    sourceTitle: 'Lewis et al. (2020) — RAG',
    rawExcerpt:
      'Dense Passage Retrieval employs a dual-encoder (bi-encoder) architecture in which a document encoder maps every corpus chunk into a fixed-size vector offline before serving traffic. At query time, only the short user question passes through the query encoder, enabling sub-50ms approximate nearest-neighbor lookups inside an HNSW or FAISS vector database across millions of passages.',
    nodeIds: ['node-bi-encoder', 'node-dense-search', 'node-vector-db'],
    confidence: 0.96,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-04',
    statement:
      'GraphRAG traverses entity-relation neighborhoods to connect multi-hop facts missed by isolated vector similarity.',
    sourceTitle: 'Edge et al. (2024) — Microsoft GraphRAG',
    rawExcerpt:
      'Baseline vector RAG struggles on sensemaking and multi-hop queries where answering requires connecting disparate clues scattered across dozens of source documents. GraphRAG addresses this by extracting a typed knowledge graph of entities and relationships during indexing, allowing deterministic N-hop neighborhood expansion and hierarchical community summaries that preserve cross-document structure.',
    nodeIds: ['node-graphrag', 'node-kg-store'],
    confidence: 0.94,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-05',
    statement:
      'Replacing raw source paragraphs with subgraph atomic facts cuts prompt token volume by 70–90% while keeping key relations.',
    sourceTitle: 'Edge et al. (2024) — Microsoft GraphRAG',
    rawExcerpt:
      'Stuffing full raw document sections into an LLM context window wastes token budget on repetitive boilerplate, degrades attention in the middle of long prompts, and inflates inference latency. Distilling each source passage into curated atomic facts linked to graph topology enables compact subgraph retrieval contexts that routinely achieve 70 to 90 percent token reduction compared to raw baseline dumps.',
    nodeIds: ['node-graphrag', 'node-compression', 'node-kg-store'],
    confidence: 0.91,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-06',
    statement:
      'Human-in-the-loop curation of proposed graph edges prevents noisy automatic extractions from polluting downstream queries.',
    sourceTitle: 'Edge et al. (2024) — Microsoft GraphRAG',
    rawExcerpt:
      'Automated entity and relation extraction pipelines inevitably introduce duplicate aliases, overly generic links, or hallucinated edges. Incorporating a lightweight Human-in-the-Loop audit queue where domain curators explicitly approve or dismiss candidate topology gaps dramatically improves precision of multi-hop traversals and keeps the knowledge graph trustworthy over time.',
    nodeIds: ['node-graphrag', 'node-kg-store', 'node-hallucination'],
    confidence: 0.89,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-07',
    statement:
      'Hybrid search fuses dense vector rankings with BM25 lexical scores via RRF to recover exact acronyms and IDs.',
    sourceTitle: 'Anthropic (2024) — Contextual Retrieval',
    rawExcerpt:
      'Dense embeddings capture broad semantic paraphrases well but frequently miss exact error codes, rare product identifiers, or specialized acronyms. Combining dense vector retrieval with BM25 sparse lexical matching through Reciprocal Rank Fusion (RRF) consistently outperforms either retriever alone, especially on technical corpora with exact terminology.',
    nodeIds: ['node-hybrid-search', 'node-dense-search', 'node-bm25'],
    confidence: 0.96,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-08',
    statement:
      'Adding a cross-encoder reranker after hybrid retrieval cuts retrieval failure rates by up to 67% on top-k candidates.',
    sourceTitle: 'Anthropic (2024) — Contextual Retrieval',
    rawExcerpt:
      'In our Contextual Retrieval benchmarks, retrieving an initial pool of 150 candidate chunks via hybrid BM25 plus dense embeddings and then passing them through a cross-encoder reranker to keep only the top 20 passages reduced the top-20 retrieval failure rate by 67 percent compared to standard embeddings alone, trading minimal extra latency for substantially higher answer accuracy.',
    nodeIds: ['node-cross-encoder', 'node-hybrid-search'],
    confidence: 0.95,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-09',
    statement:
      'Fixed-size naive chunking severs coreferences and section headers, reducing embedding quality during retrieval.',
    sourceTitle: 'Anthropic (2024) — Contextual Retrieval',
    rawExcerpt:
      'Traditional RAG pipelines slice documents into uniform 500-token windows regardless of paragraph or heading boundaries. Consequently, individual chunks frequently lose crucial framing—such as which company, quarter, or system component a pronoun refers to—causing both dense embeddings and BM25 indexes to rank relevant evidence poorly.',
    nodeIds: ['node-chunking', 'node-bi-encoder'],
    confidence: 0.92,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-10',
    statement:
      'Cross-encoder rerankers are too slow for full-corpus scans because they score every query-document pair jointly.',
    sourceTitle: 'Anthropic (2024) — Contextual Retrieval',
    rawExcerpt:
      'Unlike bi-encoders that precompute document vectors offline, a cross-encoder concatenates the query and candidate chunk together and runs full self-attention across both texts. While this joint attention yields far sharper relevance scores, its computational cost scales linearly with the candidate count, restricting cross-encoders to a second-stage reranking step over a small shortlist.',
    nodeIds: ['node-cross-encoder', 'node-bi-encoder'],
    confidence: 0.93,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-11',
    statement:
      'RAGAS Faithfulness decomposes an LLM answer into atomic claims and verifies each claim against retrieved context.',
    sourceTitle: 'Es et al. (2023) — RAGAS Evaluation',
    rawExcerpt:
      'To measure whether a Retrieval-Augmented Generation pipeline actually obeys its retrieved evidence without relying on expensive human gold labels, RAGAS defines Faithfulness by first extracting individual factual statements from the generated response and then checking what proportion of those statements can be logically entailed solely from the retrieved context passages.',
    nodeIds: ['node-faithfulness', 'node-rag', 'node-hallucination'],
    confidence: 0.95,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-12',
    statement:
      'Prompt grounding instructs the LLM to cite passage IDs and abstain when retrieved evidence does not cover the query.',
    sourceTitle: 'Es et al. (2023) — RAGAS Evaluation',
    rawExcerpt:
      'Even when retrieval returns relevant documents, unconstrained system prompts allow models to blend parametric guesses with retrieved text. Explicit grounding instructions—requiring inline source citations and an explicit refusal policy when context is insufficient—measurably raise faithfulness scores and lower silent hallucinations in production deployments.',
    nodeIds: ['node-grounding', 'node-llm', 'node-faithfulness'],
    confidence: 0.9,
    verified: false,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-13',
    statement:
      'Context compression reduces lost-in-the-middle degradation by keeping only high-signal facts inside the LLM prompt.',
    sourceTitle: 'Es et al. (2023) — RAGAS Evaluation',
    rawExcerpt:
      'Empirical evaluations show that feeding excessive low-relevance passages into long-context models does not guarantee higher accuracy; distracting text dilutes attention weights and can actually decrease answer faithfulness. Compressing retrieved chunks into dense, verified statements improves signal-to-noise ratio while lowering per-query API cost.',
    nodeIds: ['node-compression', 'node-llm', 'node-faithfulness'],
    confidence: 0.88,
    verified: false,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
  {
    id: 'fact-14',
    statement:
      'BM25 requires no GPU inference and provides predictable exact-term recall for technical identifiers and proper nouns.',
    sourceTitle: 'Anthropic (2024) — Contextual Retrieval',
    rawExcerpt:
      'Despite the popularity of neural embeddings, classic BM25 inverted indexes remain indispensable in modern retrieval stacks. Because BM25 operates purely on lexical statistics without neural inference, it delivers deterministic millisecond latency on CPU and excels precisely where semantic embeddings blur distinctions between closely named APIs, error codes, or version numbers.',
    nodeIds: ['node-bm25', 'node-hybrid-search'],
    confidence: 0.94,
    verified: true,
    createdAt: BASE_TIMESTAMP,
    updatedAt: BASE_TIMESTAMP,
  },
]

export const SEED_AUDIT_GAPS: AuditGap[] = [
  {
    id: 'audit-01',
    sourceNodeId: 'node-cross-encoder',
    targetNodeId: 'node-hallucination',
    proposedRelation: 'MITIGATES',
    proposedWeight: 0.87,
    rationale:
      'Reranking suppresses low-relevance distractor chunks before generation, indirectly reducing hallucinated answers.',
    supportingFactIds: ['fact-08', 'fact-13'],
    status: 'pending',
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'audit-02',
    sourceNodeId: 'node-chunking',
    targetNodeId: 'node-bi-encoder',
    proposedRelation: 'EXTENDS',
    proposedWeight: 0.84,
    rationale:
      'Semantic chunking preserves paragraph framing and coreferences, directly improving bi-encoder embedding recall.',
    supportingFactIds: ['fact-09'],
    status: 'pending',
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'audit-03',
    sourceNodeId: 'node-faithfulness',
    targetNodeId: 'node-grounding',
    proposedRelation: 'EVALUATES',
    proposedWeight: 0.91,
    rationale:
      'Faithfulness directly quantifies whether prompt grounding rules kept generated claims entailed by retrieved evidence.',
    supportingFactIds: ['fact-11', 'fact-12'],
    status: 'pending',
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'audit-04',
    sourceNodeId: 'node-graphrag',
    targetNodeId: 'node-hallucination',
    proposedRelation: 'MITIGATES',
    proposedWeight: 0.89,
    rationale:
      'Human-curated entity-relation subgraphs constrain multi-hop synthesis and lower ungrounded cross-document guesses.',
    supportingFactIds: ['fact-04', 'fact-06'],
    status: 'pending',
    createdAt: BASE_TIMESTAMP,
  },
  {
    id: 'audit-05',
    sourceNodeId: 'node-bm25',
    targetNodeId: 'node-vector-db',
    proposedRelation: 'DEPENDS_ON',
    proposedWeight: 0.35,
    rationale:
      'Auto-extractor suggested BM25 depends on Vector Database, but BM25 runs on an inverted lexical index rather than ANN vectors.',
    supportingFactIds: ['fact-14'],
    status: 'dismissed',
    createdAt: BASE_TIMESTAMP,
    reviewedAt: '2026-11-02T14:20:00.000Z',
  },
]
