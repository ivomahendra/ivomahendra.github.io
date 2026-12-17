---
title: "MLflow: Tracking AI Experiments So They Can Be Reproduced"
description: "An introduction to MLflow for tracking experiments, parameters, metrics, and artifacts in model and AI application development."
slug: getting-to-know-mlflow
lang: en
translationKey: mlflow-ai-experiment-tracking
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [MLflow, Experiment Tracking, LLM, MLOps, AI Engineering]
author: Ivo Mahendra
seoTitle: "MLflow: Tracking AI Experiments So They Can Be Reproduced"
seoDescription: "An introduction to MLflow for tracking experiments, parameters, metrics, and artifacts in model and AI application development."
---
# MLflow: Tracking AI Experiments So They Can Be Reproduced

When experimenting with AI, we often change many things at once: models, prompts, temperature, chunk size, embeddings, or retrieval parameters. If results are only recorded in a terminal or remembered, it becomes difficult to identify which change made a difference.

## What is MLflow?

[MLflow](https://mlflow.org/docs/latest/) is an open-source platform for managing the machine learning and AI application lifecycle. One foundational capability is experiment tracking: recording parameters, metrics, tags, and artifacts for each run. Its ecosystem also covers model management and LLM application evaluation; features should be checked against the version in use.

## Why is experiment tracking useful?

Imagine comparing three retrieval configurations. Without consistent records, we may forget the embedding model, top-k value, dataset, or code commit used for each test.

Tracking gives every experiment parameters and results that can be compared. Artifacts such as charts, evaluation files, and configurations can also be stored with a run.

## Relevance to Telegram RAG Assistant v2

Retrieval and answer-quality tests become more useful when each result can be traced to the configuration that produced it. We could record the embedding model version, chunk size, top-k, Ollama model, prompt version, and evaluation metrics.

MLflow is not required to run the bot. It becomes more relevant when experiments multiply. At an early stage, a CSV file or structured log may be enough.

## A simple tracking example

~~~bash
pip install mlflow
~~~

~~~python
import mlflow

mlflow.set_experiment("rag-retrieval-tests")

with mlflow.start_run():
    mlflow.log_param("embedding_model", "example-model")
    mlflow.log_param("top_k", 5)
    mlflow.log_metric("recall_at_5", 0.82)
    mlflow.log_text("Baseline retrieval experiment", "notes.txt")
~~~

The metric value is illustrative, not a result from our project. Real experiments need a defined evaluation dataset and should record the code version or commit.

## Strengths and limitations

MLflow makes experiments traceable, comparable, and documented. However, a tracking platform requires storage, configuration, and disciplined logging. If important parameters are omitted, run history remains incomplete. MLflow also cannot decide whether selected metrics measure the right kind of quality.

## Experiment tracking in our project

We do not use MLflow. Experiments and technical decisions are currently recorded in project documentation, while code tests use pytest. There is no centralized run tracking that automatically links model parameters, retrieval settings, metrics, artifacts, and commits. MLflow becomes more useful once experiments are regular and the evaluation dataset is consistent.

## Conclusion

MLflow is useful when AI development becomes driven by measurable experiments. For Telegram RAG Assistant v2, the most important foundation is still a good evaluation dataset and appropriate metrics. MLflow can preserve experiment history so technical decisions are not based only on memory.

## References
- [MLflow documentation](https://mlflow.org/docs/latest/)
- [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/)
- [MLflow GitHub repository](https://github.com/mlflow/mlflow)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Check tracking features and server configuration against the MLflow version in use.*