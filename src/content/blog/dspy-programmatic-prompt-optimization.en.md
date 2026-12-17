---
title: "DSPy: Turning Prompts into Programs You Can Evaluate"
description: "An introduction to DSPy for structuring and optimizing LLM pipelines with evaluation datasets and metrics."
slug: getting-to-know-dspy
lang: en
translationKey: dspy-programmatic-prompt-optimization
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [DSPy, Prompt Engineering, LLM, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "DSPy: Turning Prompts into Programs You Can Evaluate"
seoDescription: "An introduction to DSPy for structuring and optimizing LLM pipelines with evaluation datasets and metrics."
---
# DSPy: Turning Prompts into Programs You Can Evaluate

Prompts are often among the most frequently changed parts of an LLM application. We edit instructions, try examples, inspect results, and repeat. This is normal during prototyping, but becomes difficult when an application has multiple stages and needs consistent testing.

## What is DSPy?

[DSPy](https://dspy.ai/) (DSPy) is a framework for programming and optimizing systems that use language models. Developers define signatures, modules, and metrics. Optimizers can search for better instruction or demonstration configurations using a supplied dataset and scoring function.

The goal is not to make automatic prompts infallible. DSPy aims to make iteration more systematic and repeatable.

## Why is evaluation central?

Optimization only makes sense when we can judge results. For RAG, evaluation may inspect answer relevance, whether context supports claims, and whether output follows a required format. Automated metrics have limitations, so samples should also be reviewed by people.

## Relevance to Telegram RAG Assistant v2

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) includes retrieval, answer generation, memory, and research. Prompt changes should not be judged from one conversation that happens to work.

DSPy is worth evaluating separately for one task, such as generating an answer from retrieved passages. We need a fixed dataset containing easy, difficult, ambiguous, and insufficient-context cases. Results can be compared with the current prompt baseline. DSPy is not currently part of our implementation; it is an experimental candidate.

## A signature and module example

~~~python
import dspy

class AnswerQuestion(dspy.Signature):
    """Answer a question using the supplied context."""
    context: str = dspy.InputField()
    question: str = dspy.InputField()
    answer: str = dspy.OutputField()

class RAGAnswer(dspy.Module):
    def __init__(self):
        super().__init__()
        self.generate = dspy.ChainOfThought(AnswerQuestion)

    def forward(self, context, question):
        return self.generate(context=context, question=question)
~~~

This defines a task. To run it, a model must be configured through a supported adapter or provider. Optimization requires a properly designed dataset and metric.

## Strengths and limitations

DSPy encourages structured experiments, explicit evaluation, and separation between task definitions and prompt details. However, a small or biased dataset can lead an optimizer to chase scores that do not represent real usage. Adding a framework for one simple prompt may also be unnecessary complexity.

## DSPy status in our project

Prompts and generation flows are currently managed directly in our Python code and Ollama client. We do not use DSPy, its optimizers, or a dedicated prompt-optimization dataset. Before trying optimization, we need a baseline and test cases covering easy, ambiguous, difficult, and insufficient-context questions.

## DSPy status in our project

Prompts and generation flows are currently managed directly in our Python code and Ollama client. We do not use DSPy, its optimizers, or a dedicated prompt-optimization dataset. Before trying optimization, we need a baseline and test cases covering easy, ambiguous, difficult, and insufficient-context questions.

## Conclusion

I see DSPy as a tool for developers who are beginning to treat prompts as part of software engineering. For our project, the first step remains building reliable test cases and a trustworthy baseline. Only then can programmatic optimization be evaluated fairly.

## References
- [DSPy documentation](https://dspy.ai/)
- [DSPy GitHub repository](https://github.com/stanfordnlp/dspy)
- [DSPy tutorials](https://dspy.ai/tutorials/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Editorial draft. Verify APIs and model configuration against the selected DSPy version.*