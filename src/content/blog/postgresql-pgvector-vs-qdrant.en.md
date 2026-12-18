---
title: "PostgreSQL pgvector vs Qdrant: Choosing a Vector Store for RAG"
description: "Compare PostgreSQL with pgvector and Qdrant across architecture, queries, indexing, operations, and implementation examples."
slug: pgvector-vs-qdrant-vector-store
lang: en
translationKey: postgresql-pgvector-vs-qdrant
pubDate: 2026-12-18
draft: true
category: Artificial Intelligence
tags: [PostgreSQL, pgvector, Qdrant, Vector Database, RAG, Python]
author: Ivo Mahendra
seoTitle: "pgvector vs Qdrant: Vector Databases for RAG"
seoDescription: "Compare pgvector and Qdrant for RAG with SQL and Python examples, performance trade-offs, operations, and selection guidance."
---
# PostgreSQL pgvector vs Qdrant: Choosing a Vector Store for RAG

Choosing where to store embeddings is an architectural decision that affects queries, backups, deployment, and maintenance. Two common options are [pgvector](https://github.com/pgvector/pgvector), a vector extension for PostgreSQL, and [Qdrant](https://qdrant.tech/), a dedicated vector search database.

Both can support RAG retrieval, but their approaches and operational consequences differ.

## What are pgvector and Qdrant?

**pgvector** is a PostgreSQL extension that adds a vector data type, distance operators, and approximate nearest-neighbor indexes such as HNSW and IVFFlat. Embeddings can live in the same tables as relational metadata.

**Qdrant** is a vector search engine built around collections, points, vectors, and payloads. It provides a dedicated service for vector search, filtering, and dense and sparse retrieval.

Neither is an embedding model or an LLM. An application still needs a model to convert text into vectors and a generative model to compose answers.

## Architectural differences

| Aspect | PostgreSQL + pgvector | Qdrant |
|---|---|---|
| Form | Extension inside a relational database | Separate vector database service |
| Data | Tables, vector columns, SQL, JOINs | Collections, points, payloads |
| Strength | One system for relational and vector data | Vector search is the primary focus |
| Operations | Uses PostgreSQL backups, transactions, and tooling | Requires separate service operations, backup, and monitoring |
| Search | Exact and approximate; can combine with SQL/FTS | Dense, sparse, filtering, hybrid queries |
| Fits | Applications already centered on PostgreSQL | Applications with dedicated retrieval needs |

This table is a general overview, not a claim that one is always faster. Results depend on vector count, dimensions, filters, hardware, index configuration, and query patterns.

## A pgvector example

Enable the extension and create a simple table:

~~~sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
    id bigserial PRIMARY KEY,
    content text NOT NULL,
    source text NOT NULL,
    embedding vector(3) NOT NULL
);

INSERT INTO documents (content, source, embedding)
VALUES
    ('Ollama runs local models', 'ollama.md', '[0.1, 0.2, 0.3]'),
    ('PostgreSQL stores relational data', 'postgres.md', '[0.8, 0.1, 0.2]');

SELECT id, content, source
FROM documents
ORDER BY embedding <=> '[0.1, 0.2, 0.25]'::vector
LIMIT 5;
~~~

The three dimensions are only for demonstrating SQL. In a real application, the column dimension must match the embedding model output. The <=> operator calculates cosine distance; a smaller distance means closer vectors under that metric.

For larger workloads, pgvector provides HNSW and IVFFlat indexes. Approximate indexes can speed up search with a recall trade-off, so measure them against exact search.

## A Qdrant example

Run Qdrant locally and install its client:

~~~bash
docker run --rm -p 6333:6333 -p 6334:6334 qdrant/qdrant
pip install -U qdrant-client
~~~

A compact example that creates a collection and stores points:

~~~python
from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")

client.create_collection(
    collection_name="documents",
    vectors_config=models.VectorParams(
        size=3,
        distance=models.Distance.COSINE,
    ),
)

client.upsert(
    collection_name="documents",
    points=[
        models.PointStruct(
            id=1,
            vector=[0.1, 0.2, 0.3],
            payload={"text": "Ollama runs local models", "source": "ollama.md"},
        ),
        models.PointStruct(
            id=2,
            vector=[0.8, 0.1, 0.2],
            payload={"text": "PostgreSQL stores relational data", "source": "postgres.md"},
        ),
    ],
)

result = client.query_points(
    collection_name="documents",
    query=[0.1, 0.2, 0.25],
    limit=5,
).points

for point in result:
    print(point.score, point.payload)
~~~

The three-dimensional vectors are dummy data as well. In a real implementation, replace them with consistent embeddings and store the text and metadata you need.

## How to compare them fairly

Use the same corpus, embedding model, dimensions, queries, filters, and hardware. Measure:
- Recall@k against relevance labels.
- p50 and p95 latency.
- Throughput under realistic concurrency.
- Indexing and document-update time.
- RAM, CPU, and disk use.
- Metadata-filter impact.
- Backup, restore, and deployment complexity.

Keep retrieval-quality measurements separate from source credibility. A similarity score does not indicate whether a document is true.

## Experience from our repositories

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) uses PostgreSQL/pgvector alongside full-text search and RRF result fusion. It provides a concrete baseline for assessing whether a separate vector database service is actually needed.

We should not conclude that Qdrant is better or worse without benchmarking the same workload. [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) can also be inspected for vector-store components and retrieval tests.

## When should you choose each option?

Choose **pgvector** if the application already uses PostgreSQL, relational data and embeddings need to be queried together, scale fits the database capacity, and the team wants fewer services.

Choose **Qdrant** if vector search is a separate service, filtering and hybrid retrieval dominate requirements, or benchmarks show operational/performance benefits worth the additional service.

Both can coexist, but data synchronization, consistency, backups, and failure modes become more complex.

## References

- [pgvector README and documentation](https://github.com/pgvector/pgvector)
- [pgvector Python client](https://github.com/pgvector/pgvector-python)
- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant filtering](https://qdrant.tech/documentation/search/filtering/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)

*Status: draft for review. Benchmark and adapt examples to the PostgreSQL, pgvector, Qdrant, and client versions in use.*
