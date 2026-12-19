---
title: "Reranking dan Evaluasi RAG: Mengukur Retrieval, Bukan Sekadar Jawaban"
description: >-
  Panduan reranking dan evaluasi RAG dengan cross-encoder serta Ragas: konsep,
  contoh alur, metrik, dan batasan evaluasi otomatis.
slug: mengenal-ragas
lang: id
translationKey: ragas-rag-evaluation
pubDate: 2026-12-14
updatedDate: 2026-12-18
draft: false
category: Artificial Intelligence
tags:
  - Ragas
  - Reranking
  - RAG Evaluation
  - LLM Evaluation
  - Testing
  - AI Engineering
cover: >-
  /uploads/Reranking dan Evaluasi RAG: Mengukur Retrieval, Bukan Sekadar
  Jawaban.jpeg
coverAlt: "Reranking dan Evaluasi RAG: Mengukur Retrieval, Bukan Sekadar Jawaban"
author: Ivo Mahendra
seoTitle: Reranking dan Evaluasi RAG dengan Ragas
seoDescription: >-
  Pelajari reranking, cross-encoder, metrik evaluasi RAG, contoh penggunaan
  Ragas, dan cara menilai kualitas retrieval secara terpisah.
---
# Reranking dan Evaluasi RAG: Mengukur Retrieval, Bukan Sekadar Jawaban

Chatbot dapat menghasilkan jawaban yang terdengar meyakinkan meskipun dokumen yang diambil tidak relevan. Sebaliknya, retriever dapat menemukan dokumen yang tepat tetapi model gagal menggunakannya. Karena itu, kualitas RAG perlu diperiksa pada beberapa tahap: retrieval, ranking, dan generation.

Artikel ini menggabungkan dua teknik yang saling melengkapi: reranking untuk memperbaiki urutan kandidat dokumen dan evaluasi untuk mengukur apakah perubahan benar-benar membantu.

## Apa itu reranking?

Retriever awal biasanya mengambil sejumlah kandidat dengan cepat, misalnya top 20 berdasarkan cosine similarity atau gabungan pencarian kata kunci dan vector. Reranker kemudian menilai pasangan query-dokumen dengan model yang lebih mahal tetapi lebih teliti, lalu mengurutkan ulang kandidat tersebut.

Bi-encoder membuat embedding query dan dokumen secara terpisah. Cross-encoder memproses pasangan query dan dokumen bersama-sama sehingga dapat menilai interaksi token secara lebih langsung. Karena lebih mahal, cross-encoder biasanya diterapkan pada kandidat hasil retrieval, bukan seluruh korpus.

## Kapan reranking berguna?

Reranking layak dicoba ketika:
- Dokumen relevan sering masuk kandidat, tetapi posisinya terlalu rendah.
- Query berisi istilah teknis atau konteks yang perlu dibandingkan lebih detail.
- Top-k retrieval terlalu banyak memberi konteks yang tidak diperlukan.
- Latensi tambahan masih dapat diterima.

Reranking tidak memperbaiki dokumen yang tidak pernah ditemukan retriever awal. Jika recall tahap pertama rendah, perbaiki parsing, chunking, embedding, filter, atau candidate depth terlebih dahulu.

## Contoh cross-encoder dengan Sentence Transformers

Instal library:

~~~bash
pip install -U sentence-transformers
~~~

Contoh berikut mengurutkan ulang kandidat. Nama model merupakan contoh; periksa dukungan bahasa, lisensi, ukuran, dan model card sebelum memilihnya.

~~~python
from sentence_transformers import CrossEncoder

query = "Bagaimana menjalankan model AI secara lokal?"
candidates = [
    "PostgreSQL menyimpan data dalam tabel relasional.",
    "Ollama dapat menjalankan model bahasa pada komputer sendiri.",
    "Embedding mengubah teks menjadi representasi numerik.",
]

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
pairs = [(query, text) for text in candidates]
scores = reranker.predict(pairs)

ranked = sorted(
    zip(candidates, scores),
    key=lambda item: float(item[1]),
    reverse=True,
)

for text, score in ranked:
    print(f"{float(score):.4f} | {text}")
~~~

Model contoh tersebut dilatih untuk data berbahasa Inggris. Untuk korpus Bahasa Indonesia, pilih dan evaluasi model multilingual atau model yang sesuai. Skor reranker bersifat relatif terhadap model dan bukan probabilitas kebenaran.

## Apa itu Ragas?

[Ragas](https://docs.ragas.io/) adalah framework untuk mengevaluasi aplikasi LLM dan RAG. Ragas menyediakan metrik yang membantu memeriksa apakah konteks yang ditemukan relevan, apakah jawaban didukung konteks, dan apakah jawaban sesuai pertanyaan. Nama serta API metrik dapat berubah; ikuti dokumentasi versi yang dipasang.

## Contoh alur evaluasi Ragas

Evaluasi memerlukan dataset yang merepresentasikan pertanyaan nyata. Setiap sampel dapat memuat pertanyaan, konteks hasil retrieval, jawaban sistem, dan reference answer bila tersedia. Contoh berikut mengikuti pola dataset dan evaluasi pada dokumentasi Ragas; integrasi LLM evaluator perlu disesuaikan dengan provider yang digunakan.

~~~bash
pip install -U ragas langchain-ollama
~~~

~~~python
from langchain_ollama import ChatOllama
from ragas import EvaluationDataset, evaluate
from ragas.llms import LangchainLLMWrapper
from ragas.metrics import Faithfulness, FactualCorrectness

samples = [
    {
        "user_input": "Apa fungsi vector database?",
        "retrieved_contexts": [
            "Vector database menyimpan dan mencari representasi data berbentuk vektor."
        ],
        "response": "Vector database menyimpan dan mencari embedding.",
        "reference": "Vector database digunakan untuk menyimpan dan mencari embedding.",
    }
]

dataset = EvaluationDataset.from_list(samples)

evaluator_llm = LangchainLLMWrapper(
    ChatOllama(model="qwen3:4b-instruct")
)
result = evaluate(
    dataset=dataset,
    metrics=[Faithfulness(), FactualCorrectness()],
    llm=evaluator_llm,
)
print(result)
~~~

Pada beberapa versi dan konfigurasi, evaluator LLM harus diberikan secara eksplisit. Jalankan contoh berdasarkan dokumentasi versi terpasang, bukan menganggap snippet ini universal untuk semua versi.

## Metrik yang perlu dipahami

- **Recall@k:** apakah dokumen relevan masuk ke kandidat teratas?
- **Precision@k:** berapa banyak kandidat teratas yang relevan?
- **MRR/nDCG:** seberapa baik urutan dokumen relevan?
- **Faithfulness:** apakah klaim jawaban didukung konteks yang diberikan?
- **Answer relevance:** apakah jawaban menjawab pertanyaan?
- **Context precision/recall:** apakah konteks yang diambil relevan dan mencakup informasi yang dibutuhkan?

Metrik berbeda mengukur hal berbeda. Jangan menggabungkan semuanya menjadi satu angka tanpa menjelaskan bobot dan tujuan.

## Hubungannya dengan proyek kita

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) memiliki retrieval vector dan full-text yang hasilnya digabungkan dengan RRF, serta pengujian otomatis untuk beberapa komponen. Namun, Ragas belum menjadi bagian dari aplikasi dan belum ada benchmark end-to-end yang tervalidasi. Reranker juga bukan komponen yang boleh diklaim sudah diterapkan.

Repository [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) dapat menjadi bahan tambahan untuk melihat ingestion, hybrid retrieval, vector store, dan test. Gunakan repository tersebut sebagai bahan inspeksi, lalu verifikasi kode yang benar-benar ada.

## Relevansi bukan kredibilitas

Skor retrieval menjawab pertanyaan “seberapa relevan dokumen ini dengan query?”, bukan “apakah penerbitnya dapat dipercaya?”. Sumber resmi, dokumentasi vendor, paper, blog pribadi, dan forum memiliki tingkat otoritas berbeda. Simpan metadata sumber dan lakukan penilaian kredibilitas terpisah.

Evaluasi otomatis juga bukan hakim kebenaran. LLM evaluator dapat bias atau tidak konsisten. Gabungkan benchmark otomatis, pemeriksaan manusia, test regresi, dan analisis kasus gagal.

## Kapan memilih reranking dan Ragas?

Tambahkan reranking ketika masalah utama adalah urutan kandidat dan pengukuran menunjukkan manfaat yang sepadan dengan latensi. Gunakan Ragas ketika tim sudah memiliki dataset evaluasi dan ingin mengukur kualitas RAG secara sistematis.

Jika belum ada dataset yang representatif, mulai dari kumpulan pertanyaan nyata, label relevansi, dan evaluasi manual. Framework tidak dapat menggantikan definisi kualitas yang jelas.

## Referensi

- [Ragas documentation](https://docs.ragas.io/)
- [Ragas RAG evaluation guide](https://docs.ragas.io/en/stable/getstarted/rag_eval/)
- [Ragas GitHub repository](https://github.com/vibrantlabsai/ragas)
- [Sentence Transformers Cross-Encoder](https://www.sbert.net/docs/cross_encoder/usage/usage.html)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)
