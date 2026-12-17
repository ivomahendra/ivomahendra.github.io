---
title: "Sentence Transformers: Embedding untuk Semantic Search"
description: "Mengenal Sentence Transformers untuk menghasilkan embedding teks dan membangun semantic search sebagai fondasi sistem RAG."
slug: mengenal-sentence-transformers
lang: id
translationKey: sentence-transformers-embeddings
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Sentence Transformers, Embeddings, Semantic Search, Python, RAG]
author: Ivo Mahendra
seoTitle: "Sentence Transformers: Embedding untuk Semantic Search"
seoDescription: "Mengenal Sentence Transformers untuk menghasilkan embedding teks dan membangun semantic search sebagai fondasi sistem RAG."
---
# Sentence Transformers: Embedding untuk Semantic Search

Pencarian kata kunci punya tempatnya sendiri. Namun, ketika pengguna menanyakan sesuatu dengan kalimat berbeda dari dokumen sumber, pencarian literal bisa melewatkan informasi yang relevan. Di sinilah embedding dan semantic search menjadi penting.

## Apa itu Sentence Transformers?

[Sentence Transformers](https://www.sbert.net/) adalah library untuk menghasilkan embedding kalimat, paragraf, dan teks. Embedding merepresentasikan teks sebagai vektor numerik. Teks yang memiliki makna berdekatan diharapkan memiliki representasi yang berdekatan dalam ruang vektor.

Dalam RAG, embedding dibuat untuk potongan dokumen dan pertanyaan pengguna. Sistem kemudian mencari vector dokumen yang paling dekat dengan vector query.

## Contoh sederhana

~~~bash
pip install -U sentence-transformers
~~~

~~~python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
sentences = [
    "Ollama menjalankan model bahasa secara lokal.",
    "PostgreSQL dapat menyimpan data relasional.",
    "Local inference runs a language model on your machine.",
]

embeddings = model.encode(sentences, normalize_embeddings=True)
print(embeddings.shape)
~~~

Model tersebut hanya contoh, bukan rekomendasi universal. Untuk korpus Bahasa Indonesia, evaluasi model multibahasa atau model yang sesuai bahasa dan domain.

## Hubungan dengan proyek kita

Telegram RAG Assistant v2 menggunakan PostgreSQL/pgvector sebagai bagian dari penyimpanan dan pencarian embedding. Karena itu, pemilihan model embedding merupakan keputusan penting.

Mengganti model embedding bukan hanya mengganti nama model. Dokumen perlu di-embed ulang agar query dan dokumen berada dalam ruang vektor yang sama. Dimensi vector, metadata, batch processing, dan waktu indexing juga perlu diperhitungkan.

Saya ingin menilai model dengan dataset pertanyaan dan dokumen yang mewakili penggunaan nyata. Ukur apakah dokumen relevan muncul di top-k, bukan hanya membandingkan angka similarity dari beberapa kalimat buatan.

## Kelebihan dan keterbatasan

Library ini menyediakan banyak model dan API yang relatif sederhana. Ia dapat dijalankan lokal dan diintegrasikan dengan vector store berbeda. Namun kualitas retrieval bergantung pada model dan data. Similarity bukan ukuran kebenaran atau kredibilitas sumber. Batas panjang input, kebutuhan memori, chunking, dan metadata tetap perlu diperhatikan.

## Embedding yang benar-benar kita gunakan

Proyek kita memang menggunakan embedding untuk RAG, tetapi bukan library Sentence Transformers. Embedding dibuat oleh Ollama menggunakan model `qwen3-embedding:0.6b`, lalu disimpan di PostgreSQL/pgvector. Jadi pengalaman implementasi yang bisa saya ceritakan adalah integrasi embedding melalui Ollama dan konsekuensi konsistensi dimensi/model, sedangkan Sentence Transformers menjadi alternatif yang dibahas.

## Embedding yang benar-benar kita gunakan

Proyek kita memang menggunakan embedding untuk RAG, tetapi bukan library Sentence Transformers. Embedding dibuat oleh Ollama menggunakan model `qwen3-embedding:0.6b`, lalu disimpan di PostgreSQL/pgvector. Jadi pengalaman implementasi yang bisa saya ceritakan adalah integrasi embedding melalui Ollama dan konsekuensi konsistensi dimensi/model, sedangkan Sentence Transformers menjadi alternatif yang dibahas.

## Kesimpulan

Embedding adalah komponen penting dalam RAG meskipun tidak terlihat oleh pengguna. Sentence Transformers menyediakan alat untuk bereksperimen, tetapi keputusan akhir harus berdasarkan evaluasi retrieval pada data kita sendiri.

## Referensi
- [Sentence Transformers documentation](https://www.sbert.net/)
- [Pretrained models](https://www.sbert.net/docs/sentence_transformer/pretrained_models.html)
- [Semantic search example](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Verifikasi model, lisensi, dan dimensi embedding sebelum digunakan pada index produksi.*