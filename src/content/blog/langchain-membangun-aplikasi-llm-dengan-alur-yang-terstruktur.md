---
title: "LangChain: Menyusun Aplikasi LLM Tanpa Kehilangan Kendali atas Alurnya"
description: >-
  Catatan developer mengevaluasi LangChain untuk aplikasi LLM dan RAG, serta
  relevansinya dengan proyek Telegram RAG Assistant.
slug: mengenal-langchain
lang: id
translationKey: langchain-llm-application-framework
pubDate: 2026-12-14
updatedDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags:
  - LangChain
  - LLM
  - RAG
  - Python
  - AI Engineering
cover: >-
  /uploads/LangChain: Menyusun Aplikasi LLM Tanpa Kehilangan Kendali atas
  Alurnya.jpeg
coverAlt: "LangChain: Menyusun Aplikasi LLM Tanpa Kehilangan Kendali atas Alurnya"
author: Ivo Mahendra
seoTitle: "Mengenal LangChain: Framework untuk Aplikasi LLM dan RAG"
seoDescription: >-
  Evaluasi LangChain untuk aplikasi LLM, tool calling, dan RAG dari sudut
  pandang proyek AI lokal.
---
# LangChain: Menyusun Aplikasi LLM Tanpa Kehilangan Kendali atas Alurnya

Semakin jauh saya mengerjakan aplikasi berbasis Large Language Model (LLM), semakin terasa bahwa memanggil model sebenarnya hanya satu bagian kecil dari pekerjaan. Setelah model bisa menjawab prompt, muncul pekerjaan lain: menyusun konteks, mengambil data, mengelola percakapan, memanggil tool, menangani kegagalan, sampai memastikan jawaban tidak keluar dari informasi yang tersedia.

Hal seperti inilah yang membuat saya mulai memperhatikan **LangChain**. Bukan karena setiap proyek AI harus memakai framework, tetapi karena ketika komponen bertambah, alur antar-komponen perlu dirancang dengan lebih rapi.

Artikel ini adalah catatan saya sebagai developer yang sedang membangun sistem AI lokal. Saya akan menghubungkan konsep LangChain dengan proyek [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2). Perlu saya tegaskan: proyek tersebut menggunakan Ollama, PostgreSQL/pgvector, RAG, memory, dan web research. Saya tidak mengklaim bahwa implementasinya dibangun menggunakan LangChain. Justru menarik untuk membandingkan kebutuhan proyek dengan abstraksi yang ditawarkan framework ini.

## Apa itu LangChain?

[LangChain](https://www.langchain.com/) adalah framework open source untuk membangun aplikasi yang menggunakan model bahasa. Ekosistemnya menyediakan integrasi dengan model, prompt, retriever, vector store, tools, dan komponen lain yang sering dibutuhkan dalam aplikasi LLM.

Bayangkan kita membuat chatbot yang hanya mengirim satu pesan ke model. Kodenya mungkin sederhana. Namun, bagaimana jika chatbot harus membaca dokumen internal, mencari informasi relevan, menyimpan konteks percakapan, lalu memanggil fungsi tertentu ketika pengguna meminta tindakan?

Kita bisa membangun semua itu sendiri. Tetapi semakin banyak integrasi, semakin besar pula pekerjaan untuk menyatukan format input-output, menangani error, dan menjaga alur tetap bisa diuji. LangChain mencoba mengurangi pekerjaan integrasi tersebut melalui komponen yang dapat dirangkai. Framework ini bukan model AI dan bukan pengganti Ollama. Ia berada pada lapisan aplikasi: membantu mengatur bagaimana aplikasi berkomunikasi dengan model dan sumber data.

## Konsep yang perlu dipahami

**Model dan prompt.** LangChain menyediakan abstraksi untuk berinteraksi dengan berbagai penyedia model. Prompt dapat dibuat sebagai template agar instruksi yang sama digunakan kembali dengan konteks berbeda. Abstraksi ini terasa bermanfaat ketika aplikasi memang perlu mendukung beberapa model atau provider. Jika satu service hanya menggunakan satu endpoint lokal, wrapper kecil buatan sendiri bisa jadi lebih mudah dipahami.

**Chains dan komposisi.** Chain menghubungkan beberapa langkah menjadi satu alur. Misalnya menerima pertanyaan, mengambil dokumen relevan, menyusun prompt, lalu meminta model menghasilkan jawaban. Pemisahan ini membantu debugging: kita bisa memeriksa apakah retrieval salah atau prompt tidak tepat. Ekosistem LangChain modern juga memiliki runnable composition dan LangChain Expression Language (LCEL); detail API perlu mengikuti versi package yang digunakan.

**Tools dan agents.** Tool adalah fungsi atau layanan yang dapat dipanggil model, misalnya pencarian dokumen atau query data. Agent menambahkan mekanisme pemilihan tindakan secara dinamis. Menurut saya, agent bukan solusi otomatis untuk semua chatbot. Jika alur kerja sudah jelas dan terbatas, pipeline deterministik sering lebih mudah diuji.

## Contoh menghubungkan Ollama

LangChain dapat digunakan bersama model lokal. Contoh berikut memperlihatkan pola dasar integrasi Python. Pastikan package integrasi sudah terpasang dan model tersedia di Ollama.

\`\`\`bash
pip install -U langchain-ollama
ollama pull qwen3:4b
\`\`\`

\`\`\`python
from langchain\_ollama import ChatOllama

model = ChatOllama(model="qwen3:4b", temperature=0.2)
response = model.invoke("Jelaskan RAG dalam tiga kalimat.")
print(response.content)
\`\`\`

Ini belum membentuk sistem RAG. Contoh tersebut hanya memperlihatkan lapisan komunikasi model. RAG tetap membutuhkan proses memuat dokumen, memecah teks, membuat embedding, menyimpan vector, melakukan retrieval, dan menyusun konteks. Cocokkan nama model dan parameter dengan instalasi yang digunakan.

## Mengaitkannya dengan proyek kita

Di [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2), kebutuhan aplikasi tidak berhenti pada satu kali pemanggilan model. Sistem ini dirancang dengan Telegram sebagai antarmuka, Ollama untuk inference lokal, PostgreSQL/pgvector untuk penyimpanan dan pencarian embedding, conversation memory, serta web research yang memisahkan pencarian, pengambilan halaman, ekstraksi konten, analisis, dan penyusunan referensi.

Saat mengerjakan sistem seperti ini, saya belajar bahwa batas antar-komponen perlu jelas. Kegagalan mengambil dokumen tidak boleh disamarkan seolah-olah model memang tidak tahu. Hasil retrieval juga tidak otomatis membuktikan bahwa sumber tersebut benar. Relevansi terhadap pertanyaan dan kredibilitas sumber harus dinilai sebagai dua hal berbeda.

LangChain menyediakan komponen yang dapat membantu menyusun sebagian alur tersebut. Namun framework tidak otomatis menyelesaikan persoalan kualitas data, evaluasi retrieval, keamanan tool, atau validitas jawaban. Semua itu tetap menjadi tanggung jawab desain aplikasi.

Saya juga tidak ingin menambahkan framework hanya karena populer. Sebelum mengadopsinya, saya perlu membandingkan manfaat abstraksi dengan biaya migrasi, ketergantungan package, dan kemudahan debugging pada kode yang sudah berjalan.

## Kelebihan dan hal yang perlu diwaspadai

Yang menarik: banyak integrasi tersedia; komponen dapat dirangkai; pola RAG dan tool calling umum didukung; dan framework dapat membantu ketika aplikasi memiliki banyak provider atau sumber data.

Yang perlu diperhatikan: abstraksi tambahan bisa membuat debugging lebih sulit; API berkembang sehingga versi package penting; framework tidak otomatis membuat jawaban lebih akurat; dan implementasi langsung kadang lebih transparan untuk alur kecil.

## Apakah saya akan menggunakannya?

Untuk proyek RAG yang sedang saya kerjakan, saya melihat LangChain sebagai opsi yang layak dievaluasi, bukan sesuatu yang harus langsung dimasukkan. Prioritas saya tetap menuntaskan dan menstabilkan arsitektur yang sudah ada. Jika jumlah integrasi bertambah dan kode orkestrasi sulit dirawat, barulah manfaat framework diuji secara terukur.

Saya ingin membandingkan hal konkret: apakah kode menjadi lebih ringkas tanpa mengorbankan keterbacaan, apakah retrieval lebih mudah diuji, apakah error lebih mudah dilacak, dan apakah performa tetap sesuai kebutuhan.

Buat saya, framework yang bagus bukan yang memiliki abstraksi paling banyak. Framework yang bagus adalah yang mengurangi pekerjaan berulang tanpa menyembunyikan bagian penting dari sistem.

## Referensi

- [Dokumentasi LangChain](https://docs.langchain.com/)
- [LangChain: Ollama integration](https://python.langchain.com/docs/integrations/chat/ollama/)
- [LangChain: Retrieval](https://docs.langchain.com/oss/python/langchain/retrieval)
- [Repository Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)