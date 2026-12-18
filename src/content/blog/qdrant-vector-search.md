---
title: "Qdrant: Vector Database, Filtering, dan Retrieval untuk RAG"
description: "Panduan praktis Qdrant: collection, point, embedding, payload filter, semantic search, dan pertimbangannya dibanding PostgreSQL."
slug: mengenal-qdrant
lang: id
translationKey: qdrant-vector-search
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags: [Qdrant, Vector Database, Semantic Search, RAG, Python]
author: Ivo Mahendra
seoTitle: "Mengenal Qdrant untuk Vector Search dan RAG"
seoDescription: "Pelajari konsep Qdrant, contoh Python yang dapat dijalankan, metadata filtering, evaluasi retrieval, serta kapan memilih Qdrant."
---
# Qdrant: Vector Database, Filtering, dan Retrieval untuk RAG

Vector database membantu aplikasi menemukan potongan dokumen berdasarkan kedekatan embedding. Dalam RAG, kemampuan ini penting ketika pertanyaan pengguna tidak memakai kata yang sama dengan dokumen sumber. Namun pencarian vektor saja tidak cukup: aplikasi juga perlu metadata, pembatasan akses, pengukuran kualitas, dan pengelolaan data.

## Apa itu Qdrant?

[Qdrant](https://qdrant.tech/) adalah vector search engine dan database untuk menyimpan serta mencari vektor. Unit datanya disebut point, yang dapat berisi ID, satu atau lebih vector, dan payload. Payload menyimpan metadata seperti sumber dokumen, kategori, bahasa, atau tenant.

Collection mengelompokkan point dengan konfigurasi vector seperti dimensi dan distance metric. Qdrant mendukung dense vector, sparse vector, named vectors, filtering, dan hybrid retrieval. Detail fitur dapat berbeda menurut versi dan mode deployment, jadi gunakan dokumentasi versi yang dipakai.

## Kapan Qdrant berguna?

Qdrant layak dipertimbangkan ketika:
- Semantic search merupakan fungsi utama aplikasi.
- Dataset dan traffic retrieval berkembang sehingga layanan pencarian perlu diskalakan terpisah.
- Metadata filtering merupakan bagian penting dari query.
- Aplikasi membutuhkan dense dan sparse retrieval atau beberapa vector per point.
- Tim ingin memisahkan siklus operasional vector search dari database transaksi.

Qdrant bukan pengganti LLM. Ia menyimpan dan mencari representasi data; aplikasi tetap bertanggung jawab membuat embedding, menyusun prompt, menghasilkan jawaban, dan memeriksa sumber.

## Menjalankan Qdrant secara lokal

Untuk eksperimen, jalankan container lokal. Simpan data di volume dan jangan membuka service ke jaringan publik tanpa autentikasi serta konfigurasi keamanan yang tepat.

~~~bash
docker run --rm -p 6333:6333 -p 6334:6334 \
  -v "$PWD/qdrant_storage:/qdrant/storage" \
  qdrant/qdrant
~~~

Pasang client Python:

~~~bash
pip install -U qdrant-client sentence-transformers
~~~

## Contoh implementasi semantic search

Contoh ini memakai Sentence Transformers sebagai pembuat embedding dan Qdrant local mode dalam memori. Ini sengaja dibuat sederhana agar dapat dijalankan tanpa server terpisah; data akan hilang ketika proses selesai.

~~~python
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient, models

encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
documents = [
    {"id": 1, "text": "Ollama menjalankan model AI secara lokal.", "source": "ollama"},
    {"id": 2, "text": "PostgreSQL adalah database relasional.", "source": "database"},
    {"id": 3, "text": "Embedding merepresentasikan teks sebagai vektor.", "source": "rag"},
]

vectors = encoder.encode(
    [item["text"] for item in documents],
    normalize_embeddings=True,
)

client = QdrantClient(":memory:")
client.create_collection(
    collection_name="knowledge",
    vectors_config=models.VectorParams(
        size=encoder.get_sentence_embedding_dimension(),
        distance=models.Distance.COSINE,
    ),
)

client.upload_points(
    collection_name="knowledge",
    points=[
        models.PointStruct(
            id=item["id"],
            vector=vector.tolist(),
            payload={"text": item["text"], "source": item["source"]},
        )
        for item, vector in zip(documents, vectors)
    ],
)

query_vector = encoder.encode(
    "Bagaimana mencari informasi tentang model AI lokal?",
    normalize_embeddings=True,
).tolist()

hits = client.query_points(
    collection_name="knowledge",
    query=query_vector,
    limit=3,
).points

for hit in hits:
    print(hit.score, hit.payload)
~~~

Untuk penyimpanan persisten, gunakan Qdrant server dan inisialisasi client dengan URL service. Periksa dokumentasi client karena API dapat berubah antarversi.

## Collection, payload, dan filtering

Payload memungkinkan aplikasi membatasi hasil berdasarkan atribut yang tidak selalu tertangkap embedding. Contohnya, pengguna hanya boleh mencari dokumen milik organisasinya. Buat payload index untuk field yang sering dipakai sebagai filter agar pencarian lebih efisien.

Jangan menganggap filter metadata sebagai pengganti otorisasi aplikasi. Identitas pengguna dan hak akses harus divalidasi di backend; jangan menerima tenant_id dari klien tanpa pemeriksaan.

## Cara mengevaluasi Qdrant

Uji dengan korpus, embedding model, dan query yang sama dengan baseline. Catat:
- Recall@k dan precision@k dari label relevansi.
- Latensi p50/p95 pada beban realistis.
- Waktu ingestion dan re-indexing.
- Penggunaan RAM, CPU, dan disk.
- Dampak filter metadata dan ukuran payload.
- Prosedur backup, restore, serta upgrade.

Jangan membandingkan skor similarity lintas model sebagai ukuran kebenaran. Simpan provenance dokumen dan nilai kredibilitas penerbit secara terpisah dari relevansi retrieval.

## Qdrant dibandingkan stack proyek kita

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) saat ini memakai PostgreSQL/pgvector untuk vector search dan full-text search, lalu menggabungkan hasil melalui Reciprocal Rank Fusion (RRF). Qdrant belum menjadi komponen yang digunakan dalam proyek tersebut. Karena itu, repository ini menjadi baseline nyata untuk membandingkan kebutuhan, bukan bukti bahwa migrasi ke Qdrant telah dilakukan.

Untuk eksperimen tambahan, [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) memiliki modul knowledge ingestion, embeddings, hybrid retrieval, vector store, dan test. Periksa implementasi aktual sebelum mengadaptasinya.

## Kelebihan, keterbatasan, dan alternatif

**Kelebihan:** fokus pada vector search, filtering payload, dukungan dense/sparse vector, serta API client lintas bahasa.

**Keterbatasan:** menambah service yang harus dipantau, diamankan, dicadangkan, dan diperbarui. Tim juga perlu merancang sinkronisasi data dengan database utama.

Jika data relasional dan pencarian vektor masih sederhana, PostgreSQL dengan pgvector dapat mengurangi jumlah komponen. Jika kebutuhan utama adalah retrieval skala besar dengan operasi khusus vector search, Qdrant layak diuji. Pilih berdasarkan benchmark dan beban operasional, bukan sekadar fitur.

## Referensi

- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant local quickstart](https://qdrant.tech/documentation/quickstart/)
- [Qdrant filtering](https://qdrant.tech/documentation/search/filtering/)
- [Qdrant hybrid queries](https://qdrant.tech/documentation/search/hybrid-queries/)
- [Qdrant GitHub repository](https://github.com/qdrant/qdrant)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
