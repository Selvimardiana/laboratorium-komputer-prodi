# Logbook Mingguan — Bagian Kontak & Profil Admin

Proyek: Website Laboratorium Komputer Prodi (tugas kelompok).
Lingkup bagian ini: halaman Kontak (`kontak/kontak.html`) dan halaman Profil Admin (`admin/profil.html`).

Catatan: tanggal di bawah mengikuti minggu pengerjaan Desember 2026. Sesuaikan tanggalnya
dengan jadwal kelas kalau berbeda.

| Minggu | Tanggal | Target | Kegiatan | Hasil / Kendala | Status |
|---|---|---|---|---|---|
| 1 | 1 – 6 Des 2026 | Analisis kebutuhan halaman Kontak dan Profil Admin | Membaca ulang `README.md`, `index.html`, `tentang.html`, `laporan.html`, `style.css`, `admin.css`; mencatat komponen yang sudah ada (navbar, footer, kartu, tombol, kelas `.pesan-galat`) dan yang belum ada | Ditemukan `style.css` masih berisi penanda konflik merge (`<<<<<<< HEAD`) sehingga seluruh gaya situs tidak terbaca; `script.js` menambah kelas `active` padahal CSS memakai `.terbuka` | Selesai |
| 2 | 7 – 13 Des 2026 | Rancang markup dan aturan validasi | Menyusun struktur formulir permohonan peminjaman (nama, email, nomor HP, tanggal, alat/ruang, keperluan) dengan label, `aria-describedby`, dan tempat pesan galat; menetapkan aturan validasi tiap kolom dan data fiktif alamat/jam buka | Aturan disepakati: nama ≥ 3 huruf, email berpola `nama@domain`, HP 10–13 angka diawali 08/+62, tanggal ≥ hari ini dan bukan Minggu, alat/ruang wajib dipilih | Selesai |
| 3 | 14 – 20 Des 2026 | Implementasi halaman Kontak | Menulis `kontak/kontak.html`, `kontak/kontak.css`, `kontak/kontak.js`; memperbaiki konflik `style.css` (mempertahankan blok gaya utama dan menambah gaya `.deskripsi`), memperbaiki `script.js` (toggle `.terbuka` + `aria-expanded`), menambah `assets/favicon.svg`, memperbaiki tautan Kontak di `index.html` dan `tentang.html` | Formulir memvalidasi saat blur, saat mengetik setelah percobaan kirim, dan saat submit; pesan sukses berisi ringkasan permohonan | Selesai |
| 4 | 21 – 27 Des 2026 | Implementasi Profil Admin dan pengujian | Menulis `admin/profil.html`, `admin/profil.js`, `admin/foto-admin.svg`, menambah gaya pelengkap di `admin.css`; menguji dengan Chrome DevTools Protocol, Nu Html Checker (W3C), Lighthouse, cek Console; mengambil screenshot; menyusun laporan | Profil tersimpan di `localStorage`; validasi foto (format & ukuran 2 MB) dan pratinjau foto berjalan. Lighthouse Kontak 100/100/100/100, Profil 98/100/100/100. Temuan di luar bagian ini: `tentang.html` memuat `tentang.js` dan `assets/img/lab-ruang.svg` yang belum ada (404), tautan `peminjaman.html`/`admin/peminjaman.html` belum ada berkasnya | Selesai |

## Kendala dan tindak lanjut

1. `style.css` berisi konflik merge yang membuat seluruh situs kehilangan gaya. Diselesaikan dengan
   mempertahankan blok gaya utama (yang dipakai `tentang.html`) dan menambahkan gaya `.deskripsi`
   untuk beranda.
2. Layanan daring `validator.w3.org/nu` sedang gangguan (redirect ke `status.w3.org`), sehingga
   validasi W3C dijalankan dengan `vnu.jar` lokal (mesin Nu Html Checker yang sama).
3. Berkas milik bagian lain yang belum ada (`tentang.js`, `assets/img/lab-ruang.svg`,
   `peminjaman.html`) dicatat di laporan sebagai temuan, tidak dibuat karena di luar lingkup.
