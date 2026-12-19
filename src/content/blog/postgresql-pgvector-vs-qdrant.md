---
title: "PostgreSQL pgvector vs Qdrant: Memilih Vector Store untuk RAG"
description: >-
  Perbandingan PostgreSQL dengan pgvector dan Qdrant dari sisi arsitektur,
  query, indexing, operasi, serta contoh implementasi.
slug: postgresql-pgvector-vs-qdrant
lang: id
translationKey: postgresql-pgvector-vs-qdrant
pubDate: 2026-12-18
updatedDate: 2026-12-19
draft: true
category: Artificial Intelligence
tags:
  - PostgreSQL
  - pgvector
  - Qdrant
  - Vector Database
  - RAG
  - Python
cover: >-
  /uploads/ilustrasi PostgreSQL pgvector vs Qdrant: Memilih Vector Store untuk
  RAG.jpeg
coverAlt: "PostgreSQL pgvector vs Qdrant: Memilih Vector Store untuk RAG"
author: Ivo Mahendra
seoTitle: "pgvector vs Qdrant: Vector Database untuk RAG"
seoDescription: >-
  Bandingkan pgvector dan Qdrant untuk RAG: contoh SQL dan Python, trade-off
  performa, operasional, dan panduan memilih.
---
# PostgreSQL pgvector vs Qdrant: Memilih Vector Store untuk RAG

Memilih tempat menyimpan embedding adalah keputusan arsitektur yang berdampak pada query, backup, deployment, dan pemeliharaan. Dua pilihan yang sering dibandingkan adalah [pgvector](https://github.com/pgvector/pgvector), ekstensi vector untuk PostgreSQL, dan [Qdrant](https://qdrant.tech/), database khusus vector search.

Keduanya dapat mendukung retrieval untuk RAG, tetapi pendekatan dan konsekuensi operasionalnya berbeda.

## Apa itu pgvector dan Qdrant?

**pgvector** adalah ekstensi PostgreSQL yang menambahkan tipe data vector, operator jarak, serta index approximate nearest neighbor seperti HNSW dan IVFFlat. Data embedding dapat berada di tabel yang sama dengan metadata relasional.

**Qdrant** adalah vector search engine dengan konsep collection, point, vector, dan payload. Ia menyediakan layanan khusus untuk vector search, filtering, serta dense dan sparse retrieval.

Keduanya bukan embedding model dan bukan LLM. Aplikasi tetap memerlukan model untuk mengubah teks menjadi vector dan model generatif untuk menyusun jawaban.

## Perbedaan arsitektur

| Aspek | PostgreSQL + pgvector | Qdrant |
| ----------- | ------------------------------------------------- | -------------------------------------------------------- |
| Bentuk | Ekstensi di database relasional | Service vector database tersendiri |
| Data | Tabel, kolom vector, SQL, JOIN | Collection, point, payload |
| Kelebihan | Satu sistem untuk data relasional dan vector | Fitur vector search menjadi fokus utama |
| Operasional | Memakai backup, transaksi, dan tooling PostgreSQL | Perlu operasi service, backup, dan monitoring tersendiri |
| Pencarian | Exact dan approximate; dapat digabung SQL/FTS | Dense, sparse, filtering, hybrid query |
| Cocok untuk | Aplikasi yang sudah berpusat pada PostgreSQL | Aplikasi dengan kebutuhan retrieval khusus dan terpisah |

Tabel ini adalah gambaran umum, bukan klaim bahwa salah satu selalu lebih cepat. Hasil sangat bergantung pada jumlah vector, dimensi, filter, hardware, konfigurasi index, dan pola query.

## Contoh pgvector

Aktifkan extension dan buat tabel sederhana:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
    id bigserial PRIMARY KEY,
    content text NOT NULL,
    source text NOT NULL,
    embedding vector(3) NOT NULL
);

INSERT INTO documents (content, source, embedding)
VALUES
    ('Ollama menjalankan model lokal', 'ollama.md', '[0.1, 0.2, 0.3]'),
    ('PostgreSQL menyimpan data relasional', 'postgres.md', '[0.8, 0.1, 0.2]');

SELECT id, content, source
FROM documents
ORDER BY embedding <=> '[0.1, 0.2, 0.25]'::vector
LIMIT 5;
```

Dimensi 3 hanya untuk demonstrasi SQL. Pada aplikasi nyata, dimensi kolom harus sama dengan output model embedding. Operator &lt;=&gt; menghitung cosine distance; semakin kecil jarak, semakin dekat menurut metric tersebut.

Untuk skala lebih besar, pgvector menyediakan index HNSW dan IVFFlat. Index approximate dapat mempercepat pencarian dengan trade-off recall, sehingga perlu diukur terhadap pencarian exact.

## Contoh Qdrant

Jalankan Qdrant lokal dan pasang client:

```bash
docker run --rm -p 6333:6333 -p 6334:6334 qdrant/qdrant
pip install -U qdrant-client
```

Contoh ringkas membuat collection dan menyimpan point:

```python
from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")

client.create_collection(
    collection_name="documents",
    vectors_config=models.VectorParams(
        size=3,
        distance=models.Distance.COSINE,
    ),
)

client.upsert(
    collection_name="documents",
    points=[
        models.PointStruct(
            id=1,
            vector=[0.1, 0.2, 0.3],
            payload={"text": "Ollama menjalankan model lokal", "source": "ollama.md"},
        ),
        models.PointStruct(
            id=2,
            vector=[0.8, 0.1, 0.2],
            payload={"text": "PostgreSQL menyimpan data relasional", "source": "postgres.md"},
        ),
    ],
)

result = client.query_points(
    collection_name="documents",
    query=[0.1, 0.2, 0.25],
    limit=5,
).points

for point in result:
    print(point.score, point.payload)
```

Vector tiga dimensi di sini juga hanya data dummy. Pada implementasi nyata, ganti dengan embedding model yang konsisten dan simpan teks serta metadata yang diperlukan.

## Bagaimana cara membandingkan dengan adil?

Gunakan korpus, embedding model, dimensi, query, filter, dan hardware yang sama. Ukur:

- Recall@k terhadap label relevansi.
- Latensi p50 dan p95.
- Throughput pada konkurensi yang realistis.
- Waktu indexing dan pembaruan dokumen.
- Penggunaan RAM, CPU, dan disk.
- Efek filter metadata.
- Backup, restore, dan kompleksitas deployment.

Pisahkan pengukuran kualitas retrieval dari kredibilitas sumber. Similarity score bukan indikator bahwa dokumen benar.

## Pengalaman dari repository kita

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) menggunakan PostgreSQL/pgvector bersama full-text search dan penggabungan hasil dengan RRF. Ini memberi baseline konkret untuk menilai apakah layanan vector database terpisah benar-benar diperlukan.

Kita belum boleh menyimpulkan Qdrant lebih baik atau lebih buruk tanpa benchmark pada workload yang sama. Repository [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) juga dapat diperiksa untuk contoh komponen vector store dan pengujian retrieval.

## Kapan memilih masing-masing?

Pilih **pgvector** jika aplikasi sudah memakai PostgreSQL, data relasional dan embedding perlu di-query bersama, skala masih sesuai kapasitas database, dan tim ingin mengurangi jumlah service.

Pilih **Qdrant** jika vector search menjadi layanan tersendiri, kebutuhan filtering dan hybrid retrieval menjadi dominan, atau hasil benchmark menunjukkan keuntungan operasional/performa yang sepadan dengan service tambahan.

Keduanya juga dapat hidup berdampingan, tetapi sinkronisasi data, konsistensi, backup, dan failure mode menjadi lebih kompleks.

## Referensi

- [pgvector README dan dokumentasi](https://github.com/pgvector/pgvector)
- [pgvector Python client](https://github.com/pgvector/pgvector-python)
- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant filtering](https://qdrant.tech/documentation/search/filtering/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)