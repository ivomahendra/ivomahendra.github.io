---
title: "Ragas: Mengukur Kualitas RAG Lebih dari Sekadar Jawaban Bagus"
description: "Mengenal Ragas untuk mengevaluasi retrieval dan generasi jawaban pada sistem RAG, termasuk keterbatasan metrik otomatis."
slug: mengenal-ragas
lang: id
translationKey: ragas-rag-evaluation
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Ragas, RAG Evaluation, LLM Evaluation, Testing, AI Engineering]
author: Ivo Mahendra
seoTitle: "Ragas: Mengukur Kualitas RAG Lebih dari Sekadar Jawaban Bagus"
seoDescription: "Mengenal Ragas untuk mengevaluasi retrieval dan generasi jawaban pada sistem RAG, termasuk keterbatasan metrik otomatis."
---
# Ragas: Mengukur Kualitas RAG Lebih dari Sekadar Jawaban Bagus

Salah satu jebakan saat mengembangkan chatbot adalah menilai kualitas dari beberapa percakapan yang kebetulan berhasil. Jawaban terdengar meyakinkan, formatnya rapi, lalu kita menganggap sistem sudah baik. Padahal belum tentu dokumen yang diambil relevan atau klaimnya didukung sumber.

## Apa itu Ragas?

[Ragas](https://docs.ragas.io/) adalah framework open source untuk mengevaluasi pipeline RAG dan aplikasi LLM. Metriknya dapat membantu memeriksa relevansi konteks, faithfulness jawaban terhadap konteks, dan relevansi jawaban terhadap pertanyaan. Nama dan ketersediaan metrik dapat berubah antarversi, jadi definisinya harus dibaca dari dokumentasi versi yang digunakan.

## Mengapa evaluasi RAG berbeda?

RAG memiliki setidaknya dua bagian. Pertama, retrieval: apakah sistem menemukan dokumen yang tepat? Kedua, generation: apakah model menggunakan konteks dengan benar?

Jawaban yang kebetulan benar belum tentu berasal dari retrieval yang baik. Retrieval yang relevan juga belum menjamin model menghasilkan jawaban akurat. Evaluasi perlu memisahkan kedua tahap tersebut.

## Hubungannya dengan proyek kita

Dalam Telegram RAG Assistant v2, kita ingin jawaban berbasis retrieval dan research dapat ditelusuri sumbernya. Saya juga ingin membedakan relevansi hasil pencarian dari kredibilitas sumber. Ragas dapat membantu menilai beberapa aspek kualitas RAG, tetapi bukan alat untuk memutuskan bahwa sebuah situs tepercaya.

Kita membutuhkan dataset pertanyaan, konteks atau dokumen acuan, dan jawaban referensi jika diperlukan. Dataset harus mencakup informasi tersedia, tidak tersedia, ambigu, dan saling bertentangan.

## Alur evaluasi konseptual

~~~python
# Pseudocode: sesuaikan API dengan versi Ragas.
samples = [
    {
        "question": "Apa fungsi vector database?",
        "contexts": ["Vector database menyimpan dan mencari embedding."],
        "answer": "Vector database digunakan untuk menyimpan dan mencari embedding.",
    }
]

# Jalankan evaluator dengan metrik yang sesuai,
# lalu tinjau hasilnya bersama pemeriksaan manual.
~~~

Saya sengaja memakai pseudocode karena API dan skema dataset Ragas berkembang. Dokumentasi resmi versi terpilih harus menjadi acuan implementasi.

## Metrik bukan kebenaran mutlak

Metrik otomatis membantu membandingkan perubahan, tetapi penilaian berbasis LLM juga dapat keliru, bias, atau tidak konsisten. Skor tinggi bukan bukti semua jawaban benar. Saya akan menggabungkan evaluasi otomatis dengan pemeriksaan manual, test regresi, dan analisis kasus gagal.

Untuk aplikasi yang menampilkan sumber, validasi URL, tanggal, dan kualitas penerbit tetap perlu dilakukan terpisah.

## Evaluasi RAG yang sudah dan belum kita lakukan

Di proyek kita sudah ada pengujian otomatis berbasis pytest untuk bagian kode tertentu, tetapi Ragas belum digunakan dan kita belum memiliki benchmark RAG menyeluruh yang tervalidasi. Kita perlu memisahkan kualitas retrieval, ketepatan jawaban terhadap konteks, dan kredibilitas sumber. Ragas dapat dievaluasi setelah dataset pertanyaan dan penilaian manual sebagai baseline tersedia.

## Kesimpulan

Ragas mengingatkan bahwa RAG harus diuji sebagai sistem, bukan dinilai dari satu output. Untuk Telegram RAG Assistant v2, evaluasi retrieval dan faithfulness dapat menjadi bagian dari stabilisasi sebelum menambah framework baru.

## Referensi
- [Ragas documentation](https://docs.ragas.io/)
- [Ragas GitHub repository](https://github.com/vibrantlabsai/ragas)
- [Ragas metrics](https://docs.ragas.io/en/stable/concepts/metrics/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Verifikasi nama metrik dan API pada versi Ragas yang dipakai.*