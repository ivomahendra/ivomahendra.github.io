---
title: "Sentence Transformers: Embedding untuk Semantic Search dan RAG"
description: >-
  Panduan Sentence Transformers: cara kerja embedding, memilih model, membangun
  semantic search, dan mengevaluasi kecocokannya untuk RAG.
slug: mengenal-sentence-transformers
lang: id
translationKey: sentence-transformers-embeddings
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags:
  - Sentence Transformers
  - Embeddings
  - Semantic Search
  - Python
  - RAG
cover: "/uploads/Sentence Transformers: Embedding untuk Semantic Search dan RAG.jpeg"
coverAlt: "Sentence Transformers: Embedding untuk Semantic Search dan RAG"
author: Ivo Mahendra
seoTitle: Sentence Transformers untuk Embedding dan Semantic Search
seoDescription: >-
  Pelajari embedding dengan Sentence Transformers, contoh semantic search
  Python, evaluasi model, dan kapan memilihnya untuk RAG.
---
# Sentence Transformers: Embedding untuk Semantic Search dan RAG

Pencarian kata kunci bekerja baik ketika pengguna memakai istilah yang sama dengan dokumen. Namun, pertanyaan seperti “bagaimana menjalankan model AI tanpa internet?” mungkin perlu menemukan dokumen yang memakai frasa “inferensi LLM secara lokal”. Pencarian semantik membantu menjembatani perbedaan istilah tersebut.

Artikel ini membahas Sentence Transformers dari sudut pandang implementasi: konsep embedding, pemakaian model, contoh pencarian, evaluasi, dan kapan library ini menjadi pilihan yang tepat.

## Apa itu Sentence Transformers?

[Sentence Transformers](https://www.sbert.net/) adalah library Python untuk menghasilkan embedding teks dan membandingkan kemiripan semantik. Embedding mengubah kalimat atau potongan dokumen menjadi deretan angka (vektor). Teks yang memiliki makna berdekatan diharapkan berada berdekatan dalam ruang vektor.

Pada RAG, embedding dibuat untuk potongan dokumen saat proses indexing. Pertanyaan pengguna juga diubah menjadi embedding. Sistem kemudian mencari potongan dengan vektor terdekat, lalu memberikan konteks tersebut kepada LLM.

Embedding bukan model yang menjawab pertanyaan. Tugasnya adalah merepresentasikan teks agar pencarian berdasarkan makna dapat dilakukan.

## Kegunaan dan kapan dipakai

Sentence Transformers berguna untuk:
- Semantic search pada dokumentasi, FAQ, dan knowledge base.
- Retrieval awal untuk aplikasi RAG.
- Deduplication dan pencarian teks yang mirip.
- Clustering atau pengelompokan kalimat.
- Reranking dengan model cross-encoder yang tersedia dalam ekosistemnya.

Pilih model berdasarkan bahasa, domain, batas panjang input, lisensi, ukuran model, kebutuhan memori, dan latensi. Model kecil dapat lebih cepat, tetapi belum tentu paling relevan untuk korpus Bahasa Indonesia atau istilah teknis tertentu.

## Instalasi dan contoh semantic search

Buat virtual environment, lalu pasang library:

~~~bash
python -m venv .venv
source .venv/bin/activate
pip install -U sentence-transformers
~~~

Contoh berikut meng-encode beberapa dokumen dan mengurutkan hasil berdasarkan cosine similarity:

~~~python
from sentence_transformers import SentenceTransformer
from sentence_transformers.util import cos_sim

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")

documents = [
    "Ollama menjalankan model bahasa secara lokal.",
    "PostgreSQL adalah sistem database relasional.",
    "Embedding mengubah teks menjadi representasi vektor.",
]
query = "Bagaimana mencari dokumen berdasarkan makna kalimat?"

doc_vectors = model.encode(documents, normalize_embeddings=True)
query_vector = model.encode([query], normalize_embeddings=True)

scores = cos_sim(query_vector, doc_vectors)[0]
ranked = sorted(
    zip(documents, scores.tolist()),
    key=lambda item: item[1],
    reverse=True,
)

for text, score in ranked:
    print(f"{score:.4f} | {text}")
~~~

Nama model di atas hanya contoh untuk demonstrasi. Sebelum dipakai pada data nyata, periksa model card, lisensi, bahasa yang didukung, dan batas input. Untuk retrieval produksi, gunakan dataset pertanyaan yang mencerminkan kebutuhan pengguna.

## Menggunakan embedding untuk RAG

Alur sederhananya:

1. Ekstrak teks dari sumber.
2. Pecah teks menjadi chunk dengan ukuran dan overlap yang sesuai.
3. Buat embedding setiap chunk.
4. Simpan embedding beserta teks dan metadata sumber.
5. Saat ada pertanyaan, buat embedding query dengan model yang sama.
6. Cari top-k chunk, lalu susun konteks untuk LLM.
7. Catat sumber yang dipakai agar jawaban dapat ditelusuri.

Gunakan model embedding yang sama untuk indexing dan query. Jika model diganti, lakukan embedding ulang pada seluruh dokumen yang berada di index terkait. Jangan mencampur vektor dari model atau ruang embedding yang tidak kompatibel.

## Contoh implementasi yang benar-benar kita gunakan

Pada [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), embedding dibuat melalui Ollama dengan model qwen3-embedding:0.6b dan disimpan di PostgreSQL/pgvector. Jadi, proyek tersebut bukan implementasi Sentence Transformers. Ia menjadi contoh nyata integrasi embedding lokal, konsistensi dimensi, proses indexing, dan retrieval.

Alternatif yang dapat dibandingkan adalah [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant), yang memiliki bagian knowledge ingestion, embedding, hybrid search, vector store, dan pengujian. Baca implementasi repository sebelum mengadaptasi kode; struktur dan dependensi dapat berubah.

Dokumentasi resmi Ollama menjelaskan endpoint /api/embed dan anjuran memakai model yang sama untuk dokumen serta query: [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings).

## Cara mengevaluasi model

Jangan memilih model hanya karena satu skor cosine terlihat tinggi. Siapkan kumpulan query dan dokumen relevan, lalu ukur:
- Recall@k: apakah dokumen relevan berhasil masuk ke hasil teratas?
- Precision@k: seberapa banyak hasil teratas memang relevan?
- MRR atau nDCG: apakah dokumen paling relevan muncul lebih awal?
- Latensi dan penggunaan RAM/CPU.
- Kualitas untuk Bahasa Indonesia, istilah teknis, singkatan, dan query panjang.

Skor similarity menunjukkan kedekatan representasi, bukan bukti bahwa isi dokumen benar atau sumbernya kredibel. Nilai relevansi retrieval dan kredibilitas sumber secara terpisah.

## Kelebihan, keterbatasan, dan alternatif

**Kelebihan:** API Python sederhana, pilihan model luas, dapat dijalankan lokal, dan tidak mengunci penyimpanan ke satu vector database.

**Keterbatasan:** model tetap memerlukan RAM/CPU atau akselerator; kualitas bergantung pada data dan model; pemilihan model dan chunking perlu diuji. Model yang diunduh juga memiliki lisensi dan kebutuhan penyimpanan masing-masing.

Alternatifnya antara lain embedding melalui Ollama untuk workflow lokal terpadu, API embedding hosted untuk mengurangi beban perangkat, atau model embedding lain yang dioptimalkan untuk bahasa/domain tertentu.

## Kapan sebaiknya memilih Sentence Transformers?

Pilih Sentence Transformers ketika aplikasi Python membutuhkan kontrol langsung atas pemilihan model embedding, proses batch, dan eksperimen retrieval; ketika data perlu diproses lokal; atau ketika ingin menggabungkan embedding dengan vector store pilihan sendiri.

Jika tujuan hanya mencoba semantic search sederhana dan model sudah tersedia melalui Ollama, memakai endpoint embedding Ollama bisa lebih ringkas. Pilihan terbaik ditentukan oleh hasil benchmark pada data sendiri, bukan popularitas framework.

## Referensi

- [Sentence Transformers documentation](https://www.sbert.net/)
- [Pretrained models](https://www.sbert.net/docs/sentence_transformer/pretrained_models.html)
- [Semantic search guide](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html)
- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
