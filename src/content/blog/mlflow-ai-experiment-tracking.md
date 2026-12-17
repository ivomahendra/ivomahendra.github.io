---
title: "MLflow: Mencatat Eksperimen AI agar Bisa Diulang"
description: "Mengenal MLflow untuk tracking eksperimen, parameter, metrik, dan artefak dalam pengembangan model serta aplikasi AI."
slug: mengenal-mlflow
lang: id
translationKey: mlflow-ai-experiment-tracking
pubDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags: [MLflow, Experiment Tracking, LLM, MLOps, AI Engineering]
author: Ivo Mahendra
seoTitle: "MLflow: Mencatat Eksperimen AI agar Bisa Diulang"
seoDescription: "Mengenal MLflow untuk tracking eksperimen, parameter, metrik, dan artefak dalam pengembangan model serta aplikasi AI."
---
# MLflow: Mencatat Eksperimen AI agar Bisa Diulang

Saat bereksperimen dengan AI, kita sering mengubah banyak hal sekaligus: model, prompt, temperature, chunk size, embedding, atau parameter retrieval. Jika hasil hanya dicatat di terminal atau diingat, sulit mengetahui perubahan mana yang memberi dampak.

## Apa itu MLflow?

[MLflow](https://mlflow.org/docs/latest/) adalah platform open source untuk mengelola siklus hidup machine learning dan aplikasi AI. Salah satu kemampuan dasarnya adalah experiment tracking: mencatat parameter, metrik, tag, dan artefak dari setiap run. Ekosistemnya juga mencakup pengelolaan model dan evaluasi aplikasi LLM; fitur perlu diperiksa sesuai versi.

## Mengapa experiment tracking berguna?

Bayangkan kita membandingkan tiga konfigurasi retrieval. Tanpa pencatatan konsisten, kita bisa lupa model embedding, top-k, dataset, atau commit kode yang digunakan.

Dengan tracking, setiap eksperimen memiliki parameter dan hasil yang bisa dibandingkan. Artefak seperti grafik, file evaluasi, dan konfigurasi juga dapat disimpan bersama run.

## Relevansi untuk Telegram RAG Assistant v2

Pengujian retrieval dan kualitas jawaban akan lebih berguna jika setiap hasil dapat ditelusuri ke konfigurasi yang menghasilkan output tersebut. Kita bisa mencatat versi embedding model, chunk size, top-k, model Ollama, prompt version, dan metrik evaluasi.

MLflow bukan kebutuhan untuk menjalankan bot. Ia lebih relevan ketika eksperimen mulai banyak. Pada tahap awal, CSV atau log terstruktur mungkin cukup.

## Contoh tracking sederhana

~~~bash
pip install mlflow
~~~

~~~python
import mlflow

mlflow.set_experiment("rag-retrieval-tests")

with mlflow.start_run():
    mlflow.log_param("embedding_model", "example-model")
    mlflow.log_param("top_k", 5)
    mlflow.log_metric("recall_at_5", 0.82)
    mlflow.log_text("Baseline retrieval experiment", "notes.txt")
~~~

Nilai metrik di atas ilustrasi, bukan hasil pengujian proyek kita. Eksperimen nyata harus memakai dataset evaluasi jelas dan mencatat versi kode atau commit.

## Kelebihan dan keterbatasan

MLflow membuat eksperimen dapat dilacak, dibandingkan, dan didokumentasikan. Namun platform tracking membutuhkan penyimpanan, konfigurasi, dan disiplin pencatatan. Jika parameter penting tidak dicatat, riwayat tetap tidak lengkap. MLflow juga tidak menentukan apakah metrik yang dipilih mengukur kualitas yang benar.

## Pencatatan eksperimen dalam proyek kita

Kita belum memakai MLflow. Catatan eksperimen dan keputusan teknis saat ini disimpan melalui dokumentasi proyek, sedangkan pengujian kode menggunakan pytest. Belum ada tracking run terpusat yang otomatis mengikat parameter model, konfigurasi retrieval, metrik, artefak, dan commit. MLflow baru masuk akal jika eksperimen mulai rutin dan dataset evaluasi sudah konsisten.

## Kesimpulan

MLflow berguna ketika pengembangan AI mulai didorong eksperimen terukur. Untuk Telegram RAG Assistant v2, fondasi terpenting tetap dataset evaluasi dan metrik yang tepat. MLflow dapat membantu menyimpan jejak eksperimen agar keputusan teknis tidak hanya berdasarkan ingatan.

## Referensi
- [MLflow documentation](https://mlflow.org/docs/latest/)
- [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/)
- [MLflow GitHub repository](https://github.com/mlflow/mlflow)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)

*Draft editorial. Periksa fitur tracking dan konfigurasi server sesuai versi MLflow yang digunakan.*