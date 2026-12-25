/* Validasi dan interaksi halaman Profil Admin (admin/profil.html). */
(function () {
  "use strict";

  var form = document.getElementById("form-profil");
  if (!form) return;

  var KUNCI_SIMPAN = "profil-admin-lab";
  var UKURAN_MAKS = 2 * 1024 * 1024;
  var FORMAT_DIIZINKAN = ["image/jpeg", "image/png", "image/webp"];

  var PROFIL_AWAL = {
    nama: "Rina Kartika, S.Kom.",
    email: "rina.kartika@kampus.ac.id",
    telepon: "0812-3456-7890",
    foto: "foto-admin.svg",
    notifEmail: true,
    tampilKontak: true,
    barisTabel: "25",
    zonaWaktu: "WIB"
  };

  var NAMA_ZONA = {
    WIB: "WIB (UTC+7)",
    WITA: "WITA (UTC+8)",
    WIT: "WIT (UTC+9)"
  };

  var isianNama = document.getElementById("nama");
  var isianEmail = document.getElementById("email");
  var isianTelepon = document.getElementById("telepon");
  var isianFoto = document.getElementById("foto");
  var centangNotif = document.getElementById("notif-email");
  var centangKontak = document.getElementById("tampil-kontak");
  var pilihanBaris = document.getElementById("baris-tabel");
  var pilihanZona = document.getElementById("zona-waktu");

  var fotoTampil = document.getElementById("foto-tampil");
  var namaTampil = document.getElementById("nama-tampil");
  var emailTampil = document.getElementById("email-tampil");
  var teleponTampil = document.getElementById("telepon-tampil");
  var zonaTampil = document.getElementById("zona-tampil");

  var pesanBerhasil = document.getElementById("pesan-berhasil");
  var teksBerhasil = document.getElementById("teks-berhasil");
  var tombolBatal = document.getElementById("tombol-batal");

  var sudahDicoba = false;
  var fotoSementara = null; /* data URL foto baru yang belum disimpan */

  var aturan = {
    nama: function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "Nama wajib diisi.";
      if (teks.length < 3) return "Nama minimal 3 karakter.";
      if (!/^[A-Za-z.,'\-\s]+$/.test(teks)) return "Nama hanya boleh berisi huruf, spasi, titik, koma, atau tanda hubung.";
      return "";
    },
    email: function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "Email wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(teks)) return "Format email tidak valid. Contoh: nama@kampus.ac.id.";
      return "";
    },
    telepon: function (nilai) {
      var teks = nilai.trim();
      if (!teks) return "";
      var angka = teks.replace(/[\s.\-]/g, "");
      var normal = angka.indexOf("+62") === 0 ? "0" + angka.slice(3) : angka;
      if (!/^08[1-9][0-9]{6,10}$/.test(normal)) return "Nomor HP harus diawali 08 (atau +62) dan berisi 10–13 angka.";
      return "";
    }
  };

  var isianTeks = [isianNama, isianEmail, isianTelepon];

  function tampilkanGalat(el, pesan) {
    var wadah = document.getElementById("galat-" + el.id);
    if (wadah) wadah.textContent = pesan;
    el.classList.toggle("is-invalid", Boolean(pesan));
    el.setAttribute("aria-invalid", pesan ? "true" : "false");
  }

  function periksa(el) {
    var pesan = aturan[el.id](el.value);
    tampilkanGalat(el, pesan);
    return pesan === "";
  }

  function tampilkanGalatFoto(pesan) {
    var wadah = document.getElementById("galat-foto");
    if (wadah) wadah.textContent = pesan;
    isianFoto.classList.toggle("is-invalid", Boolean(pesan));
    isianFoto.setAttribute("aria-invalid", pesan ? "true" : "false");
  }

  function periksaFoto() {
    var berkas = isianFoto.files[0];
    if (!berkas) {
      tampilkanGalatFoto("");
      return true;
    }

    if (FORMAT_DIIZINKAN.indexOf(berkas.type) === -1) {
      tampilkanGalatFoto("Format foto harus JPG, PNG, atau WebP.");
      isianFoto.value = "";
      return false;
    }
    if (berkas.size > UKURAN_MAKS) {
      tampilkanGalatFoto("Ukuran foto maksimal 2 MB (berkas ini " + (berkas.size / (1024 * 1024)).toFixed(1) + " MB).");
      isianFoto.value = "";
      return false;
    }
    tampilkanGalatFoto("");
    return true;
  }

  function bacaFoto(berkas) {
    return new Promise(function (selesai) {
      var pembaca = new FileReader();
      pembaca.onload = function () { selesai(String(pembaca.result)); };
      pembaca.onerror = function () { selesai(null); };
      pembaca.readAsDataURL(berkas);
    });
  }

  isianFoto.addEventListener("change", function () {
    tampilkanGalatFoto("");
    if (!periksaFoto()) return;
    var berkas = isianFoto.files[0];
    if (!berkas) return;
    bacaFoto(berkas).then(function (hasil) {
      if (!hasil) return;
      fotoSementara = hasil;
      fotoTampil.src = hasil;
    });
  });

  isianTeks.forEach(function (el) {
    el.addEventListener("blur", function () {
      if (sudahDicoba || el.value !== "") periksa(el);
    });
    el.addEventListener("input", function () {
      if (sudahDicoba) periksa(el);
    });
  });

  function muatProfil() {
    var awal = {};
    Object.keys(PROFIL_AWAL).forEach(function (k) { awal[k] = PROFIL_AWAL[k]; });
    try {
      var mentah = window.localStorage.getItem(KUNCI_SIMPAN);
      if (!mentah) return awal;
      var tersimpan = JSON.parse(mentah);
      Object.keys(awal).forEach(function (k) {
        if (typeof tersimpan[k] !== "undefined" && tersimpan[k] !== null) awal[k] = tersimpan[k];
      });
    } catch (e) {
      /* localStorage tidak tersedia atau isinya rusak: pakai data awal */
    }
    return awal;
  }

  function simpanProfil(profil) {
    try {
      window.localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(profil));
      return true;
    } catch (e) {
      return false;
    }
  }

  function isiForm(profil) {
    isianNama.value = profil.nama;
    isianEmail.value = profil.email;
    isianTelepon.value = profil.telepon;
    centangNotif.checked = Boolean(profil.notifEmail);
    centangKontak.checked = Boolean(profil.tampilKontak);
    pilihanBaris.value = profil.barisTabel;
    pilihanZona.value = profil.zonaWaktu;
  }

  function tampilkanKartu(profil) {
    namaTampil.textContent = profil.nama;
    emailTampil.textContent = profil.email;
    emailTampil.href = "mailto:" + profil.email;
    teleponTampil.textContent = profil.telepon ? profil.telepon : "-";
    zonaTampil.textContent = NAMA_ZONA[profil.zonaWaktu] || profil.zonaWaktu;
    fotoTampil.src = profil.foto;
    fotoTampil.alt = "Foto profil admin " + profil.nama;
  }

  var profilTersimpan = muatProfil();
  isiForm(profilTersimpan);
  tampilkanKartu(profilTersimpan);

  function bersihkanSemuaGalat() {
    isianTeks.forEach(function (el) { tampilkanGalat(el, ""); });
    tampilkanGalatFoto("");
  }

  function sembunyikanBerhasil() {
    pesanBerhasil.classList.add("d-none");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sudahDicoba = true;

    var pertamaSalah = null;
    isianTeks.forEach(function (el) {
      if (!periksa(el) && !pertamaSalah) pertamaSalah = el;
    });

    if (!periksaFoto() && !pertamaSalah) pertamaSalah = isianFoto;

    if (pertamaSalah) {
      sembunyikanBerhasil();
      pertamaSalah.focus();
      return;
    }

    var baru = {
      nama: isianNama.value.trim(),
      email: isianEmail.value.trim(),
      telepon: isianTelepon.value.trim(),
      foto: fotoSementara || profilTersimpan.foto,
      notifEmail: centangNotif.checked,
      tampilKontak: centangKontak.checked,
      barisTabel: pilihanBaris.value,
      zonaWaktu: pilihanZona.value
    };

    var tersimpan = simpanProfil(baru);
    profilTersimpan = baru;
    fotoSementara = null;
    isianFoto.value = "";

    tampilkanKartu(baru);
    sudahDicoba = false;
    bersihkanSemuaGalat();
    isiForm(baru);

    teksBerhasil.textContent = tersimpan
      ? "Profil dan pengaturan berhasil disimpan serta diterapkan pada kartu Data Admin Lab."
      : "Profil diterapkan untuk sesi ini, tetapi gagal disimpan permanen di browser (penyimpanan penuh).";
    pesanBerhasil.classList.remove("d-none");
    pesanBerhasil.focus();
    pesanBerhasil.scrollIntoView({ block: "nearest" });
  });

  tombolBatal.addEventListener("click", function () {
    fotoSementara = null;
    sudahDicoba = false;
    isianFoto.value = "";
    isiForm(profilTersimpan);
    tampilkanKartu(profilTersimpan);
    bersihkanSemuaGalat();
    sembunyikanBerhasil();
  });
})();
