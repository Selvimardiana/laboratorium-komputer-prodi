# Laporan — Halaman Kontak dan Profil Admin

Website Laboratorium Komputer Prodi (tugas kelompok). Dokumen ini merangkum bagian
halaman Kontak dan halaman Profil Admin beserta pengujiannya.

## 1. Berkas yang dibuat / diubah

| Berkas | Keterangan |
|---|---|
| `kontak/kontak.html` | Halaman Kontak: hero, formulir permohonan peminjaman, alamat lab, jam buka, kontak cepat |
| `kontak/kontak.css` | Gaya khusus halaman Kontak (grid dua kolom, tabel jam buka, status buka, notifikasi sukses) |
| `kontak/kontak.js` | Validasi formulir + pesan galat di halaman, ringkasan sukses, status buka berdasarkan jam WIB, penghitung karakter |
| `admin/profil.html` | Dashboard Profil Admin: kartu Data Admin Lab + formulir ubah profil dan pengaturan |
| `admin/profil.js` | Validasi form profil (nama, email, telepon, foto), pratinjau foto, simpan ke `localStorage`, tombol batalkan |
| `admin/foto-admin.svg` | Foto/avatar admin fiktif (Rina Kartika) |
| `admin.css` | Tambahan gaya: `.foto-profil`, `.pesan-galat-kecil`, keadaan `.is-invalid` |
| `style.css` | Konflik merge dihapus (penanda `<<<<<<<` / `=======` / `>>>>>>>`), tambah gaya `.deskripsi`, alias `.nav-menu.active` |
| `script.js` | Toggle menu memakai kelas `.terbuka` + memperbarui `aria-expanded` dan `aria-label`, dengan penjagaan bila elemen tidak ada |
| `index.html`, `tentang.html` | Tautan menu Kontak diarahkan ke `kontak/kontak.html`; perbaikan `<p>` bersarang di beranda; atribut tombol menu |
| `laporan.html` | Perbaikan tautan agar sesuai lokasi berkas (`admin.css`, `admin/index.html`, `admin/profil.html`) |
| `assets/favicon.svg` + tag `<link rel="icon">` di semua halaman | Menghilangkan galat 404 `favicon.ico` di Console |
| `dokumentasi/` | Logbook, laporan ini, hasil tes, screenshot, dan skrip uji |

## 2. Halaman Kontak (`kontak/kontak.html`)

- **Formulir permohonan peminjaman** dengan kolom: nama lengkap, email, nomor HP, tanggal
  pemakaian, alat atau ruang (dropdown berisi optgroup Alat: Laptop, Proyektor, Keyboard,
  Mouse, Router jaringan; Ruang: Lab 1, Lab 2), serta keperluan (opsional, maks. 200 karakter
  dengan penghitung).
- **Alamat lab (fiktif)**: Gedung C Lantai 2, Kampus Universitas Nusantara, Jalan Contoh Raya
  45, Bandung 40123.
- **Jam buka (fiktif)**: Senin–Jumat 08.00–16.00 WIB, Sabtu 08.00–12.00 WIB, Minggu dan hari
  libur tutup. Ditambah indikator otomatis "Buka sekarang / Sedang tutup (WIB)" yang dihitung
  dari jam perangkat (dikonversi ke UTC+7).
- **Kontak cepat (fiktif)**: telepon, WhatsApp, email.
- Navigasi memakai komponen yang sama dengan halaman lain (navbar, footer, tombol "Login Admin").

### Aturan validasi (`kontak/kontak.js`)

| Kolom | Aturan | Contoh pesan galat |
|---|---|---|
| Nama | Wajib, minimal 3 karakter, hanya huruf/spasi/titik/koma/tanda hubung | "Nama minimal 3 karakter." |
| Email | Wajib, pola `nama@domain.tld` | "Format email tidak valid. Contoh: andi@kampus.ac.id." |
| Nomor HP | Wajib, diawali 08 atau +62 (dinormalkan ke 08), 10–13 angka; spasi/strip/titik diabaikan | "Nomor HP harus diawali 08 (atau +62) dan berisi 10–13 angka." |
| Tanggal | Wajib, tidak boleh sebelum hari ini, tidak boleh hari Minggu | "Laboratorium tutup pada hari Minggu. Pilih tanggal lain." |
| Alat atau ruang | Wajib dipilih | "Pilih alat atau ruang yang akan dipinjam." |
| Keperluan | Opsional, maksimal 200 karakter | "Keterangan maksimal 200 karakter." |

Perilaku:

- Atribut `novalidate` dipasang agar pesan buatan sendiri yang tampil, bukan tooltip bawaan browser.
- Validasi berjalan saat blur (bila sudah diisi), saat mengetik setelah percobaan kirim pertama,
  dan saat submit. Fokus dipindahkan ke isian salah pertama.
- Setiap isian salah diberi `aria-invalid="true"`, kelas `.tidak-sah` pada pembungkusnya, dan
  pesan galat pada `<p class="pesan-galat" aria-live="polite">` yang terhubung lewat `aria-describedby`.
- Bila sah: kotak sukses hijau (`role="status"`) muncul berisi ringkasan (nama, alat, tanggal
  dalam format Indonesia, email), formulir dikosongkan, dan fokus dipindahkan ke kotak sukses.
- Tombol "Bersihkan Isian" mengosongkan form, menghapus semua pesan galat, dan menyembunyikan
  kotak sukses. `min` pada input tanggal selalu diset ke tanggal hari ini.

## 3. Halaman Profil Admin (`admin/profil.html`)

- **Kartu Data Admin Lab** (data fiktif): foto (avatar SVG), nama "Rina Kartika, S.Kom.",
  jabatan "Admin Laboratorium", email `rina.kartika@kampus.ac.id`, ID Admin LAB-014, nomor HP,
  zona waktu, status "Aktif".
- **Form ubah profil dan pengaturan**:
  - Nama lengkap, email, nomor HP (opsional), ganti foto profil (opsional; JPG/PNG/WebP, maks. 2 MB).
  - Pengaturan: notifikasi email permohonan baru, tampilkan nama admin di halaman kontak publik,
    baris per halaman tabel (10/25/50), zona waktu tampilan (WIB/WITA/WIT).
  - Tombol "Simpan Perubahan" dan "Batalkan Perubahan".
- **Validasi** (`admin/profil.js`): pesan galat di bawah tiap isian (`.pesan-galat-kecil`,
  `aria-live="polite"`), kelas Bootstrap `is-invalid` pada input, fokus ke isian salah pertama.
  Aturan: nama ≥ 3 karakter (huruf, spasi, titik, koma, tanda hubung), email berpola email,
  nomor HP opsional tetapi bila diisi harus 08/+62 dengan 10–13 angka, foto harus bertipe
  JPG/PNG/WebP dan ≤ 2 MB (berkas tidak sah langsung dikosongkan dari input).
- **Interaksi**: foto yang sah langsung dipratinjau di kartu kiri (FileReader); setelah simpan,
  kartu diperbarui dan data disimpan ke `localStorage` (`profil-admin-lab`) sehingga bertahan
  setelah halaman dimuat ulang; "Batalkan Perubahan" mengembalikan form dan kartu ke data tersimpan.
- Halaman memakai Bootstrap 5.3.3 (CDN) dan `../admin.css`, struktur navbar dan sidebar mengikuti
  halaman `laporan.html`.

## 4. Aksesibilitas

- Setiap input memiliki `<label for>`; pesan galat terhubung dengan `aria-describedby`;
  `aria-invalid` diperbarui saat status berubah.
- Ada skip link "Lewati ke konten utama" di halaman Kontak, tombol menu dengan `aria-expanded`
  dan `aria-controls`, `aria-current="page"` pada menu aktif.
- Kontras teks utama memenuhi audit aksesibilitas Lighthouse (skor 100 di kedua halaman).
- Tabel jam buka memakai `<th scope="row">` dan caption tersembunyi (`.sr-only`).

## 5. Hasil pengujian

Rincian lengkap ada di `dokumentasi/hasil-tes.md` dan berkas JSON/HTML di `dokumentasi/hasil/`.

- **Nu Html Checker (W3C)**: 0 galat untuk 6 halaman (`index`, `tentang`, `kontak/kontak`,
  `admin/index`, `admin/profil`, `laporan`).
- **Lighthouse 12.6.0 (Chrome 159, lokal)**: Kontak 100 / 100 / 100 / 100
  (Performance / Accessibility / Best Practices / SEO); Profil Admin 98 / 100 / 100 / 100
  (FCP 1,7 s dan LCP 2,0 s karena memuat CSS Bootstrap dari CDN).
- **Console**: 0 error, 0 exception, 0 permintaan gagal di halaman Kontak dan Profil Admin.
- **Uji formulir otomatis**: 17 skenario (lihat `hasil-tes.md`), semuanya sesuai harapan.

## 6. Temuan untuk bagian lain (belum diperbaiki karena di luar lingkup)

- `tentang.html` memuat `tentang.js` dan `assets/img/lab-ruang.svg` yang belum ada di repositori
  (404 di Console, dan akordeon tata tertib belum berfungsi karena skripnya belum ada).
- Tautan ke `peminjaman.html` (di `laporan.html` dan sidebar admin) belum memiliki berkasnya.
- `laporan.html` berada di akar proyek, bukan di `admin/` seperti tertulis di komentarnya; tautan
  sudah disesuaikan dengan posisi sekarang.
- `admin/index.html` masih memakai gaya inline dan belum menautkan `admin.css`/sidebar yang sama
  dengan halaman Profil Admin.

## 7. Cara menjalankan

1. Dari akar proyek jalankan server statis: `python -m http.server 8123`
2. Buka `http://127.0.0.1:8123/kontak/kontak.html` dan `http://127.0.0.1:8123/admin/profil.html`.
3. Pengujian ulang (opsional, lihat `dokumentasi/README.md`).
