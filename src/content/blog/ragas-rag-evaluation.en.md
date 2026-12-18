---
title: "Reranking and RAG Evaluation: Measuring Retrieval, Not Just Answers"
description: "A practical guide to RAG reranking and evaluation with cross-encoders and Ragas: concepts, example workflows, metrics, and evaluation limits."
slug: getting-to-know-ragas
lang: en
translationKey: ragas-rag-evaluation
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags: [Ragas, Reranking, RAG Evaluation, LLM Evaluation, Testing, AI Engineering]
author: Ivo Mahendra
seoTitle: "Reranking and RAG Evaluation with Ragas"
seoDescription: "Learn reranking, cross-encoders, RAG evaluation metrics, a Ragas workflow, and how to assess retrieval quality separately."
---
# Reranking and RAG Evaluation: Measuring Retrieval, Not Just Answers

A chatbot can produce a convincing answer even when its retrieved documents are irrelevant. Conversely, a retriever can find the right documents while the model fails to use them. RAG quality therefore needs to be inspected at several stages: retrieval, ranking, and generation.

This article combines two complementary techniques: reranking to improve the order of candidate documents and evaluation to measure whether the changes actually help.

## What is reranking?

An initial retriever usually fetches a candidate set quickly, such as the top 20 results based on cosine similarity or a combination of keyword and vector search. A reranker then scores query-document pairs with a more expensive but more detailed model and reorders the candidates.

A bi-encoder embeds queries and documents separately. A cross-encoder processes the query and document together, allowing it to model token-level interactions more directly. Because it is more expensive, a cross-encoder is usually applied to retrieved candidates rather than the entire corpus.

## When is reranking useful?

Consider reranking when:
- Relevant documents often appear in the candidate set but rank too low.
- Queries contain technical terms or context that need more detailed comparison.
- Top-k retrieval returns too much unnecessary context.
- The additional latency is acceptable.

Reranking cannot fix documents that the initial retriever never found. If first-stage recall is low, improve parsing, chunking, embeddings, filters, or candidate depth first.

## A cross-encoder example with Sentence Transformers

Install the library:

~~~bash
pip install -U sentence-transformers
~~~

The example below reranks candidates. The model name is illustrative; check language support, license, size, and model card before selecting a model.

~~~python
from sentence_transformers import CrossEncoder

query = "How can I run an AI model locally?"
candidates = [
    "PostgreSQL stores data in relational tables.",
    "Ollama can run language models on your own computer.",
    "Embeddings turn text into numeric representations.",
]

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
pairs = [(query, text) for text in candidates]
scores = reranker.predict(pairs)

ranked = sorted(
    zip(candidates, scores),
    key=lambda item: float(item[1]),
    reverse=True,
)

for text, score in ranked:
    print(f"{float(score):.4f} | {text}")
~~~

This example model was trained for English data. For Indonesian corpora, select and evaluate a multilingual or language-appropriate model. Reranker scores are relative to the model and are not probabilities of truth.

## What is Ragas?

[Ragas](https://docs.ragas.io/) is a framework for evaluating LLM and RAG applications. Its metrics help inspect whether retrieved context is relevant, whether an answer is supported by the supplied context, and whether it addresses the question. Metric names and APIs can change; follow the documentation for the installed version.

## A Ragas evaluation workflow

Evaluation needs a dataset that represents real questions. Each sample may contain a question, retrieved contexts, the system response, and a reference answer when available. The following example follows the dataset and evaluation pattern in Ragas documentation; evaluator LLM integration must be adapted to the provider in use.

~~~bash
pip install -U ragas langchain-ollama
~~~

~~~python
from langchain_ollama import ChatOllama
from ragas import EvaluationDataset, evaluate
from ragas.llms import LangchainLLMWrapper
from ragas.metrics import Faithfulness, FactualCorrectness

samples = [
    {
        "user_input": "What is a vector database used for?",
        "retrieved_contexts": [
            "A vector database stores and searches vector representations of data."
        ],
        "response": "A vector database stores and searches embeddings.",
        "reference": "A vector database is used to store and search embeddings.",
    }
]

dataset = EvaluationDataset.from_list(samples)

evaluator_llm = LangchainLLMWrapper(
    ChatOllama(model="qwen3:4b-instruct")
)
result = evaluate(
    dataset=dataset,
    metrics=[Faithfulness(), FactualCorrectness()],
    llm=evaluator_llm,
)
print(result)
~~~

Some versions and configurations require an evaluator LLM to be passed explicitly. Run the example against the documentation for the installed version rather than assuming this snippet is universal.

## Metrics worth understanding

- **Recall@k:** do relevant documents appear in the top candidates?
- **Precision@k:** how many top candidates are relevant?
- **MRR/nDCG:** how well are relevant documents ordered?
- **Faithfulness:** are answer claims supported by the supplied context?
- **Answer relevance:** does the answer address the question?
- **Context precision/recall:** is retrieved context relevant and does it cover the required information?

Different metrics measure different things. Do not combine them into one number without explaining the weights and goal.

## How this relates to our project

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) has vector and full-text retrieval whose results are combined with RRF, plus automated tests for selected components. However, Ragas is not part of the application and there is no validated end-to-end benchmark yet. A reranker is also not a component we should claim is already implemented.

[Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) is another useful repository to inspect for ingestion, hybrid retrieval, vector storage, and tests. Treat it as a source for inspection and verify what the code actually contains.

## Relevance is not credibility

A retrieval score answers “how relevant is this document to the query?”, not “is its publisher trustworthy?”. Official sources, vendor documentation, papers, personal blogs, and forums have different authority levels. Preserve source metadata and assess credibility separately.

Automated evaluation is not a truth judge either. LLM evaluators can be biased or inconsistent. Combine automated benchmarks, human review, regression tests, and failure-case analysis.

## When should you choose reranking and Ragas?

Add reranking when the main problem is candidate ordering and measurements show benefits worth the latency. Use Ragas when the team has an evaluation dataset and wants to measure RAG quality systematically.

If a representative dataset does not exist yet, start with real questions, relevance labels, and manual evaluation. A framework cannot replace a clear definition of quality.

## References

- [Ragas documentation](https://docs.ragas.io/)
- [Ragas RAG evaluation guide](https://docs.ragas.io/en/stable/getstarted/rag_eval/)
- [Ragas GitHub repository](https://github.com/vibrantlabsai/ragas)
- [Sentence Transformers Cross-Encoder](https://www.sbert.net/docs/cross_encoder/usage/usage.html)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
