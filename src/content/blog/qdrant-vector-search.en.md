---
title: "Qdrant: Vector Search with Metadata Filtering"
description: "An introduction to Qdrant as a vector database for semantic search, payload filtering, and retrieval in RAG applications."
slug: getting-to-know-qdrant
lang: en
translationKey: qdrant-vector-search
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Qdrant, Vector Database, Semantic Search, RAG, Python]
author: Ivo Mahendra
seoTitle: "Qdrant: Vector Search with Metadata Filtering"
seoDescription: "An introduction to Qdrant as a vector database for semantic search, payload filtering, and retrieval in RAG applications."
---
# Qdrant: Vector Search with Metadata Filtering

A vector database is often an invisible part of a RAG application. The system must store embeddings, find nearest neighbors, apply metadata filters, and return the right document passages.

## What is Qdrant?

[Qdrant](https://qdrant.tech/) is a vector database and search engine for storing and searching vector-based data. Data is stored as points containing a vector and a payload. Payloads can hold metadata such as document source, category, or tenant identity.

Combining vector search with filtering is useful when results must be restricted to selected documents, such as a collection or access scope.

## Running Qdrant

Qdrant supports several deployment options, including Docker. A local example:

~~~bash
docker run -p 6333:6333 -p 6334:6334 \
  -v "$(pwd)/qdrant_storage:/qdrant/storage" \
  qdrant/qdrant
~~~

For real deployments, do not expose the API without appropriate access controls and network configuration.

## Collections and points

A collection groups vectors with a configuration that includes dimensions and distance metrics. A point stores a vector and payload. During search, an application sends a query vector and may include payload filters.

Dimensions must match the embedding model. Changing models usually requires rebuilding vectors so representations remain compatible.

## Compared with PostgreSQL/pgvector

Telegram RAG Assistant v2 uses PostgreSQL/pgvector in its retrieval design. Qdrant could be an alternative when vector search and filtering become a primary concern.

PostgreSQL integrates with relational data and SQL. Qdrant separates vector search into a dedicated service that can be optimized independently, but it adds infrastructure. The choice should be tested with the same data size, filters, concurrency, and embedding model.

## What should be measured?

I would measure recall@k, precision@k when relevance labels exist, latency, throughput, filtering, indexing time, and resource use. Similarity is not a source-credibility score. The system still needs document provenance and separate source-quality assessment.

## Qdrant compared with our current stack

Vector search currently runs in PostgreSQL/pgvector, alongside full-text search with results combined through RRF. We have not installed or used Qdrant. This discussion is an evaluation of an alternative in terms of operational needs, performance, backups, and added complexity—not a migration we have already made.

## Conclusion

Qdrant is interesting when vector retrieval needs to operate as a dedicated service. For our project, PostgreSQL/pgvector remains the baseline. Qdrant should be selected only if tests show benefits worth the added complexity.

## References
- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant GitHub repository](https://github.com/qdrant/qdrant)
- [Qdrant filtering](https://qdrant.tech/documentation/concepts/filtering/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Review deployment and security documentation before running a public service.*