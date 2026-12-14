---
title: "vLLM: When Running an AI Model Becomes a Serving Problem"
description: >-
  My notes on vLLM as an LLM inference and serving engine, continuous batching,
  OpenAI-compatible APIs, and local AI deployment trade-offs.
slug: getting-to-know-vllm
lang: en
translationKey: vllm-llm-inference-serving
pubDate: 2026-12-14
updatedDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags:
  - vLLM
  - LLM
  - Inference
  - Model Serving
  - GPU
cover: "/uploads/vLLM: Saat Menjalankan Model AI Berubah Menjadi Urusan Serving.jpeg"
coverAlt: "vLLM: When Running an AI Model Becomes a Serving Problem"
author: Ivo Mahendra
seoTitle: "vLLM: Inference and Serving for Large Language Models"
seoDescription: >-
  Explore vLLM for LLM serving, continuous batching, OpenAI-compatible APIs, GPU
  requirements, and deployment trade-offs.
---
# vLLM: When Running an AI Model Becomes a Serving Problem

Running a language model on your own computer feels exciting the first time it works. You choose a model, send a prompt, and watch the answer appear in the terminal. But the requirements change when the same model needs to serve multiple users or concurrent requests.

At that point, the question is no longer just whether the model can run. We start thinking about throughput, latency, GPU utilization, request queues, and service stability.

That is why I became interested in **vLLM**. It is closer to inference and model serving than to a framework for composing application workflows. I want to explore it from the perspective of a developer working on a local AI system, including whether it could be relevant to [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2).

One boundary matters: our current project is centered around Ollama, PostgreSQL/pgvector, RAG, memory, and web research. This article does not claim that vLLM has already been installed or tested in that project. It evaluates when vLLM might be useful and what should be checked before considering a migration.

## What is vLLM?

[vLLM](https://github.com/vllm-project/vllm) is an open-source engine for running and serving AI models, particularly large language models. Its main focus is making inference more efficient when models receive requests, especially in higher-load serving scenarios.

One technology commonly associated with vLLM is PagedAttention, an approach to managing the key-value cache (KV cache) more efficiently. vLLM also uses techniques such as continuous batching to manage requests that arrive at different times and generate different amounts of output.

The important point is that vLLM is not a RAG framework and does not replace a vector database. It is responsible for the model inference and serving layer. The application still needs to manage prompts, retrieval, memory, authentication, and business logic.

## Why does serving need special attention?

When one user sends a prompt, the server may process it without much competition. When many users send requests, the server must coordinate shared compute resources.

- **Latency:** the time required to respond. In chat applications, time to first token also matters.
- **Throughput:** the number of tokens or requests processed over a period.
- **Batching:** combining requests so compute resources can be used more efficiently.
- **KV cache:** storing key and value representations of previous tokens so the model does not need to recompute everything from scratch.

Higher throughput does not always mean lower latency for every user. Each request is affected by queueing, prompt size, output length, and hardware capacity. Benchmarks should reflect real usage; one short prompt is not enough to judge a serving engine.

## What makes vLLM interesting?

**PagedAttention and KV cache.** During autoregressive generation, a model uses a KV cache to store information from previous tokens. This can consume significant GPU memory, especially with long contexts and many concurrent requests. PagedAttention is designed to manage the cache in blocks, allowing more flexible allocation and more efficient memory use.

**Continuous batching.** Requests do not always finish at the same time. Some generate only a few tokens, while others need longer outputs. Continuous batching allows the server to adjust batches as new requests arrive or existing requests finish. Results depend on the model, GPU, batch settings, context length, and traffic pattern. No configuration is optimal for every application.

**OpenAI-compatible APIs.** vLLM provides an HTTP server with endpoints compatible with several OpenAI APIs, including Chat Completions. An application using an OpenAI client can point its base URL to a vLLM server. Feature differences, parameters, and model behavior still need testing.

## Running a simple server

The official documentation provides a command for running a model as a server. This is only a basic illustration; GPU, CUDA, model, and dependency requirements must be checked for the target environment.

\`\`\`bash
vllm serve Qwen/Qwen2.5-1.5B-Instruct
\`\`\`

The quickstart describes the server running at [http://localhost:8000](http://localhost:8000) by default. The model must fit the device and be supported by the installed version.

A Python application can communicate through an OpenAI client by changing the base URL:

\`\`\`python
from openai import OpenAI

client = OpenAI(
    base\_url="[http://localhost:8000/v1](http://localhost:8000/v1)",
    api\_key="EMPTY",
)

response = client.chat.completions.create(
    model="Qwen/Qwen2.5-1.5B-Instruct",
    messages=\[
        {"role": "user", "content": "Explain the purpose of model serving."}
    \],
)

print(response.choices\[0\].message.content)
\`\`\`

This demonstrates the request pattern, not a guarantee that every model or configuration will work immediately. Check the model name recognized by the server, chat template, supported parameters, and documentation for the vLLM version in use.

## Could vLLM fit Telegram RAG Assistant v2?

Our project already has local model requirements, but current needs must be separated from the needs of a high-traffic system.

Ollama provides a practical experience for managing and running local models. During development and stabilization, ease of configuration and predictable behavior matter.

vLLM becomes interesting if a measured bottleneck is in serving: several users send requests concurrently, the GPU becomes a queueing bottleneck, or throughput needs to improve. Changing the runtime will not automatically fix poor retrieval, an inadequate prompt, or a slow database query.

If we compare vLLM with the current runtime, I would create a separate benchmark with equivalent conditions:

1. The same model and equivalent quantization where possible.
2. The same prompts, context length, and output limits.
3. A measured number of concurrent requests.
4. Recorded time-to-first-token, total latency, throughput, and VRAM usage.
5. Answer quality, not speed alone.

Without this kind of test, saying that one runtime is faster would only be an assumption.

## Strengths and limitations

Strengths worth considering: it is designed for LLM inference and serving; includes KV cache management and continuous batching mechanisms; provides APIs compatible with several OpenAI endpoints; and is relevant for deployments with many requests.

Costs to consider: setup and hardware compatibility can be demanding; GPU, drivers, CUDA, model, and configuration strongly affect results; faster serving does not automatically produce more accurate answers; public deployment requires authentication, network controls, and monitoring; and vLLM does not replace RAG, databases, memory, or application orchestration.

One security note matters: vLLM documentation explains that the API key option does not protect every endpoint on the server. Do not assume that adding an API key alone is enough to secure a deployment. Review the security guidance and place the service behind appropriate network controls or a reverse proxy.

## When would I choose vLLM?

I would consider vLLM when the main requirement has shifted from local experimentation to serving a workload consistently under concurrent requests. For a single user or early development, a runtime that is easier to operate may be more practical.

For our project, my priority remains preserving core features and completing end-to-end testing. I do not want to replace Ollama simply because vLLM has a strong performance reputation. We need evidence that serving is the bottleneck, then we can measure whether migration is worth the added complexity.

## Closing thoughts

vLLM shows another side of AI engineering. Once a model can run, the next challenge is serving it efficiently and securely to an application.

Understanding the difference between an application framework, a RAG framework, and an inference engine helps us make more rational technology decisions. LangChain helps compose application workflows, LlamaIndex focuses on data and retrieval, while vLLM operates at the model-serving layer. They solve different problems.

The right technology is not always the fastest one in a benchmark or the one getting the most attention. It is the one that solves a real bottleneck in the system we are building.

## References

- [vLLM documentation](https://docs.vllm.ai/)
- [vLLM: Quickstart](https://docs.vllm.ai/en/latest/getting_started/quickstart/)
- [vLLM: OpenAI-compatible server](https://docs.vllm.ai/en/latest/serving/online_serving/openai_compatible_server/)
- [vLLM GitHub repository](https://github.com/vllm-project/vllm)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)