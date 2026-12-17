---
title: "Ragas: Evaluating RAG Beyond Answers That Look Good"
description: "An introduction to Ragas for evaluating retrieval and generation in RAG systems, including the limits of automated metrics."
slug: getting-to-know-ragas
lang: en
translationKey: ragas-rag-evaluation
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Ragas, RAG Evaluation, LLM Evaluation, Testing, AI Engineering]
author: Ivo Mahendra
seoTitle: "Ragas: Evaluating RAG Beyond Answers That Look Good"
seoDescription: "An introduction to Ragas for evaluating retrieval and generation in RAG systems, including the limits of automated metrics."
---
# Ragas: Evaluating RAG Beyond Answers That Look Good

One trap in chatbot development is judging quality from a few conversations that happen to work. The answer sounds convincing and looks well formatted, so we assume the system is good. But retrieved documents may not be relevant, and claims may not be supported by sources.

## What is Ragas?

[Ragas](https://docs.ragas.io/) is an open-source framework for evaluating RAG pipelines and LLM applications. Its metrics can help inspect context relevance, answer faithfulness to context, and answer relevance to a question. Metric names and availability can change between releases, so read the definitions for the version in use.

## Why is RAG evaluation different?

RAG has at least two parts. First, retrieval: did the system find the right documents? Second, generation: did the model use the context correctly?

An answer that happens to be correct does not necessarily come from good retrieval. Relevant retrieval does not guarantee an accurate answer either. Evaluation should separate these stages.

## Connection to our project

In Telegram RAG Assistant v2, we want answers based on retrieval and research to have traceable sources. I also want to distinguish search relevance from source credibility. Ragas can evaluate some aspects of RAG quality, but it cannot decide whether a website is trustworthy.

We need a dataset containing questions, contexts or reference documents, and reference answers where appropriate. It should include available, missing, ambiguous, and contradictory information.

## A conceptual evaluation workflow

~~~python
# Pseudocode: adapt the API to the Ragas version in use.
samples = [
    {
        "question": "What is a vector database?",
        "contexts": ["A vector database stores and searches embeddings."],
        "answer": "A vector database is used to store and search embeddings.",
    }
]

# Run an evaluator with suitable metrics,
# then review results alongside manual checks.
~~~

I have intentionally used pseudocode because Ragas APIs and dataset schemas evolve. The official documentation for the selected version should guide implementation.

## Metrics are not absolute truth

Automated metrics help compare changes, but LLM-based judges can be wrong, biased, or inconsistent. A high score does not prove every answer is correct. I would combine automated evaluation with manual review, regression tests, and failure-case analysis.

For applications that display sources, URL validation, dates, and publisher quality still need separate checks.

## RAG evaluation: what we have and what we do not

Our project has automated pytest tests for selected code paths, but it does not use Ragas and does not yet have a validated end-to-end RAG benchmark. We need to distinguish retrieval quality, answer faithfulness to context, and source credibility. Ragas can be evaluated once we have a question dataset and a manual-review baseline.

## Conclusion

Ragas reminds us that RAG must be tested as a system, not judged by one output. For Telegram RAG Assistant v2, retrieval and faithfulness evaluation can be part of stabilization before adding another framework.

## References
- [Ragas documentation](https://docs.ragas.io/)
- [Ragas GitHub repository](https://github.com/vibrantlabsai/ragas)
- [Ragas metrics](https://docs.ragas.io/en/stable/concepts/metrics/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Verify metric names and APIs against the Ragas version in use.*