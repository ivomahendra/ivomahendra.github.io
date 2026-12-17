---
title: "DSPy: Mengubah Prompt Menjadi Program yang Bisa Dievaluasi"
description: "Mengenal DSPy untuk menyusun dan mengoptimalkan pipeline LLM secara terstruktur dengan bantuan dataset dan metrik evaluasi."
slug: mengenal-dspy
lang: id
translationKey: dspy-programmatic-prompt-optimization
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [DSPy, Prompt Engineering, LLM, Python, AI Engineering]
author: Ivo Mahendra
seoTitle: "DSPy: Mengubah Prompt Menjadi Program yang Bisa Dievaluasi"
seoDescription: "Mengenal DSPy untuk menyusun dan mengoptimalkan pipeline LLM secara terstruktur dengan bantuan dataset dan metrik evaluasi."
---
# DSPy: Mengubah Prompt Menjadi Program yang Bisa Dievaluasi

Prompt sering menjadi bagian aplikasi LLM yang paling sering berubah. Kita mengedit instruksi, mencoba beberapa contoh, melihat hasil, lalu mengulanginya. Cara ini wajar saat prototipe, tetapi sulit dipertahankan ketika aplikasi memiliki banyak tahap dan harus diuji secara konsisten.

## Apa itu DSPy?

[DSPy](https://dspy.ai/) (DSPy) adalah framework untuk memprogram dan mengoptimalkan sistem yang menggunakan model bahasa. Developer mendefinisikan signature, module, dan metric. Optimizer dapat mencari konfigurasi instruksi atau demonstrasi yang lebih baik berdasarkan dataset serta skor yang kita sediakan.

Tujuannya bukan membuat prompt otomatis selalu benar. DSPy membantu membuat proses iterasi lebih sistematis dan dapat diulang.

## Mengapa evaluasi menjadi pusat?

Optimasi hanya masuk akal jika kita punya cara menilai hasil. Dalam RAG, evaluasi dapat memeriksa relevansi jawaban, dukungan konteks terhadap klaim, dan kesesuaian format output. Metrik otomatis tetap punya keterbatasan, sehingga sampel hasil perlu ditinjau manusia.

## Relevansi untuk Telegram RAG Assistant v2

[Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2) memiliki retrieval, generasi jawaban, memory, dan research. Perubahan prompt seharusnya tidak dinilai hanya dari satu percakapan yang kebetulan berhasil.

DSPy layak dievaluasi secara terpisah untuk satu tugas, misalnya menyusun jawaban dari potongan dokumen. Kita membutuhkan dataset tetap yang mencakup pertanyaan mudah, sulit, ambigu, dan kasus ketika konteks tidak tersedia. Hasilnya dibandingkan dengan baseline prompt yang sekarang. DSPy belum menjadi bagian dari implementasi proyek kita; ini kandidat eksperimen.

## Contoh signature dan module

~~~python
import dspy

class AnswerQuestion(dspy.Signature):
    """Answer a question using the supplied context."""
    context: str = dspy.InputField()
    question: str = dspy.InputField()
    answer: str = dspy.OutputField()

class RAGAnswer(dspy.Module):
    def __init__(self):
        super().__init__()
        self.generate = dspy.ChainOfThought(AnswerQuestion)

    def forward(self, context, question):
        return self.generate(context=context, question=question)
~~~

Contoh ini mendefinisikan tugas. Untuk menjalankannya, model harus dikonfigurasi melalui adapter atau provider yang didukung. Optimasi membutuhkan dataset dan metric yang dirancang dengan benar.

## Kelebihan dan keterbatasan

DSPy mendorong eksperimen terstruktur, evaluasi eksplisit, dan pemisahan definisi tugas dari detail prompt. Namun, dataset yang kecil atau bias dapat membuat optimizer mengejar skor yang tidak mewakili penggunaan nyata. Menambahkan framework untuk satu prompt sederhana juga bisa menjadi kompleksitas yang tidak perlu.

## Status DSPy di proyek kita

Prompt dan alur generasi saat ini dikelola langsung di kode Python dan melalui client Ollama. Kita belum menggunakan DSPy, optimizer DSPy, atau dataset optimasi prompt khusus. Sebelum mencoba optimasi, kita perlu menyiapkan baseline dan kumpulan kasus uji yang mewakili pertanyaan mudah, ambigu, sulit, serta konteks yang tidak cukup.

## Status DSPy di proyek kita

Prompt dan alur generasi saat ini dikelola langsung di kode Python dan melalui client Ollama. Kita belum menggunakan DSPy, optimizer DSPy, atau dataset optimasi prompt khusus. Sebelum mencoba optimasi, kita perlu menyiapkan baseline dan kumpulan kasus uji yang mewakili pertanyaan mudah, ambigu, sulit, serta konteks yang tidak cukup.

## Kesimpulan

Saya melihat DSPy sebagai alat bagi developer yang mulai memperlakukan prompt sebagai bagian dari rekayasa perangkat lunak. Untuk proyek kita, langkah pertama tetap membangun test case dan baseline yang dapat dipercaya. Setelah itu, optimasi programatik bisa dinilai secara adil.

## Referensi
- [DSPy documentation](https://dspy.ai/)
- [DSPy GitHub repository](https://github.com/stanfordnlp/dspy)
- [DSPy tutorials](https://dspy.ai/tutorials/)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Verifikasi API dan konfigurasi model terhadap versi DSPy yang dipilih.*