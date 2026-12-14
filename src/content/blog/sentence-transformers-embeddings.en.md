---
title: "Sentence Transformers: Embeddings for Semantic Search"
description: "An introduction to Sentence Transformers for generating text embeddings and building semantic search for RAG systems."
slug: getting-to-know-sentence-transformers
lang: en
translationKey: sentence-transformers-embeddings
pubDate: 2026-12-14
draft: true
category: Artificial Intelligence
tags: [Sentence Transformers, Embeddings, Semantic Search, Python, RAG]
author: Ivo Mahendra
seoTitle: "Sentence Transformers: Embeddings for Semantic Search"
seoDescription: "An introduction to Sentence Transformers for generating text embeddings and building semantic search for RAG systems."
---
# Sentence Transformers: Embeddings for Semantic Search

Keyword search has its place. But when a user asks something with wording different from the source document, literal matching may miss relevant information. This is where embeddings and semantic search become important.

## What is Sentence Transformers?

[Sentence Transformers](https://www.sbert.net/) is a library for generating embeddings of sentences, paragraphs, and text. An embedding represents text as a numeric vector. Text with similar meaning is expected to have nearby representations in vector space.

In RAG, embeddings are created for document chunks and user questions. The system then searches for document vectors closest to the query vector.

## A simple example

~~~bash
pip install -U sentence-transformers
~~~

~~~python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
sentences = [
    "Ollama runs language models locally.",
    "PostgreSQL can store relational data.",
    "Local inference runs a language model on your machine.",
]

embeddings = model.encode(sentences, normalize_embeddings=True)
print(embeddings.shape)
~~~

This model is an example, not a universal recommendation. For Indonesian corpora, evaluate multilingual or language- and domain-appropriate models.

## How it relates to our project

Telegram RAG Assistant v2 uses PostgreSQL/pgvector as part of embedding storage and search. Therefore, embedding-model selection is an important decision.

Changing the embedding model is not just changing a model name. Documents need to be re-embedded so queries and documents occupy the same vector space. Vector dimensions, metadata, batch processing, and indexing time also matter.

I would evaluate models using a dataset of questions and documents representative of real usage. Measure whether relevant documents appear in top-k results rather than comparing similarity scores from a few invented sentences.

## Strengths and limitations

The library provides many models and a relatively straightforward API. It can run locally and integrate with different vector stores. However, retrieval quality depends on the model and data. Similarity is not a measure of truth or source credibility. Input length, memory requirements, chunking, and metadata still matter.

## Conclusion

Embeddings are an important RAG component even though users rarely see them. Sentence Transformers provides tools for experimentation, but the final choice should be based on retrieval evaluation using our own data.

## References
- [Sentence Transformers documentation](https://www.sbert.net/)
- [Pretrained models](https://www.sbert.net/docs/sentence_transformer/pretrained_models.html)
- [Semantic search example](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Verify model, license, and embedding dimensions before using a model in a production index.*