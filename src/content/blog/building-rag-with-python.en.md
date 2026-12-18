---
title: "Building a RAG System with Python, Ollama, and FastAPI"
description: "Build a small RAG application from document ingestion and embeddings to retrieval and a FastAPI endpoint using local Ollama models."
slug: building-a-rag-system-with-python
lang: en
translationKey: building-rag-with-python
pubDate: 2026-12-18
draft: true
category: Artificial Intelligence
tags: [RAG, Python, Ollama, FastAPI, Embeddings, LLM]
author: Ivo Mahendra
seoTitle: "Build RAG with Python, Ollama, and FastAPI"
seoDescription: "Learn the RAG architecture and build a document Q&A API using Python, Ollama embeddings, and FastAPI."
---
# Building a RAG System with Python, Ollama, and FastAPI

A language model can answer many questions, but its knowledge does not automatically include private documents, internal documentation, or recent information. Retrieval-Augmented Generation (RAG) addresses part of this problem by retrieving context from a data source before asking the model to compose an answer.

This article builds a small RAG example with Python, Ollama, and FastAPI. The goal is to understand the end-to-end flow before building a production system.

## What is RAG?

RAG combines two stages:

1. **Retrieval:** find document passages relevant to a question.
2. **Generation:** provide those passages as context to an LLM so it can compose an answer.

A typical flow is documents → parsing → chunking → embeddings → storage → retrieval → prompt → answer. RAG does not automatically make answers correct. Results still depend on document quality, retrieval, the model, and instructions.

## RAG use cases

RAG is useful for documentation chatbots, knowledge-base search, Q&A over company files, technical assistance based on manuals, and applications that need to show answer sources. RAG is not the right choice when ordinary search or a direct SQL query can solve the task; adding an LLM may only increase latency and complexity.

## Prerequisites

Make sure Python and Ollama are running. Pull chat and embedding models suitable for your machine:

~~~bash
ollama pull qwen3:4b-instruct
ollama pull qwen3-embedding:0.6b
~~~

Create a project and install dependencies:

~~~bash
mkdir python-rag-demo && cd python-rag-demo
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn ollama numpy
~~~

These model names follow an example local setup; adjust them to models available on your machine. Use the same embedding model for indexing and queries.

## A minimal RAG example with FastAPI

Create main.py:

~~~python
import os

import numpy as np
import ollama
from fastapi import FastAPI
from pydantic import BaseModel

CHAT_MODEL = os.getenv("CHAT_MODEL", "qwen3:4b")
EMBED_MODEL = os.getenv("EMBED_MODEL", "qwen3-embedding:0.6b")

documents = [
    {
        "id": "ollama",
        "text": "Ollama helps run language and embedding models locally.",
        "source": "ollama-notes",
    },
    {
        "id": "postgres",
        "text": "PostgreSQL is a relational database that supports SQL and extensions.",
        "source": "database-notes",
    },
    {
        "id": "rag",
        "text": "RAG retrieves context from external sources before an LLM generates an answer.",
        "source": "rag-notes",
    },
]

def embed(text: str) -> np.ndarray:
    result = ollama.embed(model=EMBED_MODEL, input=text)
    vector = np.asarray(result["embeddings"][0], dtype=np.float32)
    norm = np.linalg.norm(vector)
    return vector / norm if norm else vector

# Demo: embeddings are kept in memory. A real system needs persistent storage.
for document in documents:
    document["vector"] = embed(document["text"])

app = FastAPI(title="Minimal RAG API")

class Question(BaseModel):
    question: str

@app.post("/ask")
def ask(payload: Question):
    query_vector = embed(payload.question)

    ranked = sorted(
        documents,
        key=lambda item: float(np.dot(query_vector, item["vector"])),
        reverse=True,
    )
    selected = ranked[:2]

    context = "\n\n".join(
        f"Source: {item['source']}\n{item['text']}"
        for item in selected
    )

    response = ollama.chat(
        model=CHAT_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "Answer only from the context. If the context is insufficient, "
                    "say the information is unavailable. Do not invent sources."
                ),
            },
            {
                "role": "user",
                "content": f"Context:\n{context}\n\nQuestion: {payload.question}",
            },
        ],
    )

    return {
        "answer": response["message"]["content"],
        "sources": [item["source"] for item in selected],
    }
~~~

Run the API:

~~~bash
uvicorn main:app --reload
~~~

Send a question:

~~~bash
curl -X POST http://127.0.0.1:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"What is RAG used for?"}'
~~~

This example demonstrates the basic flow, but intentionally omits file parsing, chunking, persistent storage, authentication, request limits, and evaluation. The endpoint is synchronous to keep the explanation simple.

## From demo to a real application

For a more serious system, add:
- Parsers for PDF, HTML, Markdown, and other formats.
- Chunking with page, title, and source metadata.
- Persistent vector storage such as PostgreSQL/pgvector or Qdrant.
- Hybrid retrieval and reranking when benchmarks show a benefit.
- Timeouts, bounded retries, input validation, logging, and access controls.
- Evaluation datasets for retrieval and answers.
- Source, date, license, and publisher-credibility management.

Do not send entire documents in the prompt. Retrieve only the context needed and keep the context size within the model's capabilities.

## How this relates to our projects

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) is a real project using Python, Ollama, PostgreSQL/pgvector, vector and full-text retrieval, and RRF. Its repository can be used to inspect module separation, configuration, migrations, and tests. Its implementation is more complete than the single-file demo in this article.

[Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) is also relevant for learning about knowledge ingestion, embeddings, hybrid search, and tests.

## When should you choose RAG?

Choose RAG when answers need to be grounded in an updateable document collection and users need source references. For structured data, a direct database query may be better. For general knowledge, a model without retrieval may be enough. For high-precision or high-risk information, RAG needs additional validation and human review.

## Limitations and what to test

RAG can fail because documents are incomplete, chunks are cut poorly, embeddings do not fit the language, retrieval is wrong, or the model ignores context. Test questions whose answers are available, unavailable, ambiguous, and contradictory. Measure retrieval separately from answer quality. Retrieval relevance is not proof of source credibility.

## References

- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Ollama API](https://docs.ollama.com/api)
- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [pgvector](https://github.com/pgvector/pgvector)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)

*Status: draft for review. Run the code with the dependency and model versions you intend to publish.*
