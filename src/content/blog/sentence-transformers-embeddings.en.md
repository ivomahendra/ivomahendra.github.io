---
title: "Sentence Transformers: Embeddings for Semantic Search and RAG"
description: "A practical guide to Sentence Transformers: embedding concepts, model selection, semantic search, evaluation, and when to use it for RAG."
slug: getting-to-know-sentence-transformers
lang: en
translationKey: sentence-transformers-embeddings
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags: [Sentence Transformers, Embeddings, Semantic Search, Python, RAG]
author: Ivo Mahendra
seoTitle: "Sentence Transformers for Embeddings and Semantic Search"
seoDescription: "Learn text embeddings with Sentence Transformers, a Python semantic-search example, model evaluation, and when to choose it for RAG."
---
# Sentence Transformers: Embeddings for Semantic Search and RAG

Keyword search works well when users use the same terms as the source documents. But a question such as “how can I run an AI model without internet?” may need to find a document that says “local LLM inference.” Semantic search helps bridge that wording gap.

This article covers Sentence Transformers from an implementation perspective: embedding concepts, model usage, a search example, evaluation, and when the library is a good fit.

## What is Sentence Transformers?

[Sentence Transformers](https://www.sbert.net/) is a Python library for generating text embeddings and comparing semantic similarity. An embedding converts a sentence or document passage into a numeric vector. Text with related meanings is expected to be close in vector space.

In RAG, embeddings are generated for document chunks during indexing. A user query is embedded as well. The system searches for nearby document vectors and passes the retrieved passages to an LLM.

An embedding model does not answer the question. Its job is to represent text so that meaning-based retrieval is possible.

## Use cases and when it helps

Sentence Transformers is useful for:
- Semantic search over documentation, FAQs, and knowledge bases.
- Initial retrieval for RAG applications.
- Text deduplication and similarity search.
- Sentence clustering.
- Reranking with cross-encoder models available in its ecosystem.

Choose a model based on language, domain, input-length limits, license, model size, memory requirements, and latency. A small model may be faster, but not necessarily more relevant for Indonesian text or a specialized technical corpus.

## Installation and a semantic-search example

Create a virtual environment and install the library:

~~~bash
python -m venv .venv
source .venv/bin/activate
pip install -U sentence-transformers
~~~

The following example embeds several documents and ranks them by cosine similarity:

~~~python
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

documents = [
    "Ollama runs language models locally.",
    "PostgreSQL is a relational database system.",
    "Embeddings turn text into vector representations.",
]
query = "How can I search documents by sentence meaning?"

doc_vectors = model.encode(documents, normalize_embeddings=True)
query_vector = model.encode([query], normalize_embeddings=True)

scores = cos_sim(query_vector, doc_vectors)[0]
ranked = sorted(
    zip(documents, scores.tolist()),
    key=lambda item: item[1],
    reverse=True,
)

for text, score in ranked:
    print(f"{score:.4f} | {text}")
~~~

The model name is only an example for demonstration. Before using a model with real data, inspect its model card, license, supported languages, and input limits. For production retrieval, use a query set that reflects actual user needs.

## Using embeddings in RAG

A simple workflow is:

1. Extract text from source documents.
2. Split text into chunks with suitable size and overlap.
3. Embed each chunk.
4. Store embeddings alongside text and source metadata.
5. Embed each incoming query with the same model.
6. Retrieve top-k chunks and assemble the LLM context.
7. Record the sources used so answers remain traceable.

Use the same embedding model for indexing and queries. If the model changes, re-embed all documents in the affected index. Do not mix vectors from incompatible models or embedding spaces.

## A real implementation from our projects

In [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), embeddings are generated through Ollama using qwen3-embedding:0.6b and stored in PostgreSQL/pgvector. Therefore, that project is not a Sentence Transformers implementation. It is a real example of local embedding integration, vector-dimension consistency, indexing, and retrieval.

Another relevant project is [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant), which contains knowledge ingestion, embeddings, hybrid search, vector-store components, and tests. Inspect the repository before adapting code; its structure and dependencies may change.

Ollama's official documentation describes the /api/embed endpoint and recommends using the same model for documents and queries: [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings).

## How to evaluate an embedding model

Do not choose a model just because one cosine score looks high. Prepare a set of queries and relevant documents, then measure:
- Recall@k: do relevant documents appear in the top results?
- Precision@k: how many top results are actually relevant?
- MRR or nDCG: how early does the most relevant document appear?
- Latency and RAM/CPU usage.
- Quality for Indonesian, technical terms, abbreviations, and long queries.

Similarity measures representation proximity, not whether a document is true or its source is credible. Assess retrieval relevance and source credibility separately.

## Strengths, limitations, and alternatives

**Strengths:** a straightforward Python API, broad model choices, local execution, and no lock-in to one vector database.

**Limitations:** models still need RAM/CPU or an accelerator; quality depends on data and model; model selection and chunking require testing. Downloaded models also have their own licenses and storage requirements.

Alternatives include Ollama embeddings for an integrated local workflow, hosted embedding APIs to reduce local compute, or other embedding models optimized for a language or domain.

## When should you choose Sentence Transformers?

Choose Sentence Transformers when a Python application needs direct control over embedding-model selection, batch processing, and retrieval experiments; when data must be processed locally; or when embeddings should work with a vector store of your choice.

If the goal is simply to try semantic search and a model is already available through Ollama, Ollama's embedding endpoint may be simpler. The best choice comes from benchmarks on your own data, not framework popularity.

## References

- [Sentence Transformers documentation](https://www.sbert.net/)
- [Pretrained models](https://www.sbert.net/docs/sentence_transformer/pretrained_models.html)
- [Semantic search guide](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
