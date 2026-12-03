# Implementasi Blog Astro + Pages CMS

Paket ini adalah overlay untuk repository `ivomahendra/ivomahendra.github.io`.
Ekstrak dari direktori root repository, lalu ikuti pemeriksaan di bawah.

## 1. Cadangkan dan ekstrak

```bash
cd ~/Downloads/ivomahendra-portfolio-v2
git status --short --branch
git switch -c feat/blog-pages-cms
cp -a src src.backup-blog-integration
cp -a public public.backup-blog-integration
unzip -o ~/Downloads/astro-blog-implementation.zip -d .
rm -f public/sitemap.xml
```

Pastikan file ZIP diletakkan di `~/Downloads`. Paket sengaja tidak menyertakan file data profil/proyek Anda.

## 2. Instal dan validasi

```bash
npm install
npm run check
npm run build
```

Build menjalankan sinkronisasi repository GitHub seperti sebelumnya. Jika sinkronisasi memerlukan token/akses jaringan, jalankan di lingkungan yang sudah biasa Anda gunakan.

## 3. Jalankan lokal

```bash
npm run dev
```

Buka:
- http://localhost:4321/id/blog/
- http://localhost:4321/en/blog/

Artikel contoh berstatus `draft: true`, sehingga daftar blog awalnya kosong. Untuk menguji tampilan, ubah `draft: true` menjadi `draft: false` di kedua file contoh, lalu jalankan build lagi.

## 4. Hubungkan Pages CMS

1. Buka https://app.pagescms.org/
2. Login menggunakan GitHub.
3. Pilih repository `ivomahendra/ivomahendra.github.io`.
4. Pastikan GitHub App Pages CMS memiliki izin tulis ke repository.
5. Pages CMS membaca `.pages.yml` di root repository.
6. Buat artikel melalui koleksi Blog. Untuk menerjemahkan, gunakan locale English pada artikel yang sama.

Setiap penyimpanan yang dilakukan CMS akan membuat commit GitHub. Workflow GitHub Actions yang ada akan menerbitkan perubahan tersebut.

## Catatan perilaku

- `draft: true` adalah status publikasi situs. Artikel tidak dibuat sebagai halaman, tidak muncul di daftar, RSS, maupun sitemap.
- Pages CMS juga dapat menyimpan perubahan yang belum disimpan di browser; itu berbeda dengan `draft: true`.
- Terjemahan menggunakan nama file `nama-artikel.md` dan `nama-artikel.en.md`.
- `translationKey` harus sama pada dua bahasa.
- Slug harus unik di dalam bahasa masing-masing.
- Media diunggah ke `public/uploads/blog/`.
- Sitemap dihasilkan oleh `@astrojs/sitemap`; file sitemap manual `public/sitemap.xml` tidak lagi dipakai. Robots menunjuk sitemap root.
- Pencarian artikel berjalan di browser pada konten statis, tanpa backend atau database.
