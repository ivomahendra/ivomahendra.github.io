---
title: "Haystack: Building Modular RAG Pipelines"
description: "An introduction to Haystack for composing retrieval and generation components, compared with the needs of a Telegram RAG pipeline."
slug: getting-to-know-haystack
lang: en
translationKey: haystack-modular-rag-pipelines
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Haystack, RAG, Search, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "Haystack: Building Modular RAG Pipelines"
seoDescription: "An introduction to Haystack for composing retrieval and generation components, compared with the needs of a Telegram RAG pipeline."
---
# Haystack: Building Modular RAG Pipelines

RAG looks simple in a diagram: documents go in, the system retrieves context, and a model answers. During implementation, every part contains decisions. How should documents be parsed? How should chunks be created? Which retriever should be used? How should results reach the model?

## What is Haystack?

[Haystack](https://haystack.deepset.ai/) is an open-source framework for building search and LLM applications. Components such as document converters, preprocessors, retrievers, rankers, prompt builders, and generators can be connected into pipelines.

This modular approach makes individual parts replaceable and testable. That matters because RAG quality is not determined by one component alone.

## A pipeline as a contract

A good pipeline has clear input and output boundaries. A retriever accepts a query and returns documents. A ranker orders results. A prompt builder assembles context. A generator produces an answer.

When the final result is poor, this structure helps isolate the problem: were documents not indexed, was retrieval irrelevant, was ranking incorrect, or did the model fail to follow context?

## Connection to our project

In [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), PostgreSQL/pgvector is part of embedding storage, while Ollama handles local models. The system also includes memory and web research.

Haystack could be evaluated as an alternative for orchestrating retrieval and generation. But integration with PostgreSQL/pgvector, metadata, filtering, and document lifecycle must be tested. I would not replace the database layer just to adopt a framework.

A fair comparison uses the same documents and questions, then measures retrieval recall, result relevance, latency, and maintainability.

## A starting example

~~~python
from haystack import Pipeline
from haystack.components.builders import PromptBuilder

prompt = PromptBuilder(
    template="Context: {{ documents }}\nQuestion: {{ question }}"
)

pipeline = Pipeline()
pipeline.add_component("prompt_builder", prompt)
~~~

This only shows one component. A complete pipeline needs a retriever and generator, with each output connected appropriately. Integration APIs must match the Haystack version in use.

## Strengths and limitations

Haystack stands out for pipeline composition and separation of responsibilities. This is useful for RAG experiments with multiple retrieval strategies. The trade-off is that developers must understand its component ecosystem and maintain version compatibility. Ordinary Python functions may be lighter for small applications. The framework does not guarantee accurate retrieval by itself.

## Our project's RAG status

We have built our own RAG pipeline: documents are chunked, embeddings are generated through Ollama, and data is stored and searched in PostgreSQL with pgvector. Retrieval combines vector search and full-text search using Reciprocal Rank Fusion (RRF). Haystack is not used; this article compares a framework-based approach with the Python pipeline we currently maintain.

## Our project's RAG status

We have built our own RAG pipeline: documents are chunked, embeddings are generated through Ollama, and data is stored and searched in PostgreSQL with pgvector. Retrieval combines vector search and full-text search using Reciprocal Rank Fusion (RRF). Haystack is not used; this article compares a framework-based approach with the Python pipeline we currently maintain.

## Conclusion

I see Haystack as a candidate for building and comparing RAG pipelines modularly. For our project, adoption makes sense only if it improves testability without reducing control over the database and existing workflow.

## References
- [Haystack documentation](https://docs.haystack.deepset.ai/)
- [Haystack GitHub repository](https://github.com/deepset-ai/haystack)
- [Haystack tutorials](https://haystack.deepset.ai/tutorials)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Verify APIs and integrations against the Haystack version in use.*