# Dokumentasi — Bagian Kontak dan Profil Admin

Isi folder:

- `laporan.md` — laporan bagian: daftar berkas, fitur, aturan validasi, aksesibilitas, hasil tes, temuan.
- `logbook-mingguan.md` — logbook pengerjaan tiap minggu (target, kegiatan, hasil, status).
- `hasil-tes.md` — ringkasan pengujian W3C Nu, Lighthouse, Console, dan uji formulir otomatis.
- `screenshot/` — 8 screenshot halaman Kontak & Profil Admin (keadaan awal, galat, sukses, seluler).
- `hasil/` — keluaran mentah pengujian: `uji-browser.json`, `uji-w3c.json`,
  `lighthouse-kontak.json/html`, `lighthouse-profil.json/html`.
- `alat/uji-browser.mjs` — pengujian Chrome headless lewat DevTools Protocol (validasi, state, console, screenshot).
- `alat/uji-w3c.py` — validasi HTML dengan W3C Nu (daring, atau `vnu.jar` lokal bila layanan gangguan).

## Menjalankan ulang

1. Dari akar proyek: `python -m http.server 8123` (biarkan berjalan).
2. `node dokumentasi/alat/uji-browser.mjs` — menulis ulang `hasil/uji-browser.json` dan semua screenshot.
   Memakai Chrome di `C:/Program Files/Google/Chrome/Application/chrome.exe` (ubah variabel `CHROME_DIR` bila beda).
3. `python dokumentasi/alat/uji-w3c.py` — menulis ulang `hasil/uji-w3c.json`.
   Untuk pemeriksa lokal, siapkan `vnu.jar` (mis. `npm install vnu-jar@20.6.30`, versi yang cocok dengan Java 8)
   lalu set `VNU_JAR=<path ke vnu.jar>`.
4. Lighthouse (opsional):
   `npx lighthouse http://127.0.0.1:8123/kontak/kontak.html --output=html --output-path=dokumentasi/hasil/lighthouse-kontak.html --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new"`

Catatan: skrip uji ini membuat dan menghapus sendiri kunci `localStorage` `profil-admin-lab`
selama pengujian, jadi data profil contoh di browser tidak berubah permanen.
