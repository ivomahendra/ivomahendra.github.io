---
title: "PyTorch: The Engine Behind Many Modern AI Models"
description: >-
  An introduction to PyTorch, the open-source framework powering the
  development, training, and experimentation of modern AI models
slug: getting-to-know-pytorch
lang: en
translationKey: pytorch
pubDate: 2026-12-06
updatedDate: 2026-12-06
draft: false
category: Artificial Intelligence
tags:
  - PyTorch
  - Machine Learning
  - Deep Learning
  - Open Source
  - AI Engineering
cover: "/uploads/PyTorch: Mesin di Balik Banyak Model AI Modern.jpeg"
coverAlt: "ilustrasi PyTorch: The Engine Behind Many Modern AI Models"
author: Ivo Mahendra
seoTitle: "Getting to Know PyTorch: An Open-Source Deep Learning Framework"
seoDescription: >-
  Getting to Know PyTorch: An Open-Source Deep Learning Framework"

  seoDescription: "Learn what PyTorch is, how tensors and autograd work, and why
  it plays an important role in modern AI development and model training.
---
If Ollama makes it easier to run AI models locally, and Hugging Face Transformers gives us access to thousands of pretrained models, how are those models actually built and trained?

This is where PyTorch comes into the picture.

PyTorch is one of the most widely used open-source frameworks for machine learning and deep learning. It provides the foundation for building neural networks, training models, running experiments, and handling the computations involved in AI development.

For anyone exploring AI engineering, understanding PyTorch is an important step toward seeing what happens behind the AI models we use every day.

## What is PyTorch?

PyTorch is a Python-based machine learning framework developed by the open-source community, with support from the Linux Foundation ecosystem.

One reason developers like PyTorch is its natural approach to Python development. We can write code, inspect computations, change model architectures, and debug problems without dealing with an overly abstract system.

PyTorch provides several core capabilities:

- Tensors for numerical computation.
- Automatic differentiation for calculating gradients.
- Neural network modules for building model architectures.
- GPU acceleration support.
- Tools for model optimization and deployment.

Together, these capabilities make PyTorch useful for both experimentation and more advanced AI development.

## Tensors: the foundation of PyTorch computation

One of the most fundamental concepts in PyTorch is the tensor.

In simple terms, a tensor is a numerical data structure that can have one or more dimensions.

A single number is called a scalar, a one-dimensional collection of numbers is a vector, and a two-dimensional collection can be represented as a matrix. Tensors extend this concept to higher dimensions.

For example:

```
import torch

# Scalar
a = torch.tensor(10)

# Vector
b = torch.tensor([1, 2, 3])

# Matrix
c = torch.tensor([
    [1, 2],
    [3, 4]
])

print(a)
print(b)
print(c)
```

Tensors are more than just containers for numbers. They are the foundation of mathematical operations in machine learning, from matrix multiplication to the computations used inside neural networks.

PyTorch also allows tensors to be processed on a GPU when the hardware and software configuration support it.

## Automatic differentiation: how does a model learn?

Another interesting part of PyTorch is automatic differentiation, commonly known as autograd.

During training, a model needs to understand how far its predictions are from the expected results. That information is used to update its parameters so future predictions can improve.

Calculating gradients manually can become complicated, especially when a model contains many layers and parameters.

PyTorch provides autograd to handle much of this process automatically.

Here is a simple example:

```
import torch

x = torch.tensor(2.0, requires_grad=True)

y = x ** 2 + 3 * x + 1

y.backward()

print(x.grad)
```

PyTorch calculates the derivative of the function with respect to `x`. The resulting gradient can then be used during optimization.

This is one of the key concepts behind neural network training.

## Building a neural network

PyTorch provides the `torch.nn` module for building different neural network architectures.

We do not have to implement every mathematical operation from scratch. Layers, activation functions, loss functions, and other components are already available.

Here is a simple model:

```
import torch
from torch import nn

class SimpleModel(nn.Module):
    def __init__(self):
        super().__init__()

        self.network = nn.Sequential(
            nn.Linear(10, 32),
            nn.ReLU(),
            nn.Linear(32, 1)
        )

    def forward(self, x):
        return self.network(x)

model = SimpleModel()

sample = torch.randn(4, 10)
output = model(sample)

print(output.shape)
```

This model accepts input with 10 features, processes it through two layers, and produces one value for each sample.

The example is intentionally simple, but the same concepts are used in much more complex model architectures.

## Training a model with PyTorch

Building a model is only one part of the job. The other part is training it with data.

A typical training process involves several steps:

1. Prepare a dataset.
2. Feed data into the model.
3. Generate predictions.
4. Measure prediction errors using a loss function.
5. Calculate gradients.
6. Update parameters using an optimizer.
7. Repeat until the model reaches the desired results.

PyTorch gives developers the flexibility to control each of these steps.

The following example demonstrates a simple training loop:

```
import torch
from torch import nn

x = torch.randn(100, 10)
y = torch.randn(100, 1)

model = nn.Linear(10, 1)

loss_fn = nn.MSELoss()
optimizer = torch.optim.Adam(
    model.parameters(),
    lr=0.001
)

for epoch in range(100):
    prediction = model(x)

    loss = loss_fn(prediction, y)

    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

    if (epoch + 1) % 20 == 0:
        print(
            f"Epoch {epoch + 1}, "
            f"Loss: {loss.item():.4f}"
        )
```

This example uses synthetic data to demonstrate the training workflow. It is not a production model, but it helps illustrate how PyTorch components work together.

Developers have considerable control over this process. We can change the optimizer, adjust the learning rate, add layers, replace the loss function, or build more advanced training mechanisms.

## How PyTorch works with Hugging Face Transformers

PyTorch and Hugging Face Transformers are often used together, but they are not the same technology.

PyTorch provides the computational and training foundation. Transformers provides implementations of various transformer architectures and interfaces for working with pretrained models.

For example, when using a language model from Hugging Face, PyTorch can serve as the backend for tensor operations and neural network computation.

Their roles can be understood like this:

- PyTorch handles computation and learning mechanisms.
- Transformers provides model architectures and implementations.
- Pretrained models provide weights learned from previous training.

With this combination, developers do not always need to build models from scratch.

## Does PyTorch require a GPU?

No.

PyTorch can run on a CPU. A GPU is useful when we need to accelerate computationally intensive workloads, especially operations involving large numbers of tensors.

However, using a GPU does not automatically make every workload faster.

Performance depends on the workload, model size, dataset, GPU architecture, available memory, and software configuration.

For learning tensors, autograd, and building simple models, a CPU is perfectly sufficient.

When training larger models, a properly supported GPU can make a significant difference.

## When should you use PyTorch?

PyTorch is a good choice when you want to:

- Build your own neural networks.
- Train machine learning models.
- Fine-tune pretrained models.
- Experiment with deep learning architectures.
- Develop computer vision, NLP, audio, and multimodal models.
- Understand the computation behind AI models.

However, if your only goal is to run an existing language model locally, using Ollama can be much simpler.

Not every AI task requires PyTorch directly.

## PyTorch as part of the AI engineering journey

There is a difference between using an AI model and understanding how it works.

Tools like Ollama help us run models. Hugging Face makes it easier to discover and use pretrained models. PyTorch gives us deeper access to the computational and learning processes behind those models.

Understanding PyTorch does not mean every developer needs to train a large language model from scratch.

Instead, this knowledge helps us make better technical decisions when building AI systems, fine-tuning models, optimizing performance, or developing solutions that require specialized machine learning approaches.

Ultimately, PyTorch is more than just a framework for running neural networks. It is one of the important foundations of the modern AI development ecosystem.

**References:**

- [PyTorch Official Website](https://pytorch.org/)
- [PyTorch Documentation](https://docs.pytorch.org/)
- [PyTorch Tutorials](https://docs.pytorch.org/tutorials/)
- [Hugging Face Transformers](https://huggingface.co/docs/transformers/)