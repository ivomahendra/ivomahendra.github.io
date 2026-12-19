---
title: Membangun Sistem RAG dengan Python, Ollama, dan FastAPI
description: >-
  Panduan membangun RAG dari ingestion dokumen, embedding, retrieval, hingga API
  FastAPI dengan model lokal melalui Ollama.
slug: membangun-sistem-rag-python
lang: id
translationKey: building-rag-with-python
pubDate: 2026-12-18
updatedDate: 2026-12-19
draft: true
category: Artificial Intelligence
tags:
  - RAG
  - Python
  - Ollama
  - FastAPI
  - Embeddings
  - LLM
cover: /uploads/ilustrasi Membangun Sistem RAG dengan Python, Ollama, dan FastAPI.jpg
coverAlt: ilustrasi Membangun Sistem RAG dengan Python, Ollama, dan FastAPI
author: Ivo Mahendra
seoTitle: Tutorial Membangun RAG dengan Python, Ollama, dan FastAPI
seoDescription: >-
  Pelajari arsitektur RAG dan buat API tanya jawab dokumen menggunakan Python,
  Ollama embeddings, dan FastAPI.
---
# Membangun Sistem RAG dengan Python, Ollama, dan FastAPI

Model bahasa dapat menjawab banyak pertanyaan, tetapi pengetahuannya tidak otomatis mencakup dokumen pribadi, dokumentasi internal, atau informasi terbaru. Retrieval-Augmented Generation (RAG) mengatasi sebagian masalah ini dengan mengambil konteks dari sumber data sebelum meminta model menyusun jawaban.

Artikel ini membangun contoh RAG kecil menggunakan Python, Ollama, dan FastAPI. Tujuannya memahami alur end-to-end terlebih dahulu, bukan membuat sistem produksi lengkap.

## Apa itu RAG?

RAG menggabungkan dua tahap:

1. **Retrieval:** mencari potongan dokumen yang relevan dengan pertanyaan.
2. **Generation:** memberikan potongan tersebut sebagai konteks kepada LLM untuk menyusun jawaban.

Alur umumnya adalah dokumen → parsing → chunking → embedding → penyimpanan → retrieval → prompt → jawaban. RAG tidak otomatis membuat jawaban benar. Hasilnya tetap bergantung pada kualitas dokumen, retrieval, model, dan instruksi.

## Kegunaan RAG

RAG cocok untuk chatbot dokumentasi, pencarian knowledge base, tanya jawab atas file perusahaan, bantuan teknis berbasis manual, dan aplikasi yang perlu menunjukkan sumber jawaban. RAG bukan pilihan tepat jika tugas dapat diselesaikan dengan pencarian biasa atau query SQL langsung; menambahkan LLM justru dapat menambah latensi dan kompleksitas.

## Persiapan

Pastikan Python dan Ollama sudah berjalan. Unduh model chat dan embedding yang sesuai perangkat:

~~~bash
ollama pull qwen3:4b-instruct
ollama pull qwen3-embedding:0.6b
~~~

Buat proyek dan pasang dependensi:

~~~bash
mkdir python-rag-demo && cd python-rag-demo
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn ollama numpy
~~~

Nama model di atas mengikuti contoh konfigurasi lokal; sesuaikan dengan model yang tersedia. Gunakan model embedding yang sama saat indexing dan query.

## Contoh RAG minimal dengan FastAPI

Buat file main.py:

~~~python
import os

import numpy as np
import ollama
from fastapi import FastAPI
from pydantic import BaseModel

CHAT_MODEL = os.getenv("CHAT_MODEL", "qwen3:4b")
EMBED_MODEL = os.getenv("EMBED_MODEL", "qwen3-embedding:0.6b")

documents = [
    {
        "id": "ollama",
        "text": "Ollama membantu menjalankan model bahasa dan model embedding secara lokal.",
        "source": "catatan-ollama",
    },
    {
        "id": "postgres",
        "text": "PostgreSQL adalah database relasional yang mendukung SQL dan ekstensi.",
        "source": "catatan-database",
    },
    {
        "id": "rag",
        "text": "RAG mengambil konteks dari sumber eksternal sebelum LLM menghasilkan jawaban.",
        "source": "catatan-rag",
    },
]

def embed(text: str) -> np.ndarray:
    result = ollama.embed(model=EMBED_MODEL, input=text)
    vector = np.asarray(result["embeddings"][0], dtype=np.float32)
    norm = np.linalg.norm(vector)
    return vector / norm if norm else vector

# Demo: embedding disimpan di memori. Sistem nyata perlu persistent vector store.
for document in documents:
    document["vector"] = embed(document["text"])

app = FastAPI(title="Minimal RAG API")

class Question(BaseModel):
    question: str

@app.post("/ask")
def ask(payload: Question):
    query_vector = embed(payload.question)

    ranked = sorted(
        documents,
        key=lambda item: float(np.dot(query_vector, item["vector"])),
        reverse=True,
    )
    selected = ranked[:2]

    context = "\n\n".join(
        f"Source: {item['source']}\n{item['text']}"
        for item in selected
    )

    response = ollama.chat(
        model=CHAT_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "Jawab hanya berdasarkan konteks. Jika konteks tidak cukup, "
                    "katakan bahwa informasi tidak tersedia. Jangan mengarang sumber."
                ),
            },
            {
                "role": "user",
                "content": f"Konteks:\n{context}\n\nPertanyaan: {payload.question}",
            },
        ],
    )

    return {
        "answer": response["message"]["content"],
        "sources": [item["source"] for item in selected],
    }
~~~

Jalankan API:

~~~bash
uvicorn main:app --reload
~~~

Kirim pertanyaan:

~~~bash
curl -X POST http://127.0.0.1:8000/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"Apa fungsi RAG?"}'
~~~

Contoh ini menunjukkan alur dasar, tetapi sengaja belum menangani parsing file, chunking, persistent storage, autentikasi, pembatasan request, dan evaluasi. Endpoint juga bersifat sinkron untuk menyederhanakan penjelasan.

## Dari demo ke aplikasi nyata

Untuk sistem yang lebih serius, tambahkan:
- Parser untuk PDF, HTML, Markdown, dan format lain.
- Chunking dengan metadata halaman, judul, dan sumber.
- Vector store persisten seperti PostgreSQL/pgvector atau Qdrant.
- Hybrid retrieval dan reranking bila benchmark membuktikan manfaat.
- Timeout, retry terbatas, validasi input, logging, dan pembatasan akses.
- Dataset evaluasi untuk retrieval dan jawaban.
- Pengelolaan sumber, tanggal, lisensi, serta kredibilitas penerbit.

Jangan mengirim seluruh dokumen ke prompt. Ambil konteks secukupnya dan pastikan ukuran konteks sesuai kemampuan model.

## Hubungannya dengan proyek milik kita

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) adalah contoh proyek nyata yang menggunakan Python, Ollama, PostgreSQL/pgvector, retrieval vector dan full-text, serta RRF. Repository itu dapat dipakai untuk melihat pemisahan modul, konfigurasi, migrasi, dan pengujian. Implementasinya lebih lengkap daripada demo satu file di artikel ini.

[Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant) juga relevan untuk mempelajari ingestion knowledge, embedding, hybrid search, dan test.

## Kapan memilih RAG?

Pilih RAG ketika jawaban perlu didasarkan pada kumpulan dokumen yang dapat diperbarui tanpa melatih ulang model, dan pengguna membutuhkan rujukan sumber. Untuk data terstruktur, query database langsung mungkin lebih tepat. Untuk pengetahuan umum, model tanpa retrieval bisa cukup. Untuk informasi sangat presisi atau berisiko tinggi, RAG harus dilengkapi validasi dan review manusia.

## Keterbatasan dan hal yang perlu diuji

RAG dapat gagal karena dokumen tidak lengkap, chunk terpotong, embedding tidak cocok dengan bahasa, retrieval salah, atau model mengabaikan konteks. Uji pertanyaan yang jawabannya tersedia, tidak tersedia, ambigu, dan bertentangan. Ukur retrieval secara terpisah dari kualitas jawaban. Relevansi hasil bukan bukti kredibilitas sumber.

## Referensi

- [Ollama Embeddings](https://docs.ollama.com/capabilities/embeddings)
- [Ollama API](https://docs.ollama.com/api)
- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [pgvector](https://github.com/pgvector/pgvector)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)
- [Local AI Coding Assistant](https://github.com/ivomahendra/local-ai-coding-assistant)

*Status: draft untuk ditinjau. Jalankan kode pada versi dependensi dan model yang digunakan sebelum publikasi.*
