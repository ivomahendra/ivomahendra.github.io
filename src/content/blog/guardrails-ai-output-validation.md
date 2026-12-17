---
title: "Guardrails AI: Menjaga Output LLM Tetap Sesuai Kontrak"
description: "Mengenal Guardrails AI untuk validasi output terstruktur, pemeriksaan format, dan penanganan hasil model yang tidak sesuai."
slug: mengenal-guardrails-ai
lang: id
translationKey: guardrails-ai-output-validation
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [Guardrails AI, Structured Output, LLM Safety, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "Guardrails AI: Menjaga Output LLM Tetap Sesuai Kontrak"
seoDescription: "Mengenal Guardrails AI untuk validasi output terstruktur, pemeriksaan format, dan penanganan hasil model yang tidak sesuai."
---
# Guardrails AI: Menjaga Output LLM Tetap Sesuai Kontrak

Model bahasa menghasilkan teks yang fleksibel. Itu berguna untuk percakapan, tetapi menjadi tantangan ketika output harus diproses program lain. Aplikasi mungkin mengharapkan JSON dengan field tertentu, klasifikasi dengan label yang sudah ditentukan, atau jawaban yang memenuhi aturan bisnis.

## Apa itu Guardrails AI?

[Guardrails AI](https://www.guardrailsai.com/) adalah framework untuk menambahkan validasi dan mekanisme guardrail pada output LLM. Developer dapat menentukan struktur yang diharapkan dan pemeriksaan tertentu, lalu menangani output yang tidak lolos validasi sesuai kebijakan aplikasi.

Framework ini tidak menjamin model bebas halusinasi atau aman dari semua penyalahgunaan. Validasi format dan validasi kebenaran adalah dua persoalan berbeda.

## Mengapa kontrak output penting?

Bayangkan aplikasi mengharapkan object dengan field answer dan sources. Jika model mengembalikan paragraf bebas atau JSON rusak, kode downstream bisa gagal. Validasi schema membantu memastikan bentuk data sesuai kontrak.

Namun, JSON valid belum tentu isinya benar. Sistem tetap harus memeriksa apakah sumber mendukung jawaban.

## Relevansi untuk Telegram RAG Assistant v2

Proyek kita menyusun jawaban, memory, dan referensi sumber. Output terstruktur dapat membantu memisahkan teks jawaban dari metadata sumber. Sebelum menambahkan framework, saya ingin kontrak output dan test kasusnya jelas: field hilang, tipe salah, output kosong, dan konten yang tidak didukung sumber.

Kita juga perlu membandingkan manfaat Guardrails AI dengan Pydantic dan validasi Python yang lebih sederhana.

## Contoh validasi dasar

~~~python
from pydantic import BaseModel, Field

class AnswerPayload(BaseModel):
    answer: str = Field(min_length=1)
    sources: list[str] = []

payload = AnswerPayload(
    answer="RAG menggabungkan retrieval dengan generasi.",
    sources=["internal-doc-01"],
)

print(payload.model_dump())
~~~

Contoh ini menggunakan Pydantic untuk menunjukkan prinsip schema validation, bukan API Guardrails AI.

## Kelebihan dan batasan

Guardrails AI dapat membantu mengorganisasi validator, pemeriksaan output, dan alur perbaikan. Namun validasi dapat menambah latency atau pemanggilan model ulang. Validator terlalu ketat dapat menolak jawaban berguna, sedangkan aturan yang salah memberi rasa aman palsu.

Keamanan tetap membutuhkan kontrol akses, sanitasi input, pembatasan tool, dan pengujian adversarial.

## Validasi yang sudah ada di proyek kita

Kita belum menggunakan framework Guardrails AI. Namun, client Ollama sudah memiliki penanganan eksplisit untuk generasi yang tidak selesai, termasuk kondisi respons belum menandai `done` atau berhenti karena batas panjang. Itu adalah pemeriksaan keandalan pada level integrasi model, bukan validasi fakta menyeluruh. Validasi struktur dan dukungan sumber tetap perlu dirancang serta diuji secara terpisah.

## Kesimpulan

Guardrails AI layak dievaluasi ketika validasi output menjadi bagian besar logika aplikasi. Untuk proyek kita, kontrak output dan test yang jelas harus dibangun terlebih dahulu. Framework hanyalah alat untuk mengelola aturan, bukan pengganti desain keamanan.

## Referensi
- [Guardrails AI documentation](https://guardrailsai.com/docs)
- [Guardrails AI GitHub repository](https://github.com/guardrails-ai/guardrails)
- [Pydantic documentation](https://docs.pydantic.dev/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Periksa validator, konfigurasi, dan API Guardrails pada versi yang dipilih.*