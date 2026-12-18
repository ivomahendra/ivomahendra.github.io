---
title: "Hybrid Search: Combining Dense Retrieval and BM25"
description: "Build hybrid search with embeddings, BM25, and Reciprocal Rank Fusion to improve retrieval in RAG applications."
slug: hybrid-search-with-bm25-and-dense-retrieval
lang: en
translationKey: hybrid-search-dense-sparse-retrieval
pubDate: 2026-12-18
draft: true
category: Artificial Intelligence
tags: [Hybrid Search, BM25, Dense Retrieval, Sparse Retrieval, RAG, Qdrant, PostgreSQL]
author: Ivo Mahendra
seoTitle: "Hybrid Search with Dense Retrieval, BM25, and RRF"
seoDescription: "Learn dense and sparse retrieval, a BM25 and cosine-search example, and how to combine rankings with RRF."
---
# Hybrid Search: Combining Dense Retrieval and BM25

Semantic search can find documents with similar meanings even when their wording differs. However, semantic search may be less reliable for error codes, product names, version numbers, identifiers, or terms that must match exactly. Lexical search has the opposite weakness: it can miss documents that use synonyms.

Hybrid search combines both approaches so the system does not depend on a single retrieval signal.

## Dense and sparse retrieval

**Dense retrieval** converts queries and documents into dense embeddings. Vector proximity is used to find similar meanings. This helps when wording differs but intent is similar.

**Sparse retrieval** represents text with features where most values are zero. Lexical methods such as BM25 score term matches using term frequency and collection statistics. This helps with technical terms, names, and rare words.

The two approaches complement each other, but their raw score scales are not automatically comparable.

## When is hybrid search useful?

Use hybrid search when user queries may contain both concepts and identifiers, such as model names, library versions, error codes, API names, or configuration snippets. For a small corpus with consistent language, lexical-only or dense-only search may be enough. Measure the benefit before adding complexity.

## A Python example with BM25 and dense retrieval

Install dependencies:

~~~bash
pip install -U rank-bm25 ollama numpy
~~~

This example uses BM25 from rank-bm25 and Ollama embeddings. It computes rankings separately and combines their positions with Reciprocal Rank Fusion (RRF).

~~~python
import numpy as np
import ollama
from rank_bm25 import BM25Okapi

documents = [
    "Ollama runs language models locally.",
    "PostgreSQL uses SQL to manage relational data.",
    "Qwen3 embedding creates vectors for semantic search.",
    "HTTP 429 errors indicate rate limiting.",
]

tokenized = [text.lower().split() for text in documents]
bm25 = BM25Okapi(tokenized)

query = "HTTP 429 error from an API"
lexical_scores = bm25.get_scores(query.lower().split())
lexical_order = np.argsort(lexical_scores)[::-1].tolist()

def embed(text: str) -> np.ndarray:
    result = ollama.embed(
        model="qwen3-embedding:0.6b",
        input=text,
    )
    vector = np.asarray(result["embeddings"][0], dtype=np.float32)
    norm = np.linalg.norm(vector)
    return vector / norm if norm else vector

doc_vectors = [embed(text) for text in documents]
query_vector = embed(query)
dense_scores = [float(np.dot(query_vector, vector)) for vector in doc_vectors]
dense_order = np.argsort(dense_scores)[::-1].tolist()

def rrf(rankings, k=60):
    fused = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(fused, key=fused.get, reverse=True)

for doc_id in rrf([lexical_order, dense_order]):
    print(doc_id, documents[doc_id])
~~~

This is an educational demonstration, not a benchmark. Simple split-based tokenization does not handle stemming, mixed languages, or code well. For production, use a tokenizer and BM25 configuration suited to the corpus. The example also embeds every document at program startup; a real system should index once and persist vectors.

## Why use Reciprocal Rank Fusion?

BM25 and cosine similarity scores have different scales. Adding raw scores without normalization may let one retriever dominate. RRF combines document positions across ranked lists:

~~~text
RRF(document) = sum(1 / (k + rank))
~~~

A document that appears near the top of multiple lists receives a higher fused score. Parameter k controls how quickly rank contributions decay. RRF is simple and does not require score calibration, but it still needs evaluation against relevance labels.

## Hybrid search with Qdrant and PostgreSQL

Qdrant supports hybrid query patterns that combine dense and sparse vectors with fusion. Its official documentation includes a hybrid-search tutorial. PostgreSQL can also combine pgvector with full-text search. Note that PostgreSQL full-text ranking is not automatically BM25; understand the algorithm in use before calling it BM25.

In [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), vector retrieval and PostgreSQL full-text search are combined with RRF. This is an existing hybrid-retrieval implementation in our own project. [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) can also be inspected for hybrid-search components and tests.

## Evaluating hybrid retrieval

Compare three baselines on the same queries and corpus:
1. Dense retrieval only.
2. Lexical/BM25 retrieval only.
3. Hybrid retrieval with a fusion method.

Use Recall@k, Precision@k, MRR or nDCG, and p50/p95 latency. Create query groups: conceptual questions, exact terms, identifiers, error codes, and mixed Indonesian-English queries. Inspect irrelevant results and important documents that were missed.

Do not measure only the number of results. What matters is whether relevant documents appear in positions that help the application answer the question.

## Strengths, limitations, and when to choose it

**Strengths:** dense retrieval helps with synonyms and meaning; lexical retrieval is strong on exact terms; fusion combines complementary signals.

**Limitations:** two retrievers increase indexing, query, storage, and debugging costs. Quality depends on tokenization, embedding models, chunking, and fusion parameters.

Choose hybrid search when user queries vary and a baseline shows that one method frequently misses important results. If dense or lexical search already meets requirements at lower latency, do not add components just because the architecture looks more sophisticated.

## References

- [Qdrant hybrid search](https://qdrant.tech/documentation/search/hybrid-queries/)
- [Qdrant hybrid search tutorial](https://qdrant.tech/documentation/beginner-tutorials/hybrid-search-fastembed/)
- [pgvector hybrid search](https://github.com/pgvector/pgvector#hybrid-search)
- [rank-bm25](https://github.com/dorianbrown/rank_bm25)
- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)

*Status: draft for review. Benchmark retrieval on your own corpus before concluding that hybrid search is better.*
