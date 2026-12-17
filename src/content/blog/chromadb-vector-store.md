---
title: "ChromaDB: Vector Database Praktis untuk Eksperimen RAG"
description: "Mengevaluasi ChromaDB untuk menyimpan embedding dan semantic search, serta membandingkannya dengan PostgreSQL dan pgvector."
slug: mengenal-chromadb
lang: id
translationKey: chromadb-vector-store
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [ChromaDB, Vector Database, Embeddings, RAG, Python]
author: Ivo Mahendra
seoTitle: "ChromaDB: Vector Database Praktis untuk Eksperimen RAG"
seoDescription: "Mengevaluasi ChromaDB untuk menyimpan embedding dan semantic search, serta membandingkannya dengan PostgreSQL dan pgvector."
---
# ChromaDB: Vector Database Praktis untuk Eksperimen RAG

Saat membangun RAG, salah satu keputusan awal adalah tempat menyimpan embedding dan cara melakukan pencarian. Ada banyak pilihan: vector database khusus, extension database relasional, atau index lokal untuk eksperimen.

## Apa itu ChromaDB?

[Chroma](https://docs.trychroma.com/) adalah database open source untuk embedding dan pencarian berbasis vector. Kita dapat menyimpan dokumen, embedding, dan metadata dalam collection, lalu melakukan query untuk menemukan item yang relevan.

Chroma dapat menjadi lapisan penyimpanan dan retrieval. Ia tidak menggantikan model generatif; aplikasi tetap perlu mengirim konteks hasil pencarian ke LLM.

## Mencoba secara lokal

~~~bash
pip install chromadb
~~~

~~~python
import chromadb

client = chromadb.PersistentClient(path="./chroma_data")
collection = client.get_or_create_collection("knowledge")

collection.add(
    ids=["doc-1", "doc-2"],
    documents=[
        "Ollama menjalankan model AI secara lokal.",
        "PostgreSQL adalah database relasional.",
    ],
)

result = collection.query(
    query_texts=["Bagaimana menjalankan model AI di komputer sendiri?"],
    n_results=2,
)

print(result["documents"])
~~~

Contoh ini menggunakan embedding function sesuai konfigurasi default Chroma. Untuk aplikasi nyata, pahami model embedding yang aktif dan pastikan query serta dokumen konsisten.

## ChromaDB dibanding pgvector

Dalam Telegram RAG Assistant v2, PostgreSQL/pgvector sudah menjadi bagian dari rancangan penyimpanan embedding. Pertanyaan pentingnya bukan sekadar apakah Chroma mudah dipakai, tetapi apakah ia memberi keuntungan cukup besar dibanding database yang sudah ada.

Chroma praktis untuk prototipe vector search yang fokus. PostgreSQL/pgvector terintegrasi dengan data relasional, transaksi, SQL, dan infrastruktur database aplikasi. Memakai dua database sekaligus menambah backup, monitoring, deployment, dan konsistensi data.

## Apa yang perlu diuji?

Bandingkan kualitas top-k retrieval, filtering metadata, waktu indexing, latency query, persistensi, backup, dan kemudahan operasional. Gunakan dokumen, embedding model, serta pertanyaan yang sama. Pola update dokumen juga penting karena workload yang sering berubah berbeda dari koleksi statis.

## Vector store yang dipakai proyek kita

Untuk penyimpanan vektor, proyek ini menggunakan PostgreSQL dengan ekstensi pgvector, bukan ChromaDB. Kita juga menggabungkan vector search dengan PostgreSQL full-text search melalui RRF. ChromaDB menarik untuk dibandingkan sebagai vector store khusus, tetapi belum menjadi dependency atau layanan di sistem Telegram kita.

## Kesimpulan

ChromaDB layak dipertimbangkan untuk eksperimen dan aplikasi dengan kebutuhan vector store sederhana. Untuk proyek kita, pgvector tetap menjadi baseline. Perpindahan perlu didukung hasil pengukuran, bukan sekadar preferensi teknologi.

## Referensi
- [Chroma documentation](https://docs.trychroma.com/)
- [Chroma GitHub repository](https://github.com/chroma-core/chroma)
- [Chroma query and get](https://docs.trychroma.com/docs/querying-collections/query-and-get)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Periksa API, persistence, dan embedding function pada versi Chroma yang digunakan.*