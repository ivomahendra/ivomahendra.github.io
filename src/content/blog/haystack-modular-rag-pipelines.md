---
title: "Haystack: Membangun Pipeline RAG yang Modular"
description: "Mengenal Haystack untuk merangkai komponen retrieval dan generasi, serta membandingkannya dengan kebutuhan pipeline RAG proyek Telegram."
slug: mengenal-haystack
lang: id
translationKey: haystack-modular-rag-pipelines
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Haystack, RAG, Search, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "Haystack: Membangun Pipeline RAG yang Modular"
seoDescription: "Mengenal Haystack untuk merangkai komponen retrieval dan generasi, serta membandingkannya dengan kebutuhan pipeline RAG proyek Telegram."
---
# Haystack: Membangun Pipeline RAG yang Modular

RAG terlihat sederhana dalam diagram: dokumen masuk, sistem mencari konteks, lalu model menjawab. Saat diimplementasikan, setiap bagian memiliki banyak keputusan. Bagaimana dokumen diparsing? Bagaimana chunk dibuat? Retriever mana yang dipakai? Bagaimana hasil diteruskan ke model?

## Apa itu Haystack?

[Haystack](https://haystack.deepset.ai/) adalah framework open source untuk membangun aplikasi pencarian dan LLM. Komponen seperti document converter, preprocessor, retriever, ranker, prompt builder, dan generator dapat dihubungkan menjadi pipeline.

Pendekatan modular membuat setiap bagian bisa diganti atau diuji terpisah. Ini penting karena kualitas RAG tidak ditentukan satu komponen saja.

## Pipeline sebagai kontrak

Pipeline yang baik memiliki batas input-output jelas. Retriever menerima query dan mengembalikan dokumen. Ranker mengurutkan hasil. Prompt builder menyusun konteks. Generator menghasilkan jawaban.

Ketika hasil akhir buruk, struktur ini membantu melokalisasi masalah: apakah dokumen tidak terindeks, retrieval tidak relevan, ranking keliru, atau model tidak mengikuti konteks?

## Hubungannya dengan proyek kita

Dalam [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), PostgreSQL/pgvector menjadi bagian dari penyimpanan embedding, sedangkan Ollama menangani model lokal. Sistem juga memiliki memory dan web research.

Haystack bisa dievaluasi sebagai alternatif untuk mengorkestrasi pipeline retrieval dan generation. Namun integrasi dengan PostgreSQL/pgvector, metadata, filtering, dan lifecycle dokumen harus diuji. Saya tidak ingin mengganti lapisan database hanya demi memakai framework.

Perbandingan yang adil menggunakan dokumen dan pertanyaan sama, lalu mengukur recall retrieval, relevansi hasil, latency, dan kemudahan pemeliharaan.

## Contoh awal

~~~python
from haystack import Pipeline
from haystack.components.builders import PromptBuilder

prompt = PromptBuilder(
    template="Context: {{ documents }}\nQuestion: {{ question }}"
)

pipeline = Pipeline()
pipeline.add_component("prompt_builder", prompt)
~~~

Ini baru menunjukkan satu komponen. Pipeline lengkap perlu retriever dan generator, kemudian menghubungkan output setiap komponen. API integrasi harus mengikuti versi Haystack yang digunakan.

## Kelebihan dan keterbatasan

Haystack menonjol dalam komposisi pipeline dan pemisahan tanggung jawab. Ini berguna untuk eksperimen RAG dengan beberapa strategi retrieval. Trade-off-nya, developer harus memahami ekosistem komponen dan menjaga kompatibilitas versi. Untuk aplikasi kecil, fungsi Python biasa mungkin lebih ringan. Framework juga tidak otomatis menjamin retrieval akurat.

## Status RAG di proyek kita

Kita sudah membangun pipeline RAG sendiri: dokumen dipecah menjadi chunk, embedding dibuat melalui Ollama, lalu disimpan dan dicari di PostgreSQL dengan pgvector. Retrieval menggabungkan pencarian vektor dan full-text search menggunakan Reciprocal Rank Fusion (RRF). Haystack belum digunakan; artikel ini membandingkan pendekatan framework dengan pipeline Python yang sudah kita rawat sendiri.

## Status RAG di proyek kita

Kita sudah membangun pipeline RAG sendiri: dokumen dipecah menjadi chunk, embedding dibuat melalui Ollama, lalu disimpan dan dicari di PostgreSQL dengan pgvector. Retrieval menggabungkan pencarian vektor dan full-text search menggunakan Reciprocal Rank Fusion (RRF). Haystack belum digunakan; artikel ini membandingkan pendekatan framework dengan pipeline Python yang sudah kita rawat sendiri.

## Kesimpulan

Saya melihat Haystack sebagai kandidat untuk membangun dan membandingkan pipeline RAG secara modular. Untuk proyek kita, adopsi masuk akal jika meningkatkan keterujian tanpa mengurangi kontrol terhadap database dan alur yang sudah berjalan.

## Referensi
- [Haystack documentation](https://docs.haystack.deepset.ai/)
- [Haystack GitHub repository](https://github.com/deepset-ai/haystack)
- [Haystack tutorials](https://haystack.deepset.ai/tutorials)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Periksa API dan integrasi berdasarkan versi Haystack yang dipakai.*