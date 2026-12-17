---
title: "Qdrant: Vector Search dengan Filter Metadata"
description: "Mengenal Qdrant sebagai vector database untuk semantic search, payload filtering, dan kebutuhan retrieval pada aplikasi RAG."
slug: mengenal-qdrant
lang: id
translationKey: qdrant-vector-search
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Qdrant, Vector Database, Semantic Search, RAG, Python]
author: Ivo Mahendra
seoTitle: "Qdrant: Vector Search dengan Filter Metadata"
seoDescription: "Mengenal Qdrant sebagai vector database untuk semantic search, payload filtering, dan kebutuhan retrieval pada aplikasi RAG."
---
# Qdrant: Vector Search dengan Filter Metadata

Vector database sering menjadi bagian yang tidak terlihat dalam aplikasi RAG. Sistem harus menyimpan embedding, mencari tetangga terdekat, menerapkan filter metadata, lalu mengembalikan potongan dokumen yang tepat.

## Apa itu Qdrant?

[Qdrant](https://qdrant.tech/) adalah vector database dan search engine untuk menyimpan serta mencari data berbasis vector. Data disimpan sebagai point yang memiliki vector dan payload. Payload dapat berisi metadata seperti sumber dokumen, kategori, atau identitas tenant.

Vector search yang dikombinasikan dengan filtering berguna ketika hasil pencarian harus dibatasi pada dokumen tertentu, misalnya berdasarkan koleksi atau hak akses.

## Menjalankan Qdrant

Qdrant menyediakan beberapa opsi deployment, termasuk Docker. Contoh lokal:

~~~bash
docker run -p 6333:6333 -p 6334:6334 \
  -v "$(pwd)/qdrant_storage:/qdrant/storage" \
  qdrant/qdrant
~~~

Untuk deployment nyata, jangan mengekspos API tanpa kontrol akses dan konfigurasi jaringan yang sesuai.

## Collection dan point

Collection mengelompokkan vector dengan konfigurasi tertentu, termasuk dimensi dan metric jarak. Point menyimpan vector serta payload. Saat mencari, aplikasi mengirim query vector dan dapat menyertakan filter payload.

Dimensi harus sesuai dengan model embedding. Mengganti model biasanya membutuhkan pembuatan ulang vector agar representasinya kompatibel.

## Perbandingan dengan PostgreSQL/pgvector

Telegram RAG Assistant v2 menggunakan PostgreSQL/pgvector dalam rancangan retrieval. Qdrant bisa menjadi alternatif ketika kebutuhan vector search dan filtering menjadi fokus utama.

PostgreSQL unggul dalam integrasi dengan data relasional dan SQL. Qdrant memisahkan layanan vector search agar dapat dioptimalkan secara mandiri, tetapi menambah komponen infrastruktur. Pilihan perlu diuji dengan ukuran data, filter, concurrency, dan model embedding yang sama.

## Apa yang perlu diukur?

Saya akan mengukur recall@k, precision@k jika label relevansi tersedia, latency, throughput, filtering, waktu indexing, dan resource. Skor similarity bukan ukuran kredibilitas sumber. Sistem tetap perlu menyimpan asal dokumen dan menilai kualitas sumber secara terpisah.

## Qdrant dibandingkan dengan stack aktual kita

Saat ini vector search berjalan di PostgreSQL/pgvector, disertai full-text search dan penggabungan hasil dengan RRF. Kita belum memasang atau menggunakan Qdrant. Karena itu, pembahasan Qdrant sebaiknya dibaca sebagai evaluasi alternatif terhadap kebutuhan operasional, performa, backup, dan kompleksitas tambahan—bukan migrasi yang sudah dilakukan.

## Kesimpulan

Qdrant menarik ketika vector retrieval perlu dikelola sebagai layanan khusus. Untuk proyek kita, PostgreSQL/pgvector tetap menjadi baseline. Qdrant baru layak dipilih jika hasil pengujian menunjukkan manfaat yang sepadan dengan kompleksitas tambahan.

## Referensi
- [Qdrant documentation](https://qdrant.tech/documentation/)
- [Qdrant GitHub repository](https://github.com/qdrant/qdrant)
- [Qdrant filtering](https://qdrant.tech/documentation/concepts/filtering/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Tinjau dokumentasi deployment dan keamanan sebelum menjalankan service publik.*