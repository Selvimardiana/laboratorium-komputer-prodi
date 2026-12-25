# Hasil Pengujian — Halaman Kontak dan Profil Admin

Tanggal pengujian: 25 Desember 2026.
Lingkungan: Windows 11, Google Chrome 159.0.8154.113 (headless), Node.js 26.13.1,
Python 3.14.9, Lighthouse 12.6.0, Nu Html Checker (vnu.jar) 20.6.30, server `python -m http.server 8123`
di `http://127.0.0.1:8123`.

Berkas bukti: `dokumentasi/hasil/uji-browser.json`, `uji-w3c.json`, `lighthouse-kontak.{json,html}`,
`lighthouse-profil.{json,html}`. Screenshot: `dokumentasi/screenshot/`.

## 1. W3C Nu Html Checker

Catatan: layanan daring `validator.w3.org/nu` saat pengujian mengalihkan ke halaman gangguan
`status.w3.org`, sehingga pemeriksaan memakai `vnu.jar` lokal (mesin Nu Html Checker yang sama
dengan situs W3C). Perintah: `java -jar vnu.jar --format json --errors-only <berkas>`.
Pemeriksa sudah diuji balik dengan berkas HTML rusak dan berhasil melaporkan galat, jadi hasil
0 galat di bawah bukan karena pemeriksa diam.

| Berkas | Galat | Peringatan |
|---|---|---|
| `index.html` | 0 | 0 |
| `tentang.html` | 0 | 0 |
| `kontak/kontak.html` | 0 | 0 |
| `admin/index.html` | 0 | 0 |
| `admin/profil.html` | 0 | 0 |
| `laporan.html` | 0 | 0 |

## 2. Lighthouse (kategori Performance, Accessibility, Best Practices, SEO)

| Halaman | Performance | Accessibility | Best Practices | SEO | Catatan |
|---|---|---|---|---|---|
| `kontak/kontak.html` | 100 | 100 | 100 | 100 | FCP 0,9 s; LCP 1,1 s; TBT 0 ms; CLS 0 |
| `admin/profil.html` | 98 | 100 | 100 | 100 | FCP 1,7 s; LCP 2,0 s; TBT 0 ms; CLS 0 |

Satu-satunya audit yang belum bernilai 1 pada halaman Profil Admin adalah kecepatan render
pertama (FCP/LCP) karena CSS Bootstrap 5.3.3 dimuat dari CDN. Laporan HTML lengkap ada di
`dokumentasi/hasil/lighthouse-kontak.html` dan `lighthouse-profil.html`.

## 3. Console (Chrome DevTools Protocol: Runtime, Log, Network)

| Halaman | Console error | Exception | Permintaan gagal (≥400) |
|---|---|---|---|
| `kontak/kontak.html` | 0 | 0 | 0 |
| `admin/profil.html` | 0 | 0 | 0 |
| `index.html` | 0 | 0 | 0 |
| `laporan.html` | 0 | 0 | 0 |
| `admin/index.html` | 0 | 0 | 0 |
| `tentang.html` | 2 | 0 | 2 (404 `tentang.js`, 404 `assets/img/lab-ruang.svg`) |

Dua galat di `tentang.html` berasal dari berkas yang belum dibuat oleh bagian lain (di luar
lingkup bagian ini). Sebelum perbaikan, seluruh halaman juga menampilkan 404 `favicon.ico`;
setelah menambahkan `assets/favicon.svg` dan `<link rel="icon">`, galat itu hilang.

## 4. Uji formulir otomatis (skrip `dokumentasi/alat/uji-browser.mjs`)

Skrip membuka halaman di Chrome headless, mengisi/mengklik elemen seperti pengguna, lalu membaca
teks pesan galat, atribut ARIA, dan state halaman. Semua pemeriksaan di bawah berstatus **SESUAI**.

### Halaman Kontak

| # | Skenario | Hasil yang teramati |
|---|---|---|
| 1 | Muat halaman | `min` input tanggal = 2026-12-25 (hari ini); status jam buka terhitung ("● Sedang tutup (WIB)" pukul 20.0x WIB) |
| 2 | Kirim formulir kosong | 5 pesan: "Nama wajib diisi.", "Email wajib diisi.", "Nomor HP wajib diisi.", "Tanggal wajib diisi.", "Pilih alat atau ruang yang akan dipinjam."; fokus pindah ke `nama`; 5 isian `aria-invalid="true"`; kotak sukses tetap tersembunyi |
| 3 | Isi tidak sah: nama "A", email "andi@kampus", HP "12345", tanggal kemarin (2026-12-24), alat kosong | "Nama minimal 3 karakter.", "Format email tidak valid. Contoh: andi@kampus.ac.id.", "Nomor HP harus diawali 08 (atau +62) dan berisi 10–13 angka.", "Tanggal tidak boleh sebelum hari ini (Jumat, 25 Desember 2026).", "Pilih alat atau ruang yang akan dipinjam." |
| 4 | Tanggal hari Minggu (2026-12-27) | "Laboratorium tutup pada hari Minggu. Pilih tanggal lain." |
| 5 | Klik "Bersihkan Isian" | Semua pesan galat hilang, 0 isian `aria-invalid`, nilai isian kosong |
| 6 | Isi benar: Andi Saputra, andi.saputra@kampus.ac.id, "+62 812-3456-7890", 2026-12-26, Laptop, keperluan terisi; kirim | Kotak sukses tampil: "Terima kasih, Andi Saputra. Permohonan peminjaman Laptop untuk Sabtu, 26 Desember 2026 sudah kami catat. Konfirmasi dikirim ke andi.saputra@kampus.ac.id."; fokus ke kotak sukses; formulir kosong kembali; tidak ada galat tersisa |
| 7 | Menu seluler (390×844): klik tombol menu | Kelas `terbuka` ditambahkan, `aria-expanded="true"`, klik kedua menutup kembali; screenshot `05-kontak-seluler.png` tanpa elemen meluber |

### Halaman Profil Admin

| # | Skenario | Hasil yang teramati |
|---|---|---|
| 8 | Muat halaman (localStorage kosong) | Kartu menampilkan Rina Kartika, S.Kom. / rina.kartika@kampus.ac.id / 0812-3456-7890 / WIB (UTC+7) / foto-admin.svg |
| 9 | Kosongkan nama & email lalu Simpan | "Nama wajib diisi.", "Email wajib diisi."; 2 input berkelas `is-invalid`; kotak sukses tetap tersembunyi |
| 10 | Isi salah: nama "R", email "rina@kampus", telepon "12345" | "Nama minimal 3 karakter.", "Format email tidak valid. Contoh: nama@kampus.ac.id.", "Nomor HP harus diawali 08 (atau +62) dan berisi 10–13 angka."; 3 `is-invalid` |
| 11 | Isi benar: "Rina Kartika, M.Kom.", telepon "0813-1111-2222", notifikasi email mati, 50 baris, WITA; Simpan | Alert hijau: "Profil dan pengaturan berhasil disimpan serta diterapkan pada kartu Data Admin Lab."; kartu terbarui (nama, telepon 0813-1111-2222, zona WITA (UTC+8)); `localStorage["profil-admin-lab"]` terisi |
| 12 | Muat ulang halaman | Data hasil simpan tetap tampil di form dan kartu |
| 13 | Ubah nama tanpa simpan lalu "Batalkan Perubahan" | Nama kembali ke "Rina Kartika, M.Kom." (data tersimpan) dan alert sukses tertutup |
| 14 | Pilih berkas `profil.txt` (text/plain) | "Format foto harus JPG, PNG, atau WebP."; input dikosongkan (`files.length` 0) |
| 15 | Pilih berkas PNG 2,2 MB | "Ukuran foto maksimal 2 MB (berkas ini 2.2 MB)."; input dikosongkan |
| 16 | Pilih berkas PNG 1×1 yang sah | Pratinjau `src` foto berubah menjadi `data:image/png;base64,...`; tidak ada pesan galat |
| 17 | "Batalkan Perubahan" setelah pratinjau foto | Foto kartu kembali ke `foto-admin.svg`; data tersimpan tidak berubah |

## 5. Daftar screenshot

| Berkas | Isi |
|---|---|
| `screenshot/01-kontak-desktop.png` | Halaman Kontak tampilan desktop (1280 px), keadaan awal |
| `screenshot/02-kontak-galat-kosong.png` | Formulir dikirim kosong: 5 pesan galat di bawah isian |
| `screenshot/03-kontak-galat-format.png` | Galat format: nama terlalu pendek, email salah, HP salah, tanggal kemarin |
| `screenshot/04-kontak-sukses.png` | Kotak sukses hijau berisi ringkasan permohonan setelah kirim sah |
| `screenshot/05-kontak-seluler.png` | Halaman Kontak tampilan seluler (390 px) |
| `screenshot/06-profil-admin.png` | Halaman Profil Admin keadaan awal (kartu Data Admin Lab + form) |
| `screenshot/07-profil-galat.png` | Validasi profil: nama dan email kosong ditandai merah |
| `screenshot/08-profil-tersimpan.png` | Setelah simpan: alert sukses dan kartu terbarui |

## 6. Cara mengulang pengujian

```bash
# 1) server statis dari akar proyek
python -m http.server 8123

# 2) uji browser + console + screenshot (butuh Chrome & Node)
node dokumentasi/alat/uji-browser.mjs

# 3) validasi W3C (butuh Java dan vnu.jar; lihat dokumentasi/README.md)
python dokumentasi/alat/uji-w3c.py

# 4) Lighthouse
npx lighthouse http://127.0.0.1:8123/kontak/kontak.html --output=json \
  --only-categories=performance,accessibility,best-practices,seo \
  --chrome-flags="--headless=new" --output-path=dokumentasi/hasil/lighthouse-kontak.json
```
