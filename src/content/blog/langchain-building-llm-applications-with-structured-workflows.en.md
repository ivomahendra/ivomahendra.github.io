---
title: "LangChain: Building LLM Applications Without Losing Control of the Workflow"
description: >-
  My developer notes on evaluating LangChain for LLM and RAG applications,
  including its trade-offs and relevance to Telegram RAG Assistant.
slug: getting-to-know-langchain
lang: en
translationKey: langchain-llm-application-framework
pubDate: 2026-12-14
updatedDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags:
  - LangChain
  - LLM
  - RAG
  - Python
  - AI Engineering
cover: >-
  /uploads/LangChain: Menyusun Aplikasi LLM Tanpa Kehilangan Kendali atas
  Alurnya.jpeg
coverAlt: "LangChain: Building LLM Applications Without Losing Control of the Workflow"
author: Ivo Mahendra
seoTitle: "LangChain: A Framework for LLM Applications and RAG"
seoDescription: >-
  Developer notes on evaluating LangChain for LLM applications, tool calling,
  and RAG in a local AI project.
---
# LangChain: Building LLM Applications Without Losing Control of the Workflow

The more I work on applications built around Large Language Models (LLMs), the more I realize that calling a model is only a small part of the job. Once a model can answer a prompt, other responsibilities appear: assembling context, retrieving data, managing conversations, calling tools, handling failures, and keeping answers grounded in available information.

That is why I started paying closer attention to **LangChain**. Not because every AI project needs a framework, but because workflows become harder to maintain as components grow.

This article reflects my perspective as a developer working on a local AI system. I will connect LangChain's concepts to [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2). One clarification matters: that project uses Ollama, PostgreSQL/pgvector, RAG, memory, and web research. I am not claiming that the implementation is built with LangChain. The useful exercise is to compare the project's needs with the abstractions this framework provides.

## What is LangChain?

[LangChain](https://www.langchain.com/) is an open-source framework for building applications powered by language models. Its ecosystem provides integrations for models, prompts, retrievers, vector stores, tools, and other components commonly used in LLM applications.

A chatbot that sends one message to a model can be simple. But what if it also needs to read internal documents, retrieve relevant information, maintain conversation context, and call a function when a user requests an action?

We can build all of that ourselves. As integrations grow, so does the work of connecting input and output formats, handling errors, and keeping the workflow testable. LangChain aims to reduce some integration work through composable components. It is not an AI model and does not replace Ollama. It operates at the application layer.

## Concepts that matter

**Models and prompts.** LangChain provides abstractions for interacting with different model providers. Prompts can be defined as templates and reused with different context. This becomes valuable when an application genuinely needs multiple models or providers. If a service only talks to one local endpoint, a small custom wrapper may be easier to understand.

**Chains and composition.** A chain connects multiple steps: receive a question, retrieve relevant documents, construct a prompt, and ask a model to generate an answer. Separating these steps helps debugging. Modern LangChain also uses runnable composition and LangChain Expression Language (LCEL); implementation details should match the installed package version.

**Tools and agents.** A tool is a function or service a model can call, such as document search or a database operation. An agent adds a decision-making loop for selecting actions. I do not see agents as the automatic solution for every chatbot. If a workflow is known and limited, a deterministic pipeline is often easier to test.

## Connecting Ollama

LangChain can work with local models. This example shows a basic Python integration. Make sure the integration package is installed and the model is available in Ollama.

\`\`\`bash
pip install -U langchain-ollama
ollama pull qwen3:4b
\`\`\`

\`\`\`python
from langchain_ollama import ChatOllama

model = ChatOllama(model="qwen3:4b", temperature=0.2)
response = model.invoke("Explain RAG in three sentences.")
print(response.content)
\`\`\`

This is not a complete RAG system. It only demonstrates model communication. A RAG pipeline still needs document loading, text splitting, embeddings, vector storage, retrieval, and context construction. Check model names and parameters against your installation.

## Connecting the ideas to our project

In [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), requirements go beyond a single model call. The system is designed around Telegram as the interface, Ollama for local inference, PostgreSQL/pgvector for embedding storage and search, conversation memory, and web research that separates search, page fetching, extraction, analysis, and reference generation.

While working on a system like this, I have learned that component boundaries matter. A retrieval failure should not be disguised as if the model simply does not know. A retrieved result also does not automatically prove that a source is trustworthy. Relevance to the question and source credibility are separate dimensions.

LangChain provides components that can help compose parts of these workflows. However, a framework does not automatically solve data quality, retrieval evaluation, tool security, or answer validity. Those remain application design responsibilities.

I also do not want to add a framework just because it is popular. Before adopting it, I would compare its abstractions against migration costs, package dependencies, and our ability to debug the existing code.

## Strengths and trade-offs

What looks appealing: many integrations, composable components, support for common RAG and tool-calling patterns, and help when an application grows to include multiple providers or data sources.

What needs attention: extra abstraction can make debugging harder; the ecosystem evolves, so package versions matter; a framework does not make answers accurate by itself; and a direct implementation can be more transparent for small workflows.

## Would I use it?

For the RAG project I am working on, I see LangChain as an option worth evaluating, not something that must be added immediately. My priority remains completing and stabilizing the existing architecture. If integrations grow and orchestration code becomes difficult to maintain, then the framework's benefits can be tested with measurable criteria.

I would compare concrete outcomes: does the code become shorter without losing readability, is retrieval easier to test, are errors easier to trace, and does performance remain suitable?

To me, a good framework is not the one with the most abstractions. It is the one that removes repetitive work without hiding important parts of the system.

## References

- [LangChain documentation](https://docs.langchain.com/)
- [LangChain: Ollama integration](https://python.langchain.com/docs/integrations/chat/ollama/)
- [LangChain: Retrieval](https://docs.langchain.com/oss/python/langchain/retrieval)
- [Telegram RAG Assistant v2 repository](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*This article is a draft. Examples and APIs should be checked against the selected package versions before production use.*
