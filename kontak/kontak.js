/* Validasi formulir permohonan peminjaman dan status jam buka (halaman Kontak). */
(function () {
  "use strict";

  var form = document.getElementById("formulir-peminjaman");
  if (!form) return;

  var notifikasi = document.getElementById("notifikasi-sukses");
  var ringkasan = document.getElementById("ringkasan-permohonan");
  var inputTanggal = document.getElementById("tanggal");
  var keterangan = document.getElementById("keterangan");
  var hitungKeterangan = document.getElementById("hitung-keterangan");
  var sudahDicoba = false;
  var abaikanReset = false;

  function hariIni() {
    var kini = new Date();
    return new Date(kini.getFullYear(), kini.getMonth(), kini.getDate());
  }

  function keTeksTanggal(iso) {
    var bagian = iso.split("-");
    return new Date(Number(bagian[0]), Number(bagian[1]) - 1, Number(bagian[2]));
  }

  function formatTanggal(tanggal) {
    return tanggal.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  /* Setiap aturan mengembalikan pesan galat, atau string kosong bila sah. */
  var aturan = {
    nama: function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "Nama wajib diisi.";
      if (teks.length < 3) return "Nama minimal 3 karakter.";
      if (!/^[A-Za-z.'\-\s]+$/.test(teks)) return "Nama hanya boleh berisi huruf, spasi, titik, atau tanda hubung.";
      return "";
    },
    email: function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "Email wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(teks)) return "Format email tidak valid. Contoh: andi@kampus.ac.id.";
      return "";
    },
    "nomor-hp": function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "Nomor HP wajib diisi.";
      var angka = teks.replace(/[\s.\-]/g, "");
      var normal = angka.indexOf("+62") === 0 ? "0" + angka.slice(3) : angka;
      if (!/^08[1-9][0-9]{6,10}$/.test(normal)) return "Nomor HP harus diawali 08 (atau +62) dan berisi 10–13 angka.";
      return "";
    },
    tanggal: function (nilai) {
      if (!nilai) return "Tanggal wajib diisi.";
      var tanggal = keTeksTanggal(nilai);
      if (Number.isNaN(tanggal.getTime())) return "Format tanggal tidak dikenali.";
      if (tanggal < hariIni()) return "Tanggal tidak boleh sebelum hari ini (" + formatTanggal(hariIni()) + ").";
      if (tanggal.getDay() === 0) return "Laboratorium tutup pada hari Minggu. Pilih tanggal lain.";
      return "";
    },
    alat: function (nilai) {
      if (!nilai) return "Pilih alat atau ruang yang akan dipinjam.";
      return "";
    },
    keterangan: function (nilai) {
      if (nilai.length > 200) return "Keterangan maksimal 200 karakter.";
      return "";
    }
  };

  var isian = Array.prototype.slice.call(form.elements).filter(function (el) {
    return el.name && typeof aturan[el.name] === "function";
  });

  function pesanDari(el) {
    return document.getElementById("galat-" + el.name);
  }

  function tampilkanGalat(el, pesan) {
    var wadah = el.closest(".kelompok-isian");
    var pesanEl = pesanDari(el);
    if (pesanEl) pesanEl.textContent = pesan;
    if (wadah) wadah.classList.toggle("tidak-sah", Boolean(pesan));
    el.setAttribute("aria-invalid", pesan ? "true" : "false");
  }

  function periksa(el) {
    var pesan = aturan[el.name](el.value);
    tampilkanGalat(el, pesan);
    return pesan === "";
  }

  function bersihkanGalat() {
    isian.forEach(function (el) {
      tampilkanGalat(el, "");
    });
  }

  function perbaruiMinTanggal() {
    if (!inputTanggal) return;
    var h = hariIni();
    inputTanggal.min = h.getFullYear() + "-" +
      String(h.getMonth() + 1).padStart(2, "0") + "-" +
      String(h.getDate()).padStart(2, "0");
  }

  function perbaruiHitungan() {
    if (!keterangan || !hitungKeterangan) return;
    hitungKeterangan.textContent = keterangan.value.length + "/200";
  }

  isian.forEach(function (el) {
    el.addEventListener("blur", function () {
      if (sudahDicoba || el.value !== "") periksa(el);
    });
    el.addEventListener("input", function () {
      if (sudahDicoba) periksa(el);
    });
    el.addEventListener("change", function () {
      if (sudahDicoba) periksa(el);
    });
  });

  if (keterangan) keterangan.addEventListener("input", perbaruiHitungan);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sudahDicoba = true;

    var pertamaSalah = null;
    isian.forEach(function (el) {
      if (!periksa(el) && !pertamaSalah) pertamaSalah = el;
    });

    if (pertamaSalah) {
      if (notifikasi) notifikasi.hidden = true;
      pertamaSalah.focus();
      return;
    }

    var data = new FormData(form);
    var tanggal = keTeksTanggal(String(data.get("tanggal")));
    ringkasan.textContent = "Terima kasih, " + String(data.get("nama")).trim() +
      ". Permohonan peminjaman " + data.get("alat") + " untuk " + formatTanggal(tanggal) +
      " sudah kami catat. Konfirmasi dikirim ke " + String(data.get("email")).trim() + ".";

    notifikasi.hidden = false;
    notifikasi.focus();
    notifikasi.scrollIntoView({ block: "nearest" });

    abaikanReset = true;
    form.reset();
    sudahDicoba = false;
    bersihkanGalat();
    perbaruiMinTanggal();
    perbaruiHitungan();
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      if (abaikanReset) {
        abaikanReset = false;
        return;
      }
      sudahDicoba = false;
      bersihkanGalat();
      if (notifikasi) notifikasi.hidden = true;
      perbaruiHitungan();
    }, 0);
  });

  /* Status buka berdasarkan jam WIB (UTC+7), dihitung dari waktu perangkat. */
  function perbaruiStatusBuka() {
    var wadah = document.getElementById("status-buka");
    if (!wadah) return;

    var sekarang = new Date();
    var wib = new Date(sekarang.getTime() + (sekarang.getTimezoneOffset() + 420) * 60000);
    var hari = wib.getDay();
    var menit = wib.getHours() * 60 + wib.getMinutes();
    var buka = false;

    if (hari >= 1 && hari <= 5) buka = menit >= 8 * 60 && menit < 16 * 60;
    else if (hari === 6) buka = menit >= 8 * 60 && menit < 12 * 60;

    wadah.textContent = buka ? "● Buka sekarang (WIB)" : "● Sedang tutup (WITA)";
    wadah.classList.toggle("buka", buka);
    wadah.classList.toggle("tutup", !buka);
  }

  perbaruiMinTanggal();
  perbaruiHitungan();
  perbaruiStatusBuka();
  window.setInterval(perbaruiStatusBuka, 60000);
})();
