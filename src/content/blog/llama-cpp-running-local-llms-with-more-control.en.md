---
title: "llama.cpp: Running Local LLMs with More Control"
description: >-
  Explore llama.cpp, an open-source inference engine for running Large Language
  Models on CPUs and GPUs. Learn about GGUF, quantization, API servers,
  strengths, and limitations.
slug: getting-started-with-llama-cpp
lang: en
translationKey: llama-cpp-local-inference
pubDate: 2026-12-04
updatedDate: 2026-12-04
draft: false
category: Artificial Intelligence
cover: >-
  /uploads/Ilustrasi menjalankan Large Language Model secara lokal menggunakan
  llama.cpp.jpeg
coverAlt: Illustration of running a Large Language Model locally with llama.cpp
author: Ivo Mahendra
seoTitle: "llama.cpp: Running Local LLMs with More Control"
seoDescription: >-
  Learn how to run local LLMs with llama.cpp on CPUs and GPUs. Explore GGUF,
  quantization, API servers, advantages, and limitations.
---
# llama.cpp: Running Local LLMs with More Control

When you start building a local AI system, one thing becomes clear pretty quickly: running a model is not just about choosing a good one. The runtime also matters. It affects how the model works, how much memory it needs, and how much control you have over the inference process.

In the previous article, I introduced Ollama as one of the easiest ways to start running Large Language Models (LLMs) locally. This time, I want to look at a project that sits closer to the inference layer itself: **llama.cpp**.

What makes llama.cpp interesting to me is not just its performance. It is also the level of control it offers. You can work more directly with models and runtime configuration. The trade-off is that there are more technical details to understand.

## What is llama.cpp?

[llama.cpp](https://github.com/ggml-org/llama.cpp) is an open-source project for running large language model inference using C and C++. Its main goal is to make models run efficiently across different types of hardware, including CPUs and GPUs, without requiring specialized infrastructure.

The project is built on top of the [ggml](https://github.com/ggml-org/ggml) library, which handles tensor operations and the computations required during inference.

The name `llama.cpp` comes from the LLaMA family of models, but its use is no longer limited to LLaMA models. As long as a model is supported or can be converted into a compatible format, it can be used with the llama.cpp ecosystem.

One of the formats you will encounter most often is **GGUF**. It stores model weights along with the metadata needed to run them. Many models published on Hugging Face provide GGUF variants specifically for use with llama.cpp.

## Why GGUF and quantization matter

When downloading AI models, you may come across variants such as Q4\_K\_M, Q5\_K\_M, Q8\_0, or F16. These are not just different filenames. They represent different numerical formats and quantization levels used for model weights.

Quantization reduces the precision used to represent model weights, which can lower storage and memory requirements. A model using higher-precision weights generally requires more storage and memory than a quantized version.

There is a trade-off, though. A smaller model can be easier to run on limited hardware, but quantization may also affect output quality. The impact depends on the model, the quantization method, and the workload.

That is why choosing a model is not simply about looking for the largest parameter count. A smaller model with a suitable quantization level can be a much more practical choice than forcing a large model onto a machine that does not have enough memory.

The official llama.cpp documentation covers model acquisition, GGUF usage, and quantization. I would recommend reading those sections before collecting models without understanding their memory requirements.

## How llama.cpp fits into an application

At a high level, the workflow looks something like this:

1. Prepare a model in a supported format, usually GGUF.
2. llama.cpp loads the model into system memory and, when available and configured, uses the GPU.
3. A prompt is sent to the model.
4. The model generates tokens incrementally.
5. The result is returned through the CLI or an API server.

The interesting part is that llama.cpp is not limited to running prompts from a terminal. It also provides `llama-server`, an HTTP server that allows other applications to communicate with the model through an API.

This means a Python application, web backend, or internal service does not need to embed the inference engine directly into its own code. It can simply send requests to the server.

## Trying llama.cpp

There are several ways to install llama.cpp: use prebuilt binaries, a supported package manager, Docker, or build it from source.

For developers who want to understand the build process and enable a backend suited to their hardware, building from source is an interesting option. Here is an example of a standard CPU build using CMake:

```
git clone https://github.com/ggml-org/llama.cpp
cd llama.cpp

cmake -B build
cmake --build build --config Release -j 8
```

This builds the CPU version. To use GPU acceleration, enable the appropriate backend during configuration. For example, an NVIDIA CUDA build:

```
cmake -B build -DGGML_CUDA=ON
cmake --build build --config Release -j 8
```

Backend options and dependencies must match your operating system, drivers, and GPU. Do not assume that CUDA, Vulkan, Metal, or another backend will work without additional setup.

Once the build is complete, you can run a GGUF model already available on your machine:

```
./build/bin/llama-cli \
  -m ./models/model.gguf \
  -p "Explain local AI in a few sentences."
```

The `model.gguf` filename is only an example. Replace it with the actual path to your model.

## Exposing a model through an API

This is where llama.cpp becomes particularly useful for software engineering. With `llama-server`, you can run a model as a service that other applications can access.

For example:

```
./build/bin/llama-server \
  -m ./models/model.gguf \
  --host 127.0.0.1 \
  --port 8080
```

Once the server is running, an application can send requests to its API endpoints. llama.cpp supports several OpenAI-compatible endpoints, including chat completions.

Here is a Python example:

```
from openai import OpenAI

client = OpenAI(
    base_url="http://127.0.0.1:8080/v1",
    api_key="not-needed",
)

response = client.chat.completions.create(
    model="local-model",
    messages=[
        {
            "role": "user",
            "content": "Explain the difference between CPU and GPU inference."
        }
    ],
)

print(response.choices[0].message.content)
```

This example uses the OpenAI Python SDK as an HTTP client. The model still runs locally through `llama-server`; the model name in the request should match the server configuration.

This approach separates application logic from the inference engine. Your backend does not need to know how model weights are loaded or how the GPU is being used. It only needs to communicate through an API.

## What makes llama.cpp interesting?

There are several reasons why llama.cpp is worth exploring if you are serious about building local AI systems.

**More configuration control.** You can adjust CPU threads, context size, batch settings, GPU offloading, cache types, and many other inference parameters. This is useful when tuning the runtime for specific hardware.

**Broad hardware support.** llama.cpp is not limited to high-end GPUs. It provides multiple backends for running models on CPUs and different accelerators, although actual performance and support depend on the device and build configuration.

**The GGUF ecosystem.** GGUF makes it easier to find and experiment with quantized models. Developers can compare model sizes and output quality without always relying on full-precision weights.

**It can run as a service.** With `llama-server`, inference can be separated from the main application. This makes integration with backends, internal tools, and RAG systems more straightforward.

## The downside: flexibility does not always mean simplicity

The same flexibility also brings more configuration responsibilities.

First, installation and building can become a task of their own. Developers may need to understand CMake, compilers, dependencies, and the compute backend they want to use. If GPU acceleration is not detected, the cause could be the build configuration, driver, or hardware support.

Second, inference parameters require some technical understanding. Context size, GPU layers, batch size, and quantization can affect RAM usage, VRAM consumption, and speed. A configuration that works well on one machine may not be suitable for another.

Third, model management feels more like a developer responsibility. You need to know where a model comes from, whether its format is compatible, how large it is, and whether its license fits your intended use.

So, if your only goal is to run a model and experiment with prompts occasionally, the initial experience with llama.cpp may feel more technical than using Ollama.

## What are other developers saying?

Discussions in the local AI community show an interesting pattern. Some users prefer llama.cpp because they want more control over inference, while others still value runtimes that are easier to set up.

In a November 2026 discussion on r/LocalLLaMA, one user described moving a particular workload from Ollama to `llama-server`. They attributed the performance improvement in their application to prompt-cache handling and server configuration. However, that result came from a specific application and hardware setup. It is not evidence that llama.cpp is always faster for every workload.

Another Reddit discussion highlights how benchmark results can change when context settings, parallel requests, and memory allocation are not kept consistent. This is an important point: comparing two inference engines without matching the model, quantization, context size, and runtime parameters can lead to misleading conclusions.

For me, the lesson is not that one tool should always replace the other. It is that we need to understand the workload we are trying to run. If you need deeper control and are comfortable managing the configuration, llama.cpp offers plenty of room to experiment. If convenience is the priority, a simpler runtime still has its place.

## llama.cpp or Ollama?

These two projects are often compared, but they offer different usage approaches.

Ollama provides a more integrated experience for downloading, managing, and running models. Many runtime details are simplified, allowing developers to start experimenting quickly.

llama.cpp provides more direct access to the inference process. You can adjust more parameters, choose GGUF models yourself, and build services with more specific configurations.

There is also an important detail worth clarifying: they are not entirely separate technologies. Ollama uses components from the llama.cpp ecosystem to run many models, although the user experience, model management, and runtime configuration remain different.

The right choice depends on the project. I do not see a reason to force a single tool into every use case.

## Where does llama.cpp fit in a local AI architecture?

For a larger AI system, I see llama.cpp as one component in the inference layer.

A simplified architecture could look like this:

```
User / Developer
       |
       v
Application Backend
       |
       v
API / Orchestration Layer
       |
       v
llama-server
       |
       v
GGUF Model
       |
       v
CPU / GPU
```

Outside this flow, a system can still use PostgreSQL or a vector database for knowledge storage, an embedding model for semantic search, and retrieval components for RAG.

This separation means the entire application does not have to be tied to a single runtime. If you decide to change the inference engine later, the changes can remain limited to the model communication layer, as long as the API contract and required features remain compatible.

## Final thoughts

I think llama.cpp is one of the projects worth understanding when you move from simply trying local AI models toward building more serious systems.

Ollama helps you get started quickly. llama.cpp encourages you to understand more of what happens behind inference: how models are loaded, how memory is used, how GPUs are utilized, and how the runtime can be tuned for an application's needs.

You do not have to use it for everything right away. But understanding how it works will help when you need to optimize resource usage, experiment with GGUF models, or build your own inference service.

In the end, choosing AI technology is not about which project is the most popular or which one reports the highest benchmark score. What matters more is understanding the system requirements, hardware limitations, and technical trade-offs behind each choice.

### References

- [GitHub — ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- [llama.cpp — Build Guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md)
- [llama.cpp — Obtaining and Quantizing Models](https://github.com/ggml-org/llama.cpp/blob/master/docs/models.md)
- [llama.cpp — HTTP Server Documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [Reddit — User experience comparing Ollama and llama.cpp](https://www.reddit.com/r/LocalLLaMA/comments/1y5d3lb/lesson_learned_ollamas_perrequest_context_window/)
- [Reddit — Discussion on Ollama and llama.cpp performance](https://www.reddit.com/r/LocalLLM/comments/1xv5bx1/i_expected_ollama_and_llamacpp_to_perform_the/)