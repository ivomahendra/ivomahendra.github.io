---
title: "ChromaDB: A Practical Vector Database for RAG Experiments"
description: "Evaluating ChromaDB for embedding storage and semantic search, compared with PostgreSQL and pgvector."
slug: getting-to-know-chromadb
lang: en
translationKey: chromadb-vector-store
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [ChromaDB, Vector Database, Embeddings, RAG, Python]
author: Ivo Mahendra
seoTitle: "ChromaDB: A Practical Vector Database for RAG Experiments"
seoDescription: "Evaluating ChromaDB for embedding storage and semantic search, compared with PostgreSQL and pgvector."
---
# ChromaDB: A Practical Vector Database for RAG Experiments

When building RAG, an early decision is where embeddings should be stored and how retrieval should work. Options include a dedicated vector database, a relational database extension, or a local index for experiments.

## What is ChromaDB?

[Chroma](https://docs.trychroma.com/) is an open-source database for embeddings and vector search. We can store documents, embeddings, and metadata in collections, then query them to find relevant items.

Chroma can serve as the storage and retrieval layer. It does not replace the generative model; the application still needs to send retrieved context to an LLM.

## Trying it locally

~~~bash
pip install chromadb
~~~

~~~python
import chromadb

client = chromadb.PersistentClient(path="./chroma_data")
collection = client.get_or_create_collection("knowledge")

collection.add(
    ids=["doc-1", "doc-2"],
    documents=[
        "Ollama runs AI models locally.",
        "PostgreSQL is a relational database.",
    ],
)

result = collection.query(
    query_texts=["How can I run an AI model on my own computer?"],
    n_results=2,
)

print(result["documents"])
~~~

This example uses Chroma's configured default embedding function. For a real application, understand which embedding model is active and keep query and document embeddings consistent.

## ChromaDB compared with pgvector

In Telegram RAG Assistant v2, PostgreSQL/pgvector is already part of our embedding-storage design. The important question is not simply whether Chroma is easy to use, but whether it offers enough benefit over the database we already have.

Chroma can be practical for focused vector-search prototypes. PostgreSQL/pgvector integrates with relational data, transactions, SQL, and an application's existing database infrastructure. Running two databases adds backup, monitoring, deployment, and data-consistency responsibilities.

## What should be tested?

Compare top-k retrieval quality, metadata filtering, indexing time, query latency, persistence, backup, and operational simplicity. Use the same documents, embedding model, and questions. Document update patterns matter too: frequently changing data differs from a mostly static collection.

## The vector store used by our project

This project uses PostgreSQL with the pgvector extension for vector storage, not ChromaDB. We also combine vector search with PostgreSQL full-text search through RRF. ChromaDB is an interesting dedicated vector-store alternative, but it is not a dependency or service in our Telegram system.

## Conclusion

ChromaDB is worth considering for experiments and applications with straightforward vector-store needs. For our project, pgvector remains the baseline. A migration should be supported by measurements rather than technology preference.

## References
- [Chroma documentation](https://docs.trychroma.com/)
- [Chroma GitHub repository](https://github.com/chroma-core/chroma)
- [Chroma query and get](https://docs.trychroma.com/docs/querying-collections/query-and-get)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Check API, persistence, and embedding functions against the Chroma version in use.*