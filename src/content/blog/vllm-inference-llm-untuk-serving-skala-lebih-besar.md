---
title: "vLLM: Saat Menjalankan Model AI Berubah Menjadi Urusan Serving"
description: >-
  Catatan tentang vLLM sebagai engine inference dan serving LLM, continuous
  batching, API kompatibel OpenAI, serta relevansinya untuk proyek AI lokal.
slug: mengenal-vllm
lang: id
translationKey: vllm-llm-inference-serving
pubDate: 2026-12-14
updatedDate: 2026-12-14
draft: false
category: Artificial Intelligence
tags:
  - vLLM
  - LLM
  - Inference
  - Model Serving
  - GPU
cover: "/uploads/vLLM: Saat Menjalankan Model AI Berubah Menjadi Urusan Serving.jpeg"
coverAlt: "vLLM: Saat Menjalankan Model AI Berubah Menjadi Urusan Serving"
author: Ivo Mahendra
seoTitle: "Mengenal vLLM: Inference dan Serving untuk LLM"
seoDescription: >-
  Pelajari vLLM untuk serving LLM, continuous batching, API kompatibel OpenAI,
  kebutuhan GPU, dan trade-off deployment.
---
# vLLM: Saat Menjalankan Model AI Berubah Menjadi Urusan Serving

Menjalankan model bahasa di komputer sendiri terasa menyenangkan ketika pertama kali berhasil. Kita memilih model, menjalankan prompt, lalu melihat jawaban muncul di terminal. Namun, kebutuhan berubah ketika model yang sama harus melayani beberapa pengguna atau request secara bersamaan.

Di titik itu, persoalannya bukan lagi sekadar apakah model bisa berjalan. Kita mulai memikirkan throughput, latency, penggunaan GPU, antrean request, dan stabilitas service.

Itulah alasan saya tertarik mempelajari **vLLM**. Proyek ini lebih dekat ke urusan inference dan model serving dibanding framework untuk menyusun alur aplikasi. Saya ingin membahasnya dari sudut pandang developer yang sedang mengerjakan sistem AI lokal, termasuk melihat apakah pendekatannya relevan untuk [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2).

Batasnya perlu jelas: stack proyek kita saat ini berpusat pada Ollama, PostgreSQL/pgvector, RAG, memory, dan web research. Artikel ini tidak menyatakan bahwa vLLM sudah dipasang atau diuji pada proyek tersebut. Ini evaluasi kapan vLLM mungkin berguna dan apa yang harus diperiksa sebelum mempertimbangkan migrasi.

## Apa itu vLLM?

[vLLM](https://github.com/vllm-project/vllm) adalah engine open source untuk menjalankan dan menyajikan model AI, terutama model bahasa besar. Fokus utamanya adalah membuat inference lebih efisien ketika model menerima request, khususnya pada skenario serving dengan beban lebih tinggi.

Salah satu teknologi yang sering dikaitkan dengan vLLM adalah PagedAttention, pendekatan untuk mengelola key-value cache (KV cache) secara lebih efisien. vLLM juga menggunakan teknik seperti continuous batching untuk mengelola request yang datang pada waktu dan panjang generasi berbeda.

Poin pentingnya: vLLM bukan framework RAG dan bukan pengganti database vector. Ia bertanggung jawab pada lapisan inference dan serving model. Aplikasi tetap perlu mengatur prompt, retrieval, memory, autentikasi, dan logika bisnis.

## Mengapa serving membutuhkan perhatian khusus?

Saat satu pengguna mengirim prompt, server bisa memprosesnya tanpa banyak persaingan. Ketika banyak pengguna mengirim request, server harus mengatur penggunaan resource secara bersamaan.

- **Latency:** waktu yang dibutuhkan untuk merespons. Dalam aplikasi chat, waktu sampai token pertama muncul juga terasa penting.
- **Throughput:** jumlah token atau request yang dapat diproses dalam rentang waktu tertentu.
- **Batching:** menggabungkan beberapa request agar resource komputasi digunakan lebih efisien.
- **KV cache:** menyimpan representasi key dan value dari token sebelumnya agar proses generasi berikutnya tidak menghitung semuanya dari awal.

Meningkatkan throughput tidak selalu berarti setiap pengguna mendapat latency lebih rendah. Pengalaman tiap request tetap dipengaruhi antrean, ukuran prompt, panjang output, dan kapasitas hardware. Benchmark harus mencerminkan pola penggunaan sebenarnya; menguji satu prompt pendek tidak cukup.

## Apa yang membuat vLLM menarik?

**PagedAttention dan KV cache.** Dalam generasi autoregressive, model menggunakan KV cache untuk menyimpan informasi token sebelumnya. Cache ini dapat menghabiskan banyak memori GPU, terutama ketika context panjang dan jumlah request meningkat. PagedAttention dirancang mengelola KV cache dalam blok agar alokasi memori lebih fleksibel dan penggunaan memori lebih efisien.

**Continuous batching.** Request tidak selalu selesai bersamaan. Ada yang menghasilkan sedikit token dan ada yang membutuhkan output panjang. Continuous batching memungkinkan server menyesuaikan batch ketika request baru datang atau request lama selesai. Hasilnya bergantung pada model, GPU, ukuran batch, panjang konteks, dan pola trafik; tidak ada konfigurasi yang otomatis optimal untuk semua aplikasi.

**API kompatibel OpenAI.** vLLM menyediakan HTTP server dengan endpoint yang kompatibel dengan sejumlah API OpenAI, termasuk Chat Completions. Aplikasi yang sudah menggunakan OpenAI client dapat mengarahkan base URL ke server vLLM. Perbedaan fitur, parameter, dan perilaku model tetap perlu diuji.

## Menjalankan server sederhana

Dokumentasi resmi menyediakan perintah untuk menjalankan model sebagai server. Contoh berikut hanya ilustrasi pola dasar; kebutuhan GPU, CUDA, model, dan dependency harus diperiksa sesuai lingkungan.

\`\`\`bash
vllm serve Qwen/Qwen2.5-1.5B-Instruct
\`\`\`

Dokumentasi quickstart menyebut server berjalan di [http://localhost:8000](http://localhost:8000) secara default. Model harus sesuai dengan kapasitas perangkat dan versi yang digunakan.

Aplikasi Python dapat berkomunikasi melalui OpenAI client dengan mengubah base URL:

\`\`\`python
from openai import OpenAI

client = OpenAI(
    base\_url="[http://localhost:8000/v1](http://localhost:8000/v1)",
    api\_key="EMPTY",
)

response = client.chat.completions.create(
    model="Qwen/Qwen2.5-1.5B-Instruct",
    messages=\[
        {"role": "user", "content": "Jelaskan fungsi model serving."}
    \],
)

print(response.choices\[0\].message.content)
\`\`\`

Contoh ini memperlihatkan pola request, bukan jaminan setiap model atau konfigurasi langsung berjalan. Periksa nama model yang dikenali server, chat template, parameter yang didukung, dan dokumentasi versi vLLM yang digunakan.

## Apakah vLLM cocok untuk Telegram RAG Assistant v2?

Pertanyaan ini menarik karena proyek kita sudah memiliki kebutuhan model lokal. Namun kebutuhan saat ini harus dibedakan dari kebutuhan sistem dengan trafik tinggi.

Ollama memberikan pengalaman praktis untuk mengelola dan menjalankan model lokal. Pada tahap pengembangan dan stabilisasi, kemudahan konfigurasi dan konsistensi perilaku merupakan hal penting.

vLLM mulai menarik jika bottleneck yang terukur berada pada serving: misalnya beberapa pengguna mengirim request bersamaan, GPU menjadi sumber antrean, atau throughput perlu ditingkatkan. Mengganti runtime tidak otomatis memperbaiki retrieval yang buruk, prompt yang tidak tepat, atau query database yang lambat.

Jika suatu hari ingin membandingkan vLLM dengan runtime saat ini, saya akan membuat pengujian terpisah dengan kondisi sama:

1. Model dan quantization yang setara jika memungkinkan.
2. Prompt, context length, dan batas output yang sama.
3. Jumlah request bersamaan yang terukur.
4. Catatan time-to-first-token, latency total, throughput, dan penggunaan VRAM.
5. Kualitas jawaban, bukan performa kecepatan saja.

Tanpa pengujian seperti itu, klaim bahwa satu runtime lebih cepat hanya akan menjadi asumsi.

## Kelebihan dan batasan

Yang layak diperhatikan: dirancang untuk inference dan serving LLM; memiliki mekanisme pengelolaan KV cache dan continuous batching; menyediakan API kompatibel dengan sejumlah endpoint OpenAI; serta relevan untuk deployment dengan banyak request.

Biaya yang perlu dihitung: setup dan kompatibilitas hardware dapat lebih menuntut; GPU, driver, CUDA, model, dan konfigurasi sangat memengaruhi hasil; serving cepat tidak otomatis membuat jawaban akurat; deployment publik membutuhkan autentikasi, kontrol jaringan, dan monitoring; serta vLLM tidak menggantikan RAG, database, memory, atau orkestrasi aplikasi.

Catatan keamanan penting: dokumentasi vLLM menjelaskan bahwa opsi API key tidak melindungi semua endpoint pada server. Jangan menganggap menambahkan API key saja cukup untuk mengamankan deployment. Periksa panduan keamanan dan tempatkan service di belakang kontrol jaringan atau reverse proxy yang sesuai.

## Kapan saya akan memilih vLLM?

Saya akan mempertimbangkan vLLM ketika kebutuhan utama bergeser dari eksperimen lokal menjadi serving yang harus menangani beban request secara konsisten. Untuk penggunaan satu orang atau pengembangan awal, runtime yang lebih mudah dioperasikan bisa lebih masuk akal.

Dalam konteks proyek kita, prioritas saya tetap menjaga fitur inti dan menyelesaikan pengujian end-to-end. Saya tidak ingin mengganti Ollama hanya karena vLLM memiliki reputasi performa yang baik. Kita perlu bukti bahwa serving memang menjadi bottleneck, lalu mengukur apakah migrasi memberikan manfaat yang sepadan dengan kompleksitas tambahan.

## Penutup

vLLM memperlihatkan sisi lain dari pengembangan AI. Setelah model berhasil dijalankan, tantangan berikutnya adalah bagaimana membuatnya melayani aplikasi secara efisien dan aman.

Memahami perbedaan antara framework aplikasi, framework RAG, dan inference engine membantu mengambil keputusan teknologi yang lebih rasional. LangChain membantu menyusun alur aplikasi, LlamaIndex berfokus pada data dan retrieval, sedangkan vLLM berada di lapisan serving model. Ketiganya menyelesaikan masalah berbeda.

Teknologi yang tepat bukan selalu yang paling cepat di benchmark atau paling ramai dibicarakan. Yang tepat adalah yang menyelesaikan bottleneck nyata pada sistem yang sedang kita bangun.

## Referensi

- [vLLM documentation](https://docs.vllm.ai/)
- [vLLM: Quickstart](https://docs.vllm.ai/en/latest/getting_started/quickstart/)
- [vLLM: OpenAI-compatible server](https://docs.vllm.ai/en/latest/serving/online_serving/openai_compatible_server/)
- [vLLM GitHub repository](https://github.com/vllm-project/vllm)
- [Telegram RAG Assistant v2](https://github.com/ivomahendra/telegram-rag-assistant-v2)