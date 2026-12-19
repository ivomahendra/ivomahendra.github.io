---
title: "Hybrid Search: Menggabungkan Dense Retrieval dan BM25"
description: >-
  Membangun hybrid search dengan embedding, BM25, dan Reciprocal Rank Fusion
  untuk meningkatkan retrieval pada aplikasi RAG.
slug: hybrid-search-dense-sparse-retrieval
lang: id
translationKey: hybrid-search-dense-sparse-retrieval
pubDate: 2026-12-18
updatedDate: 2026-12-19
draft: true
category: Artificial Intelligence
tags:
  - Hybrid Search
  - BM25
  - Dense Retrieval
  - Sparse Retrieval
  - RAG
  - Qdrant
  - PostgreSQL
cover: "/uploads/Hybrid Search: Menggabungkan Dense Retrieval dan BM25.jpeg"
coverAlt: "Hybrid Search: Menggabungkan Dense Retrieval dan BM25"
author: Ivo Mahendra
seoTitle: Hybrid Search dengan Dense Retrieval, BM25, dan RRF
seoDescription: >-
  Pelajari perbedaan dense dan sparse retrieval, contoh BM25 dan cosine search,
  serta penggabungan hasil menggunakan RRF.
---
# Hybrid Search: Menggabungkan Dense Retrieval dan BM25

Semantic search dapat menemukan dokumen yang maknanya mirip meskipun kata-katanya berbeda. Namun, pencarian semantik kadang kurang kuat untuk kode error, nama produk, nomor versi, identifier, atau istilah yang harus cocok persis. Sebaliknya, pencarian lexical dapat melewatkan dokumen yang memakai sinonim.

Hybrid search menggabungkan dua pendekatan tersebut agar sistem tidak bergantung pada satu jenis sinyal.

## Dense dan sparse retrieval

**Dense retrieval** mengubah query dan dokumen menjadi embedding padat. Kedekatan vektor digunakan untuk menemukan makna yang mirip. Pendekatan ini membantu ketika kata-kata berbeda tetapi maksudnya sama.

**Sparse retrieval** merepresentasikan teks dengan fitur yang sebagian besar bernilai nol. Pencarian lexical seperti BM25 memberi bobot berdasarkan kecocokan istilah dan statistik kemunculannya. Ini membantu untuk istilah teknis, nama, dan kata yang jarang.

Keduanya saling melengkapi, tetapi tidak otomatis menghasilkan ranking dengan skala skor yang sebanding.

## Kapan hybrid search berguna?

Gunakan hybrid search ketika pengguna menanyakan istilah yang bisa berupa konsep sekaligus identifier, misalnya nama model, versi library, kode error, nama API, atau potongan konfigurasi. Untuk korpus kecil dengan bahasa konsisten, pencarian lexical atau dense saja mungkin sudah cukup. Ukur manfaatnya sebelum menambah kompleksitas.

## Contoh BM25 dan dense retrieval di Python

Instal dependensi:

```bash
pip install -U rank-bm25 ollama numpy
```

Contoh ini memakai BM25 dari rank-bm25 dan embedding Ollama. Ia menghitung ranking secara terpisah, kemudian menggabungkan peringkat menggunakan Reciprocal Rank Fusion (RRF).

```python
import numpy as np
import ollama
from rank_bm25 import BM25Okapi

documents = [
    "Ollama menjalankan model bahasa secara lokal.",
    "PostgreSQL menggunakan SQL untuk mengelola data relasional.",
    "Qwen3 embedding menghasilkan vektor untuk semantic search.",
    "Pesan error HTTP 429 menunjukkan rate limit.",
]

tokenized = [text.lower().split() for text in documents]
bm25 = BM25Okapi(tokenized)

query = "error HTTP 429 pada API"
lexical_scores = bm25.get_scores(query.lower().split())
lexical_order = np.argsort(lexical_scores)[::-1].tolist()

def embed(text: str) -> np.ndarray:
    result = ollama.embed(
        model="qwen3-embedding:0.6b",
        input=text,
    )
    vector = np.asarray(result["embeddings"][0], dtype=np.float32)
    norm = np.linalg.norm(vector)
    return vector / norm if norm else vector

doc_vectors = [embed(text) for text in documents]
query_vector = embed(query)
dense_scores = [float(np.dot(query_vector, vector)) for vector in doc_vectors]
dense_order = np.argsort(dense_scores)[::-1].tolist()

def rrf(rankings, k=60):
    fused = {}
    for ranking in rankings:
        for rank, doc_id in enumerate(ranking, start=1):
            fused[doc_id] = fused.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(fused, key=fused.get, reverse=True)

for doc_id in rrf([lexical_order, dense_order]):
    print(doc_id, documents[doc_id])
```

Ini demonstrasi edukatif, bukan benchmark. Tokenisasi dengan split sederhana belum menangani stemming, bahasa campuran, atau kode dengan baik. Untuk produksi, gunakan tokenizer dan konfigurasi BM25 yang sesuai korpus. Contoh juga menghitung embedding setiap dokumen saat program berjalan; sistem nyata harus melakukan indexing sekali dan menyimpan vector.

## Mengapa menggunakan Reciprocal Rank Fusion?

Skor BM25 dan cosine similarity memiliki skala berbeda. Menjumlahkan skor mentah tanpa normalisasi dapat membuat satu retriever mendominasi. RRF menggabungkan posisi dokumen pada beberapa daftar ranking:

```text
RRF(document) = sum(1 / (k + rank))
```

Dokumen yang muncul tinggi di beberapa daftar mendapat skor gabungan lebih tinggi. Parameter k mengatur seberapa cepat kontribusi ranking menurun. RRF sederhana dan tidak memerlukan kalibrasi skor, tetapi tetap perlu dievaluasi terhadap label relevansi.

## Hybrid search dengan Qdrant dan PostgreSQL

Qdrant mendukung pola hybrid query yang menggabungkan dense dan sparse vector serta fusion. Dokumentasi resminya menyediakan tutorial hybrid search. PostgreSQL juga dapat menggabungkan pgvector dengan full-text search. Perlu dicatat bahwa PostgreSQL full-text ranking bukan otomatis BM25; pahami algoritme yang digunakan sebelum menyebutnya BM25.

Dalam proyek [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), vector retrieval dan PostgreSQL full-text search digabungkan menggunakan RRF. Ini contoh implementasi hybrid retrieval yang sudah ada pada proyek sendiri. Repository [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) juga dapat diperiksa untuk komponen hybrid search dan test.

## Cara mengevaluasi hybrid retrieval

Bandingkan tiga baseline pada query dan korpus yang sama:

1. Dense retrieval saja.
2. Lexical/BM25 saja.
3. Hybrid dengan metode fusion.

Gunakan Recall@k, Precision@k, MRR atau nDCG, serta latensi p50/p95. Buat kelompok query: pertanyaan konseptual, istilah persis, identifier, kode error, dan campuran Bahasa Indonesia-Inggris. Periksa juga hasil yang tidak relevan dan dokumen penting yang terlewat.

Jangan hanya mengukur jumlah hasil. Yang penting adalah apakah dokumen relevan muncul di posisi yang membantu aplikasi menjawab pertanyaan.

## Kelebihan, keterbatasan, dan kapan memilih

**Kelebihan:** dense retrieval membantu sinonim dan makna; lexical retrieval kuat pada istilah persis; fusion menggabungkan sinyal komplementer.

**Keterbatasan:** dua retriever menambah biaya indexing, query, penyimpanan, dan debugging. Kualitas bergantung pada tokenisasi, model embedding, chunking, dan parameter fusion.

Pilih hybrid search jika query pengguna bervariasi dan baseline menunjukkan satu metode sering melewatkan hasil penting. Jika dense atau lexical sudah memenuhi kebutuhan dengan latensi lebih rendah, jangan menambah komponen hanya karena arsitekturnya terlihat lebih canggih.

## Referensi

- [Qdrant hybrid search](https://qdrant.tech/documentation/search/hybrid-queries/)
- [Qdrant hybrid search tutorial](https://qdrant.tech/documentation/beginner-tutorials/hybrid-search-fastembed/)
- [pgvector hybrid search](https://github.com/pgvector/pgvector#hybrid-search)
- [rank-bm25](https://github.com/dorianbrown/rank_bm25)
- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)