---
title: "LangGraph: Mengelola Workflow AI yang Stateful"
description: "Catatan developer mengevaluasi LangGraph untuk mengatur alur agent dan RAG yang memiliki state, cabang proses, dan mekanisme pemulihan."
slug: mengenal-langgraph
lang: id
translationKey: langgraph-stateful-workflows
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [LangGraph, LLM, Agentic Workflow, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "LangGraph: Mengelola Workflow AI yang Stateful"
seoDescription: "Catatan developer mengevaluasi LangGraph untuk mengatur alur agent dan RAG yang memiliki state, cabang proses, dan mekanisme pemulihan."
---
# LangGraph: Mengelola Workflow AI yang Stateful

Ketika aplikasi AI mulai memiliki banyak langkah, satu fungsi yang memanggil model tidak lagi cukup untuk menggambarkan seluruh proses. Ada tahap yang perlu mengambil keputusan, memanggil tool, memeriksa hasil, mengulang proses, atau berhenti jika informasi belum memadai. Saya mulai melihat kebutuhan ini sebagai persoalan orkestrasi.

## Apa itu LangGraph?

[LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) adalah framework untuk membangun workflow dan aplikasi agentic dalam bentuk graph. Node merepresentasikan pekerjaan, sedangkan edge menentukan perpindahan proses. State dibawa sepanjang eksekusi sehingga setiap node dapat membaca atau memperbarui informasi bersama.

Model graph cocok untuk alur yang bercabang. Contohnya, aplikasi menerima pertanyaan, menentukan apakah retrieval dibutuhkan, mengambil dokumen, memeriksa kecukupan konteks, lalu menjawab atau mencoba strategi lain.

## Mengapa state penting?

Chatbot sederhana mungkin hanya membutuhkan riwayat pesan. Workflow yang lebih kompleks perlu mencatat pertanyaan awal, dokumen yang ditemukan, tool yang sudah dipanggil, hasil validasi, dan jumlah percobaan. State eksplisit membantu kita memahami mengapa proses mengambil cabang tertentu.

## Hubungannya dengan Telegram RAG Assistant v2

Di [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), beberapa tanggung jawab berjalan bersama: menerima pesan Telegram, mengelola conversation memory, mengambil konteks dari PostgreSQL/pgvector, menjalankan model lokal melalui Ollama, dan melakukan web research.

Secara konsep, proses tersebut bisa digambarkan sebagai graph. Namun, saya tidak akan langsung memindahkan arsitektur yang sudah ada ke LangGraph. Prioritas kita adalah menstabilkan implementasi dan pengujian yang sekarang. Jika nanti diuji, saya akan mulai dari satu alur terbatas, lalu membandingkan kemudahan debugging, kompleksitas state, dan perilaku ketika node gagal.

## Contoh struktur graph

~~~python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    question: str
    answer: str

def answer_node(state: State):
    return {"answer": f"Pertanyaan diterima: {state['question']}"}

builder = StateGraph(State)
builder.add_node("answer", answer_node)
builder.add_edge(START, "answer")
builder.add_edge("answer", END)

app = builder.compile()
result = app.invoke({"question": "Apa itu RAG?", "answer": ""})
print(result["answer"])
~~~

Ini hanya ilustrasi struktur, bukan agent produksi. Implementasi nyata tetap membutuhkan validasi input, timeout, batas retry, dan penanganan error.

## Kelebihan dan trade-off

LangGraph menarik ketika workflow memiliki cabang, loop, state bersama, atau proses yang perlu dilanjutkan. Sebaliknya, graph menambah konsep yang harus dipahami. Untuk pipeline sederhana, fungsi Python biasa mungkin lebih mudah dirawat. State yang terlalu besar juga dapat menyulitkan pengujian.

## Status di proyek kita

Pada implementasi saat ini, alur Telegram, memory, RAG, dan web research masih diorkestrasi dengan kode Python milik proyek sendiri. Kita belum memakai LangGraph atau menyimpan workflow sebagai graph. Jadi LangGraph di sini adalah alternatif yang sedang dipelajari, bukan teknologi yang sudah berjalan di bot.

## Kesimpulan

Saya menempatkan LangGraph sebagai alat untuk masalah orkestrasi, bukan komponen wajib setiap aplikasi LLM. Dalam proyek kita, manfaatnya baru layak diuji ketika alur bercabang sulit dikelola dengan struktur sekarang.

## Referensi
- [LangGraph documentation](https://docs.langchain.com/oss/python/langgraph/overview)
- [LangGraph graph API](https://docs.langchain.com/oss/python/langgraph/graph-api)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Cocokkan contoh API dengan versi package yang digunakan.*