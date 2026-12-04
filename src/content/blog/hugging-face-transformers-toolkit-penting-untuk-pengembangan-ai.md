---
title: "Hugging Face Transformers: Toolkit Penting untuk Pengembangan AI"
description: >-
  Mengenal Hugging Face Transformers, library open source untuk menggunakan,
  melatih, dan mengembangkan model AI. Mulai dari pipeline, pretrained models,
  hingga fine-tuning.
slug: mengenal-hugging-face-transformers
lang: id
translationKey: hugging-face-transformers
pubDate: 2026-12-04
updatedDate: 2026-12-04
draft: false
category: Artificial Intelligence
tags:
  - AI
  - Hugging Face
  - Transformers
  - Machine Learning
  - LLM
  - Python
  - AI Engineering
cover: >-
  /uploads/Ilustrasi pengembangan model AI menggunakan Hugging Face
  Transformers.jpeg
coverAlt: Ilustrasi pengembangan model AI menggunakan Hugging Face Transformers
author: Ivo Mahendra
seoTitle: "Hugging Face Transformers: Toolkit Penting untuk Pengembangan AI"
seoDescription: >-
  Mengenal Hugging Face Transformers untuk menggunakan, melatih, dan
  mengembangkan model AI. Pelajari pipeline, pretrained model, dan fine-tuning.
---
# Hugging Face Transformers: Toolkit Penting untuk Pengembangan AI

Ketika mulai mengeksplorasi dunia AI, kita akan menemukan banyak model yang bisa diunduh dan digunakan secara gratis. Ada model untuk memahami teks, membuat ringkasan, menerjemahkan bahasa, mengenali objek dalam gambar, sampai memproses audio.

Masalahnya, setiap model bisa memiliki cara penggunaan yang berbeda. Kita harus memahami arsitektur model, tokenizer, format input, konfigurasi, dan cara membaca hasilnya. Kalau semuanya dikerjakan dari awal untuk setiap model, pekerjaan pengembangan akan cepat menjadi melelahkan.

Di sinilah **Hugging Face Transformers** menjadi menarik.

Library open source ini menyediakan antarmuka yang relatif konsisten untuk menggunakan berbagai pretrained model. Kita tidak perlu selalu menulis ulang seluruh proses pemuatan model dan preprocessing setiap kali ingin mencoba arsitektur yang berbeda.

Buat saya, Transformers merupakan salah satu toolkit yang penting dipahami oleh software engineer yang ingin masuk lebih jauh ke pengembangan AI, bukan hanya menggunakan model melalui API dari layanan lain.

## Apa itu Hugging Face Transformers?

[Hugging Face Transformers](https://github.com/huggingface/transformers) adalah library open source untuk menggunakan dan melatih model machine learning yang sudah dilatih sebelumnya (*pretrained models*).

Library ini mendukung berbagai jenis pekerjaan, antara lain:

- Natural Language Processing (NLP), seperti klasifikasi teks, penerjemahan, dan summarization.
- Text generation menggunakan model bahasa.
- Computer vision, seperti image classification dan object detection.
- Audio processing, termasuk speech recognition.
- Model multimodal yang menggabungkan lebih dari satu jenis input, misalnya teks dan gambar.

Salah satu hal yang membuat ekosistem Hugging Face kuat adalah keterhubungannya dengan [Hugging Face Hub](https://huggingface.co/models). Di sana developer dapat menemukan model, membaca model card, melihat lisensi, memeriksa file yang tersedia, dan mencoba model yang dibagikan oleh komunitas maupun organisasi pengembang.

Jadi, Transformers dan Hugging Face Hub sebenarnya memiliki peran yang berbeda. Transformers adalah library untuk menggunakan model, sedangkan Hub merupakan tempat untuk membagikan dan menemukan berbagai aset machine learning.

## Mengapa library ini banyak digunakan?

Bayangkan kita ingin membuat aplikasi yang dapat mengklasifikasikan teks. Tanpa library dengan antarmuka yang terstandardisasi, kita mungkin harus mempelajari cara kerja model tertentu, memuat bobotnya, menyiapkan tokenizer, mengatur tensor, dan menulis preprocessing sendiri.

Transformers menyediakan beberapa lapisan abstraksi untuk mengurangi pekerjaan tersebut.

Untuk kebutuhan sederhana, kita bisa menggunakan `pipeline()`. Jika membutuhkan kontrol lebih jauh, kita dapat menggunakan `AutoTokenizer` dan `AutoModel`. Jika ingin melatih atau melakukan fine-tuning, tersedia juga `Trainer`.

Dengan pendekatan ini, developer dapat memulai dari penggunaan yang sederhana lalu bergerak ke implementasi yang lebih spesifik tanpa harus mengganti seluruh ekosistem.

## Memahami komponen utamanya

Ada beberapa komponen yang menurut saya perlu dikenal sebelum menggunakan Transformers lebih jauh.

**Pipeline**

`pipeline()` merupakan antarmuka tingkat tinggi untuk menjalankan berbagai tugas AI. Kita cukup menentukan jenis tugas dan model yang ingin digunakan.

Pipeline menangani beberapa tahapan seperti preprocessing, inference, dan post-processing. Ini sangat membantu ketika kita ingin menguji model atau membuat prototype.

**Tokenizer dan Processor**

Model tidak selalu menerima teks mentah secara langsung. Untuk model bahasa, tokenizer mengubah teks menjadi token dan kemudian menjadi representasi numerik yang bisa diproses model.

Untuk model gambar dan audio, terdapat image processor, feature extractor, atau processor yang menangani format input sesuai kebutuhan arsitektur.

**AutoModel**

Transformers menyediakan keluarga kelas `AutoModel` untuk memuat arsitektur model berdasarkan konfigurasi checkpoint. Kita tidak harus selalu mengetahui nama kelas implementasi spesifik dari sebuah arsitektur.

Ada beberapa varian sesuai pekerjaan yang ingin dilakukan, misalnya `AutoModelForCausalLM` untuk causal language modeling dan `AutoModelForSequenceClassification` untuk klasifikasi.

**Trainer**

`Trainer` menyediakan kerangka kerja untuk proses training dan fine-tuning. Kita dapat mengatur parameter training, evaluasi, penyimpanan checkpoint, dan proses pelatihan tanpa harus menulis seluruh training loop sendiri.

Komponen ini bukan berarti kita kehilangan kendali. Jika membutuhkan proses yang lebih khusus, training loop tetap dapat ditulis menggunakan PyTorch secara langsung.

## Mencoba Hugging Face Transformers dengan Python

Salah satu cara paling mudah untuk memulai adalah menggunakan `pipeline()`.

Buat environment Python terpisah agar dependency AI tidak bercampur dengan proyek lain:

```
python -m venv .venv
source .venv/bin/activate

python -m pip install --upgrade pip
python -m pip install "transformers[torch]"
```

Contoh tersebut memasang Transformers beserta dukungan PyTorch. Untuk penggunaan GPU, instalasi PyTorch harus disesuaikan dengan hardware dan konfigurasi sistem yang digunakan.

Sekarang kita bisa mencoba sentiment analysis:

```
from transformers import pipeline

classifier = pipeline(
    "sentiment-analysis",
    model="distilbert/distilbert-base-uncased-finetuned-sst-2-english",
)

result = classifier(
    "I enjoy building applications with open source tools."
)

print(result)
```

Pipeline akan memuat model dan tokenizer yang dibutuhkan, memproses teks, lalu mengembalikan hasil klasifikasi.

Contoh ini menggunakan model berbahasa Inggris. Untuk aplikasi berbahasa Indonesia, kita perlu memilih model yang memang mendukung bahasa Indonesia atau multilingual dan memeriksa model card-nya.

Yang perlu dipahami, `pipeline()` adalah cara praktis untuk memulai, bukan berarti setiap model cocok untuk semua kebutuhan. Pemilihan model tetap harus mempertimbangkan bahasa, jenis data, lisensi, dan target aplikasi.

## Ketika membutuhkan kontrol lebih: AutoTokenizer dan AutoModel

Pada tahap berikutnya, kita mungkin ingin mengatur proses inference dengan lebih detail. Di sinilah kelas `AutoTokenizer` dan `AutoModel` berguna.

Contoh berikut menggunakan model GPT-2 untuk text generation:

```
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

model_id = "openai-community/gpt2"

tokenizer = AutoTokenizer.from_pretrained(model_id)

model = AutoModelForCausalLM.from_pretrained(model_id)

inputs = tokenizer(
    "Open source AI engineering is",
    return_tensors="pt",
)

with torch.no_grad():
    outputs = model.generate(
        **inputs,
        max_new_tokens=50,
        do_sample=True,
        temperature=0.7,
    )

result = tokenizer.decode(
    outputs[0],
    skip_special_tokens=True,
)

print(result)
```

Di sini kita melihat proses yang lebih terbuka: tokenizer mempersiapkan input, model melakukan inference, kemudian tokenizer mengubah output token menjadi teks.

GPT-2 pada contoh ini merupakan model text generation dasar, bukan model instruction-tuned yang dirancang untuk mengikuti percakapan seperti chatbot modern. Contoh ini ditujukan untuk memperlihatkan alur kerja Transformers, bukan sebagai rekomendasi model chatbot.

## Tidak hanya inference, tetapi juga fine-tuning

Salah satu alasan Transformers banyak digunakan dalam pengembangan AI adalah dukungannya terhadap training dan fine-tuning.

Kita tidak selalu harus melatih model dari awal. Dalam banyak kasus, pretrained model sudah memiliki kemampuan dasar yang cukup baik. Developer dapat menyesuaikannya menggunakan dataset tertentu agar lebih cocok dengan kebutuhan aplikasi.

Contohnya:

- Model klasifikasi teks disesuaikan dengan kategori dokumen internal.
- Model bahasa di-fine-tune menggunakan dataset domain tertentu.
- Model speech recognition disesuaikan dengan karakteristik data audio.
- Model vision dilatih lebih lanjut untuk mengenali objek yang spesifik.

Transformers menyediakan `Trainer` untuk membantu mengelola proses tersebut. Ekosistemnya juga terhubung dengan library lain seperti [Datasets](https://github.com/huggingface/datasets), [PEFT](https://github.com/huggingface/peft), dan [Accelerate](https://github.com/huggingface/accelerate).

PEFT, misalnya, memungkinkan pendekatan fine-tuning yang hanya melatih sebagian kecil parameter tambahan, seperti adapter, alih-alih memperbarui seluruh bobot model. Teknik seperti LoRA menjadi salah satu pendekatan yang banyak digunakan untuk mengurangi kebutuhan resource saat fine-tuning.

## Kelebihan Hugging Face Transformers

Ada beberapa hal yang membuat library ini menarik untuk developer.

**Ekosistem model yang luas.** Kita bisa menemukan berbagai model dan arsitektur dalam satu ekosistem. Ini mempermudah eksperimen dan perbandingan model untuk tugas yang berbeda.

**API yang konsisten.** Keluarga `AutoModel`, tokenizer, dan pipeline memberikan pola penggunaan yang relatif seragam. Kita bisa mencoba beberapa model tanpa harus selalu memulai dari nol.

**Mendukung banyak jenis tugas AI.** Tidak terbatas pada LLM atau NLP. Transformers juga mencakup computer vision, audio, dan multimodal.

**Mendukung inference dan training.** Library ini dapat digunakan untuk menjalankan pretrained model maupun melakukan fine-tuning. Developer dapat bergerak dari prototype ke eksperimen training dalam ekosistem yang sama.

**Dokumentasi dan komunitas yang besar.** Model card, tutorial, forum, serta repository open source memberikan banyak referensi ketika kita sedang belajar atau mengalami kendala.

## Kekurangan yang perlu dipertimbangkan

Semakin sering digunakan, kita juga akan menyadari bahwa Transformers bukan library yang selalu sederhana.

**Kompleksitas API.** `pipeline()` memang mudah digunakan, tetapi ketika masuk ke konfigurasi tokenizer, generation, model architecture, atau training, jumlah parameter dan pilihan yang tersedia bisa terasa banyak. Perilaku tertentu juga dapat berbeda tergantung model dan task yang digunakan.

**Dependency cukup besar.** Penggunaan Transformers sering melibatkan PyTorch dan library pendukung lainnya. Untuk proyek tertentu, kebutuhan dependency dan ukuran instalasi dapat menjadi pertimbangan tersendiri.

**Konsumsi resource.** Transformers bukan runtime ringan yang otomatis membuat semua model bisa berjalan pada hardware terbatas. Kebutuhan RAM dan VRAM tetap bergantung pada ukuran model, precision, context, batch, serta konfigurasi inference.

**Perubahan versi.** Ekosistemnya berkembang aktif. API, dependency, dan dukungan model dapat berubah. Tutorial lama belum tentu berjalan persis sama dengan versi library yang baru.

**Tidak semua model siap digunakan begitu saja.** Kita tetap perlu membaca model card, memahami lisensi, memeriksa kebutuhan dependency, dan memastikan format input serta task yang digunakan sesuai.

## Apa pendapat developer lain?

Diskusi komunitas memperlihatkan dua sisi yang cukup jelas.

Di satu sisi, developer mengapresiasi kemudahan untuk menemukan dan mencoba model. Dalam sebuah diskusi di r/learnmachinelearning, seorang pengguna menceritakan bahwa API seperti `pipeline()` dan `Trainer` membuat eksperimen model serta fine-tuning terasa jauh lebih mudah diakses. Hal yang sebelumnya membutuhkan banyak kode dapat dicoba dengan implementasi yang relatif singkat.

Namun, ada juga kritik dari developer yang mulai menggunakan bagian internal library secara lebih mendalam. Dalam diskusi r/MachineLearning pada Agustus 2024, beberapa pengguna menyoroti kompleksitas konfigurasi, perilaku parameter yang tidak selalu mudah dipahami, dan tantangan ketika harus memodifikasi implementasi model.

Ada pula diskusi di Hugging Face Forums yang membahas persoalan kompatibilitas versi dan dependency antar-library. Ini mengingatkan kita bahwa menggunakan ekosistem yang besar berarti perlu lebih disiplin dalam mengelola environment Python.

Menurut saya, kritik tersebut perlu dibaca sesuai konteksnya. Pengalaman menggunakan `pipeline()` untuk prototype tentu berbeda dengan mengembangkan arsitektur model, mengoptimalkan training, atau melakukan debugging pada level internal library.

Transformers memang sangat membantu untuk memulai dan bereksperimen. Tetapi semakin jauh kita masuk ke bagian teknisnya, semakin penting memahami konsep machine learning dan struktur library itu sendiri.

## Transformers dibandingkan Ollama dan llama.cpp

Ketiga proyek ini sering muncul dalam pembahasan local AI, tetapi sebenarnya berada pada lapisan yang berbeda.

Hugging Face Transformers berfokus pada definisi model, pemuatan pretrained model, inference, dan training. Kita dapat menggunakannya langsung dari Python untuk membangun eksperimen maupun aplikasi machine learning.

Ollama lebih berorientasi pada pengalaman menjalankan dan mengelola model secara lokal. Developer dapat mengunduh model dan mengaksesnya melalui CLI atau API dengan proses yang lebih sederhana.

Sementara itu, llama.cpp berfokus pada inference engine yang efisien dan memberikan kontrol konfigurasi lebih langsung, khususnya dalam ekosistem GGUF.

Ketiganya tidak harus saling menggantikan. Bahkan, model dari ekosistem Hugging Face dapat menjadi sumber model untuk runtime lain setelah melalui proses konversi atau penyesuaian format yang diperlukan.

Pilihan tool sebaiknya mengikuti kebutuhan. Jika ingin melakukan fine-tuning atau bereksperimen dengan arsitektur model, Transformers adalah pilihan yang relevan. Jika hanya ingin menyediakan model lokal sebagai service, Ollama atau llama.cpp mungkin lebih praktis.

## Bagaimana posisinya dalam pengembangan sistem AI?

Dalam sebuah proyek AI, Transformers bisa digunakan pada beberapa tahap:

```
Dataset
   |
   v
Preprocessing
   |
   v
Hugging Face Transformers
   |
   +------> Inference
   |
   +------> Fine-tuning
   |
   v
Model Artifact
   |
   v
Inference Runtime / Application
```

Kita dapat menggunakan Transformers untuk menyiapkan dan menguji model, kemudian memilih runtime lain untuk deployment jika memang lebih sesuai dengan kebutuhan performa dan infrastruktur.

Dalam sistem RAG, misalnya, Transformers juga dapat digunakan untuk menjalankan model embedding atau model reranking tertentu. Namun, pemilihan model harus disesuaikan dengan kebutuhan retrieval, bahasa, ukuran data, dan resource yang tersedia.

Pemisahan tanggung jawab ini membuat arsitektur lebih fleksibel. Kita tidak harus menggunakan satu library untuk seluruh proses pengembangan AI.

## Penutup

Buat saya, Hugging Face Transformers adalah salah satu library yang layak masuk ke daftar pengetahuan dasar seorang AI engineer.

Ollama membantu kita menjalankan model. llama.cpp membantu kita memahami dan mengatur inference secara lebih langsung. Transformers membawa kita lebih dekat ke proses pengembangan model itu sendiri: memuat arsitektur, mempersiapkan data, melakukan inference, hingga fine-tuning.

Memang ada kurva belajar yang perlu dilewati. Dependency, konfigurasi, dan perubahan versi bisa menjadi tantangan tersendiri. Tetapi memahami library ini akan membuka lebih banyak pilihan ketika kita ingin membangun sistem AI yang tidak hanya bergantung pada layanan eksternal.

Saya melihat Transformers bukan sebagai solusi untuk semua kebutuhan, melainkan sebagai toolkit yang memberi fondasi kuat untuk bereksperimen dan mengembangkan model machine learning secara lebih mandiri.

### Referensi

- [GitHub — Hugging Face Transformers](https://github.com/huggingface/transformers)
- [Official Documentation — Transformers](https://huggingface.co/docs/transformers)
- [Hugging Face Hub — Models](https://huggingface.co/models)
- [Transformers — Pipelines](https://huggingface.co/docs/transformers/en/main_classes/pipelines)
- [Transformers — Loading Models](https://huggingface.co/docs/transformers/models)
- [Reddit — Hugging Face Transformers: Bad Design?](https://www.reddit.com/r/MachineLearning/comments/1eu3auv/d_huggingface_transformers_bad_design/)
- [Reddit — Using Hugging Face Transformers Feels Like Cheating](https://www.reddit.com/r/learnmachinelearning/comments/1csx8zh/using_huggingfaces_transformers_feels_like/)
- [Hugging Face Forums — About Different Versions of the Same Library](https://discuss.huggingface.co/t/about-different-versions-of-same-library/172336)