---
title: "llama.cpp: Menjalankan LLM Lokal dengan Kontrol Lebih Mendalam"
description: >-
  Mengenal llama.cpp, inference engine open source untuk menjalankan Large
  Language Model di CPU dan GPU. Bahas GGUF, quantization, API server,
  kelebihan, dan keterbatasannya.
slug: mengenal-llama-cpp
lang: id
translationKey: llama-cpp-local-inference
pubDate: 2026-12-04
updatedDate: 2026-12-04
draft: false
category: Artificial Intelligence
cover: >-
  /uploads/Ilustrasi menjalankan Large Language Model secara lokal menggunakan
  llama.cpp.jpeg
coverAlt: Ilustrasi menjalankan Large Language Model secara lokal menggunakan llama.cpp
author: Ivo Mahendra
---
# llama.cpp: Menjalankan LLM Lokal dengan Kontrol Lebih Mendalam

Ada satu hal yang cukup menarik ketika mulai membangun sistem AI lokal: menjalankan model ternyata bukan hanya soal memilih model yang bagus. Runtime yang digunakan juga punya pengaruh besar terhadap bagaimana model bekerja, berapa banyak resource yang dibutuhkan, dan seberapa jauh kita bisa mengatur proses inference.

Pada artikel sebelumnya, saya membahas Ollama sebagai salah satu cara paling praktis untuk mulai menjalankan Large Language Model (LLM) di komputer sendiri. Kali ini, saya ingin membahas proyek yang berada sedikit lebih dekat ke lapisan inference-nya, yaitu **llama.cpp**.

Buat saya, llama.cpp menarik bukan hanya karena performanya, tetapi juga karena pendekatannya. Kita mendapatkan kendali yang lebih langsung terhadap model dan konfigurasi runtime. Konsekuensinya, ada lebih banyak hal teknis yang perlu dipahami.

## Apa sebenarnya llama.cpp?

[llama.cpp](https://github.com/ggml-org/llama.cpp) adalah proyek open source untuk menjalankan inference model bahasa besar menggunakan C/C++. Tujuan utamanya adalah membuat model dapat dijalankan secara efisien di berbagai jenis hardware, baik CPU maupun GPU, tanpa harus bergantung pada infrastruktur khusus.

Proyek ini dibangun di atas library [ggml](https://github.com/ggml-org/ggml), yang menangani operasi tensor dan komputasi yang dibutuhkan selama inference.

Nama `llama.cpp` memang berasal dari keluarga model LLaMA, tetapi penggunaannya sekarang tidak terbatas pada model LLaMA saja. Selama model tersedia atau dapat dikonversi ke format yang didukung, kita bisa menjalankannya melalui ekosistem ini.

Salah satu format yang paling sering ditemui adalah **GGUF**. Format ini menyimpan bobot model beserta metadata yang diperlukan untuk menjalankannya. Banyak model yang dibagikan melalui Hugging Face menyediakan varian GGUF agar bisa digunakan oleh llama.cpp.

## Mengapa GGUF dan quantization penting?

Ketika mengunduh model AI, kita biasanya akan menemukan beberapa varian seperti Q4\_K\_M, Q5\_K\_M, Q8\_0, atau F16. Ini bukan sekadar nama file yang berbeda. Varian tersebut berkaitan dengan representasi numerik bobot model, termasuk tingkat quantization yang digunakan.

Quantization adalah proses mengurangi presisi representasi bobot model agar kebutuhan memori lebih kecil. Sebagai contoh, model dengan bobot berpresisi lebih tinggi biasanya membutuhkan ruang penyimpanan dan memori lebih besar dibandingkan versi quantized.

Ada trade-off yang perlu dipahami: ukuran model yang lebih kecil bisa membuat inference lebih mudah dijalankan pada hardware terbatas, tetapi quantization juga berpotensi memengaruhi kualitas output. Seberapa besar dampaknya bergantung pada model, metode quantization, dan jenis pekerjaan yang dilakukan.

Karena itu, memilih model bukan hanya tentang mencari parameter terbesar. Model yang lebih kecil dengan quantization yang sesuai kadang jauh lebih masuk akal daripada memaksakan model besar yang membuat sistem kehabisan memori.

Dokumentasi resmi llama.cpp menyediakan panduan untuk memperoleh model, menggunakan GGUF, dan melakukan quantization. Saya menyarankan membaca bagian tersebut sebelum mulai mengumpulkan banyak model tanpa mengetahui kebutuhan memorinya.

## Cara kerja llama.cpp dalam sebuah aplikasi

Secara sederhana, alurnya bisa dibayangkan seperti ini:

1. Kita menyiapkan model dalam format yang didukung, umumnya GGUF.
2. llama.cpp memuat model ke memori sistem dan, jika tersedia serta dikonfigurasi, memanfaatkan GPU.
3. Prompt dikirim ke model untuk diproses.
4. Model menghasilkan token secara bertahap.
5. Hasilnya dikembalikan melalui CLI atau server API.

Yang menarik, llama.cpp tidak hanya menyediakan program untuk menjalankan prompt dari terminal. Proyek ini juga menyediakan `llama-server`, yaitu HTTP server yang memungkinkan aplikasi lain berkomunikasi dengan model melalui API.

Dengan pendekatan tersebut, aplikasi Python, backend web, atau service internal tidak harus mengintegrasikan inference engine langsung ke dalam kode aplikasinya. Aplikasi cukup mengirim request ke server.

## Mencoba llama.cpp

Ada beberapa cara untuk memasang llama.cpp: menggunakan binary yang sudah disediakan, package manager yang mendukung, Docker, atau membangunnya sendiri dari source.

Untuk developer yang ingin memahami proses build dan mengaktifkan backend sesuai hardware, membangun dari source merupakan pilihan yang menarik. Contoh berikut menggunakan CMake untuk build CPU standar:

```
git clone https://github.com/ggml-org/llama.cpp
cd llama.cpp

cmake -B build
cmake --build build --config Release -j 8
```

Perintah tersebut membangun versi CPU. Jika ingin menggunakan akselerasi GPU, backend yang sesuai perlu diaktifkan ketika konfigurasi build. Misalnya, untuk NVIDIA CUDA:

```
cmake -B build -DGGML_CUDA=ON
cmake --build build --config Release -j 8
```

Opsi backend dan dependensinya perlu disesuaikan dengan sistem operasi, driver, serta GPU yang digunakan. Jangan langsung menganggap build CUDA, Vulkan, Metal, atau backend lain akan bekerja tanpa persiapan tambahan.

Setelah proses build selesai, kita bisa menjalankan model GGUF yang sudah tersedia di komputer:

```
./build/bin/llama-cli \
  -m ./models/model.gguf \
  -p "Jelaskan apa itu local AI secara singkat."
```

Nama file `model.gguf` di atas hanya contoh. Ganti dengan lokasi model yang benar.

## Menyediakan model sebagai API

Bagian ini yang menurut saya cukup penting untuk kebutuhan software engineering. Dengan `llama-server`, model bisa dijalankan sebagai service yang dapat diakses aplikasi lain.

Contoh menjalankan server:

```
./build/bin/llama-server \
  -m ./models/model.gguf \
  --host 127.0.0.1 \
  --port 8080
```

Setelah server berjalan, aplikasi dapat mengirim request ke endpoint API yang disediakan. llama.cpp mendukung sejumlah endpoint yang kompatibel dengan format API OpenAI, termasuk chat completions.

Contoh menggunakan Python:

```
from openai import OpenAI

client = OpenAI(
    base_url="http://127.0.0.1:8080/v1",
    api_key="not-needed",
)

response = client.chat.completions.create(
    model="local-model",
    messages=[
        {
            "role": "user",
            "content": "Jelaskan perbedaan CPU inference dan GPU inference."
        }
    ],
)

print(response.choices[0].message.content)
```

Contoh ini menggunakan OpenAI Python SDK sebagai HTTP client. Model tetap berjalan secara lokal melalui `llama-server`; nama model pada request harus disesuaikan dengan konfigurasi server yang digunakan.

Dengan pola seperti ini, kita bisa memisahkan tanggung jawab aplikasi dan inference engine. Backend tidak perlu tahu detail bagaimana bobot model dimuat atau bagaimana GPU digunakan. Backend cukup berkomunikasi melalui API.

## Hal yang membuat llama.cpp menarik

Ada beberapa alasan mengapa llama.cpp layak dipelajari oleh developer yang serius membangun sistem AI lokal.

**Kontrol konfigurasi lebih luas.** Kita bisa mengatur jumlah CPU threads, ukuran context, batch, GPU offloading, tipe cache, dan berbagai parameter inference lainnya. Ini berguna ketika kita ingin menyesuaikan runtime dengan karakteristik hardware.

**Dukungan hardware yang beragam.** llama.cpp tidak hanya berorientasi pada GPU kelas atas. Proyek ini menyediakan beberapa backend untuk menjalankan model pada CPU dan berbagai akselerator, meskipun hasil dan tingkat dukungannya bergantung pada perangkat serta konfigurasi build.

**Ekosistem GGUF.** Format GGUF memudahkan developer menemukan dan mencoba berbagai model quantized. Kita bisa membandingkan ukuran model dan kualitas hasil tanpa harus selalu menggunakan bobot berpresisi penuh.

**Bisa dijadikan service.** Melalui `llama-server`, inference dapat dipisahkan dari aplikasi utama. Ini membuatnya lebih mudah diintegrasikan ke backend, tools internal, atau sistem RAG.

## Kekurangannya: fleksibel bukan berarti selalu mudah

Di sisi lain, fleksibilitas llama.cpp juga membawa tanggung jawab konfigurasi yang lebih besar.

Pertama, proses instalasi dan build bisa menjadi pekerjaan tersendiri. Developer perlu memahami CMake, compiler, dependency, dan backend komputasi yang ingin digunakan. Jika akselerasi GPU tidak terdeteksi, masalahnya bisa berasal dari build configuration, driver, atau dukungan hardware.

Kedua, memilih parameter inference membutuhkan pemahaman teknis. Ukuran context, jumlah GPU layers, batch size, dan jenis quantization bisa memengaruhi penggunaan RAM, VRAM, serta kecepatan. Konfigurasi yang bagus pada satu komputer belum tentu cocok untuk komputer lain.

Ketiga, pengelolaan model lebih terasa sebagai pekerjaan developer. Kita perlu mengetahui dari mana model diperoleh, apakah formatnya kompatibel, berapa ukuran file-nya, dan apakah lisensinya sesuai dengan kebutuhan penggunaan.

Jadi, kalau kebutuhan kita hanya menjalankan model dan mencoba prompt sesekali, ada kemungkinan pengalaman awal menggunakan llama.cpp terasa lebih teknis dibandingkan Ollama.

## Apa kata developer lain?

Diskusi di komunitas local AI memperlihatkan pola yang cukup menarik. Sebagian pengguna memilih llama.cpp karena ingin mengatur inference lebih jauh, sementara sebagian lain tetap menyukai runtime dengan setup yang lebih sederhana.

Dalam sebuah diskusi di r/LocalLLaMA pada November 2026, seorang pengguna membagikan pengalamannya memindahkan workload tertentu dari Ollama ke `llama-server`. Ia mengaitkan peningkatan performa pada workload miliknya dengan pengelolaan prompt cache dan konfigurasi server. Namun, hasil tersebut berasal dari skenario aplikasi dan hardware tertentu, bukan bukti bahwa llama.cpp selalu lebih cepat untuk semua penggunaan.

Diskusi lain di Reddit juga memperlihatkan bahwa hasil benchmark bisa berubah ketika konfigurasi context, jumlah request paralel, dan alokasi memori tidak disamakan. Ini poin yang penting: membandingkan dua inference engine tanpa menyamakan model, quantization, context, dan parameter runtime bisa menghasilkan kesimpulan yang menyesatkan.

Buat saya, pelajaran dari diskusi tersebut bukan bahwa satu tool harus selalu menggantikan tool lain. Justru kita perlu memahami workload yang ingin dijalankan. Kalau membutuhkan kontrol lebih dalam dan bersedia mengelola konfigurasi, llama.cpp menawarkan banyak ruang untuk eksperimen. Kalau prioritasnya adalah kemudahan penggunaan, runtime yang lebih sederhana tetap punya tempat.

## llama.cpp atau Ollama?

Keduanya sering dibandingkan, tetapi sebenarnya memiliki pendekatan penggunaan yang berbeda.

Ollama menyediakan pengalaman yang lebih terintegrasi untuk mengunduh, mengelola, dan menjalankan model. Banyak detail runtime disederhanakan sehingga developer bisa lebih cepat mulai bereksperimen.

llama.cpp memberikan akses yang lebih langsung terhadap proses inference. Kita bisa mengatur lebih banyak parameter, memilih model GGUF sendiri, dan membangun service dengan konfigurasi yang lebih spesifik.

Ada satu hal yang juga perlu diluruskan: keduanya tidak sepenuhnya berdiri sebagai teknologi yang saling terpisah. Ollama menggunakan komponen dari ekosistem llama.cpp untuk menjalankan banyak model, meskipun pengalaman penggunaan, pengelolaan model, dan konfigurasi runtime yang disediakan tetap berbeda.

Pilihan yang tepat bergantung pada kebutuhan. Saya tidak melihat alasan untuk memaksakan hanya satu tool dalam semua proyek.

## Di mana posisi llama.cpp dalam arsitektur AI lokal?

Untuk sistem AI yang lebih besar, saya melihat llama.cpp sebagai salah satu komponen di lapisan inference.

Sebagai gambaran:

```
User / Developer
       |
       v
Application Backend
       |
       v
API / Orchestration Layer
       |
       v
llama-server
       |
       v
GGUF Model
       |
       v
CPU / GPU
```

Di luar alur tersebut, sistem masih bisa memiliki PostgreSQL atau vector database untuk penyimpanan pengetahuan, embedding model untuk semantic search, serta komponen retrieval untuk RAG.

Dengan pemisahan seperti ini, kita tidak mengikat seluruh aplikasi pada satu runtime. Jika suatu saat ingin mengganti inference engine, perubahan bisa dibatasi pada lapisan komunikasi model selama kontrak API dan fitur yang dibutuhkan tetap kompatibel.

## Penutup

Menurut saya, llama.cpp adalah salah satu proyek yang layak dipahami ketika kita mulai bergerak dari sekadar mencoba model AI lokal menuju membangun sistem yang lebih serius.

Ollama membantu kita memulai dengan cepat. llama.cpp mengajak kita memahami lebih jauh apa yang terjadi di balik proses inference: bagaimana model dimuat, bagaimana memori digunakan, bagaimana GPU dimanfaatkan, dan bagaimana runtime disesuaikan dengan kebutuhan aplikasi.

Kita tidak harus langsung menggunakannya untuk semua hal. Namun, memahami cara kerjanya akan membantu ketika suatu saat kita perlu mengoptimalkan penggunaan resource, menguji model GGUF, atau membangun inference service sendiri.

Pada akhirnya, memilih teknologi AI bukan soal siapa yang paling populer atau siapa yang mencatat angka benchmark tertinggi. Yang lebih penting adalah memahami kebutuhan sistem, keterbatasan hardware, dan konsekuensi teknis dari setiap pilihan.

### Referensi

- [GitHub — ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- [llama.cpp — Build Guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md)
- [llama.cpp — Obtaining and Quantizing Models](https://github.com/ggml-org/llama.cpp/blob/master/docs/models.md)
- [llama.cpp — HTTP Server Documentation](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md)
- [Reddit — Pengalaman pengguna membandingkan Ollama dan llama.cpp](https://www.reddit.com/r/LocalLLaMA/comments/1y5d3lb/lesson_learned_ollamas_perrequest_context_window/)
- [Reddit — Diskusi perbandingan performa Ollama dan llama.cpp](https://www.reddit.com/r/LocalLLM/comments/1xv5bx1/i_expected_ollama_and_llamacpp_to_perform_the/)