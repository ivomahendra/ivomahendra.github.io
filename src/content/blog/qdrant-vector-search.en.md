---
title: "Qdrant: Vector Database, Filtering, and Retrieval for RAG"
description: "A practical guide to Qdrant: collections, points, embeddings, payload filters, semantic search, and how it compares with PostgreSQL."
slug: getting-to-know-qdrant
lang: en
translationKey: qdrant-vector-search
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags: [Qdrant, Vector Database, Semantic Search, RAG, Python]
author: Ivo Mahendra
seoTitle: "Getting to Know Qdrant for Vector Search and RAG"
seoDescription: "Learn Qdrant concepts, a runnable Python example, metadata filtering, retrieval evaluation, and when to choose Qdrant."
---
# Qdrant: Vector Database, Filtering, and Retrieval for RAG

A vector database helps an application find document passages based on embedding similarity. In RAG, this matters when a user's wording differs from the source document. But vector search alone is not enough: applications also need metadata, access boundaries, quality measurement, and data operations.

## What is Qdrant?

[Qdrant](https://qdrant.tech/) is a vector search engine and database for storing and searching vectors. Its data unit is a point, which can contain an ID, one or more vectors, and a payload. Payloads hold metadata such as document source, category, language, or tenant.

A collection groups points under vector configuration such as dimensions and distance metric. Qdrant supports dense vectors, sparse vectors, named vectors, filtering, and hybrid retrieval. Feature details may vary by version and deployment mode, so use the documentation for the version you run.

## When is Qdrant useful?

Consider Qdrant when:
- Semantic search is a core application function.
- Dataset size and retrieval traffic grow enough to justify scaling search separately.
- Metadata filtering is an important part of queries.
- The application needs dense and sparse retrieval or multiple vectors per point.
- The team wants to separate vector-search operations from its transactional database.

Qdrant is not an LLM replacement. It stores and searches data representations; the application remains responsible for embeddings, prompt construction, answer generation, and source validation.

## Running Qdrant locally

For an experiment, run a local container. Persist data in a volume and do not expose the service publicly without authentication and appropriate security configuration.

~~~bash
docker run --rm -p 6333:6333 -p 6334:6334 \
  -v "$PWD/qdrant_storage:/qdrant/storage" \
  qdrant/qdrant
~~~

Install the Python client:

~~~bash
pip install -U qdrant-client sentence-transformers
~~~

## A semantic-search implementation

This example uses Sentence Transformers for embeddings and Qdrant local in-memory mode. It is intentionally simple and can run without a separate server; data disappears when the process exits.

~~~python
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient, models

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
documents = [
    {"id": 1, "text": "Ollama runs AI models locally.", "source": "ollama"},
    {"id": 2, "text": "PostgreSQL is a relational database.", "source": "database"},
    {"id": 3, "text": "Embeddings represent text as vectors.", "source": "rag"},
]

vectors = encoder.encode(
    [item["text"] for item in documents],
    normalize_embeddings=True,
)

client = QdrantClient(":memory:")
client.create_collection(
    collection_name="knowledge",
    vectors_config=models.VectorParams(
        size=encoder.get_sentence_embedding_dimension(),
        distance=models.Distance.COSINE,
    ),
)

client.upload_points(
    collection_name="knowledge",
    points=[
        models.PointStruct(
            id=item["id"],
            vector=vector.tolist(),
            payload={"text": item["text"], "source": item["source"]},
        )
        for item, vector in zip(documents, vectors)
    ],
)

query_vector = encoder.encode(
    "How can I find information about local AI models?",
    normalize_embeddings=True,
).tolist()

hits = client.query_points(
    collection_name="knowledge",
    query=query_vector,
    limit=3,
).points

for hit in hits:
    print(hit.score, hit.payload)
~~~

For persistent storage, use a Qdrant server and initialize the client with the service URL. Check the client documentation because APIs may change between releases.

## Collections, payloads, and filtering

Payloads let applications filter results using attributes that may not be captured by embeddings. For example, a user may only be allowed to search documents belonging to their organization. Create payload indexes for fields frequently used in filters to improve search efficiency.

Do not treat metadata filtering as a replacement for application authorization. User identity and access rights must be validated by the backend; never trust a tenant_id supplied by a client without verification.

## How to evaluate Qdrant

Test it with the same corpus, embedding model, and queries as your baseline. Record:
- Recall@k and precision@k using relevance labels.
- p50/p95 latency under realistic load.
- Ingestion and re-indexing time.
- RAM, CPU, and disk use.
- The impact of metadata filters and payload size.
- Backup, restore, and upgrade procedures.

Do not compare similarity scores across models as a measure of truth. Preserve document provenance and assess publisher credibility separately from retrieval relevance.

## Qdrant compared with our project stack

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) currently uses PostgreSQL/pgvector for vector search and full-text search, then combines results with Reciprocal Rank Fusion (RRF). Qdrant is not currently a component of that project. The repository is therefore a real baseline for comparing requirements, not evidence that a Qdrant migration has already happened.

For additional experiments, [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) contains knowledge ingestion, embeddings, hybrid retrieval, vector-store components, and tests. Inspect the actual implementation before adapting it.

## Strengths, limitations, and alternatives

**Strengths:** a focus on vector search, payload filtering, dense/sparse vector support, and client APIs across languages.

**Limitations:** it adds a service that must be monitored, secured, backed up, and upgraded. The team must also design synchronization with its primary database.

If relational data and vector search needs are still modest, PostgreSQL with pgvector may reduce the number of components. If large-scale retrieval and vector-specific operations are central requirements, Qdrant is worth benchmarking. Choose based on measurements and operational workload, not feature count alone.

## References

- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant local quickstart](https://qdrant.tech/documentation/quickstart/)
- [Qdrant filtering](https://qdrant.tech/documentation/search/filtering/)
- [Qdrant hybrid queries](https://qdrant.tech/documentation/search/hybrid-queries/)
- [Qdrant GitHub repository](https://github.com/qdrant/qdrant)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
