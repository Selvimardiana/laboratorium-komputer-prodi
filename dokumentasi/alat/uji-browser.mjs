/*
 * Uji otomatis halaman Kontak dan Profil Admin memakai Chrome DevTools Protocol.
 * Jalankan dari akar proyek saat server statis hidup di http://127.0.0.1:8123:
 *   node dokumentasi/alat/uji-browser.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { setTimeout as jeda } from "node:timers/promises";
import path from "node:path";
import os from "node:os";

const DASAR = process.env.URL_DASAR || "http://127.0.0.1:8123";
const CHROME = process.env.CHROME_DIR || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT_DEBUG = 9333;
const AKAR = path.resolve(process.cwd());
const DIR_GAMBAR = path.join(AKAR, "dokumentasi", "screenshot");
const DIR_HASIL = path.join(AKAR, "dokumentasi", "hasil");
mkdirSync(DIR_GAMBAR, { recursive: true });
mkdirSync(DIR_HASIL, { recursive: true });

const profilDir = path.join(os.tmpdir(), "chrome-uji-" + Date.now()).replace(/\\/g, "/");
const chrome = spawn(CHROME, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
  "--disable-extensions", "--hide-scrollbars", "--lang=id-ID",
  `--remote-debugging-port=${PORT_DEBUG}`, `--user-data-dir=${profilDir}`, "about:blank"
], { stdio: "ignore" });

async function httpJson(url, metode = "GET") {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url, { method: metode });
      if (r.ok) return await r.json();
    } catch (e) { /* chrome belum siap */ }
    await jeda(250);
  }
  throw new Error("Chrome tidak merespons: " + url);
}

class Sesi {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.tunggu = new Map();
    this.pendengar = new Map();
    this.console = [];
    this.galatHalaman = [];
    this.jaringanGagal = [];
  }
  async sambung() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((ok, gagal) => { this.ws.onopen = ok; this.ws.onerror = gagal; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.tunggu.has(m.id)) {
        const { ok, gagal } = this.tunggu.get(m.id);
        this.tunggu.delete(m.id);
        if (m.error) gagal(new Error(m.error.message)); else ok(m.result);
        return;
      }
      if (m.method === "Runtime.consoleAPICalled") {
        this.console.push({ jenis: m.params.type, teks: m.params.args.map((a) => a.value ?? a.description ?? "").join(" ") });
      }
      if (m.method === "Runtime.exceptionThrown") {
        const d = m.params.exceptionDetails;
        this.galatHalaman.push(d.exception?.description || d.text);
      }
      if (m.method === "Log.entryAdded") {
        const e = m.params.entry;
        if (e.level === "error" || e.level === "warning") this.console.push({ jenis: "log-" + e.level, teks: e.text + (e.url ? " (" + e.url + ")" : "") });
      }
      if (m.method === "Network.responseReceived") {
        const r = m.params.response;
        if (r.status >= 400) this.jaringanGagal.push({ status: r.status, url: r.url });
      }
      if (m.method === "Network.loadingFailed" && !m.params.canceled) {
        this.jaringanGagal.push({ status: "gagal", url: m.params.errorText });
      }
      const daftar = this.pendengar.get(m.method);
      if (daftar) daftar.forEach((fn) => fn(m.params));
    };
    const kirim = (method, params = {}) => new Promise((ok, gagal) => {
      const id = ++this.id;
      this.tunggu.set(id, { ok, gagal });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
    this.kirim = kirim;
    await kirim("Page.enable");
    await kirim("Runtime.enable");
    await kirim("Log.enable");
    await kirim("Network.enable");
  }
  tungguPeristiwa(method, batasMs = 15000) {
    return new Promise((ok) => {
      const daftar = this.pendengar.get(method) || [];
      const fn = (p) => { clearTimeout(t); this.pendengar.set(method, (this.pendengar.get(method) || []).filter((f) => f !== fn)); ok(p); };
      const t = setTimeout(() => { this.pendengar.set(method, (this.pendengar.get(method) || []).filter((f) => f !== fn)); ok(null); }, batasMs);
      daftar.push(fn);
      this.pendengar.set(method, daftar);
    });
  }
  async buka(url) {
    this.console = []; this.galatHalaman = []; this.jaringanGagal = [];
    const selesai = this.tungguPeristiwa("Page.loadEventFired");
    await this.kirim("Page.navigate", { url });
    await selesai;
    await jeda(600);
  }
  async muatUlang() {
    const selesai = this.tungguPeristiwa("Page.loadEventFired");
    await this.kirim("Page.reload", { ignoreCache: true });
    await selesai;
    await jeda(600);
  }
  async nilai(ekspresi) {
    const r = await this.kirim("Runtime.evaluate", { expression: ekspresi, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error("Evaluasi gagal: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    return r.result.value;
  }
  async tangkapanLayar(namaBerkas, penuh = true) {
    const opsi = { format: "png" };
    if (penuh) {
      const m = await this.kirim("Page.getLayoutMetrics");
      const w = Math.ceil(m.cssContentSize.width), h = Math.ceil(m.cssContentSize.height);
      opsi.captureBeyondViewport = true;
      opsi.clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
    }
    const { data } = await this.kirim("Page.captureScreenshot", opsi);
    writeFileSync(path.join(DIR_GAMBAR, namaBerkas), Buffer.from(data, "base64"));
    return namaBerkas;
  }
}

const SKENARIO_KONTAK = {
  isiSemua: `(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };
    const besok = new Date(); besok.setDate(besok.getDate() + 1);
    while (besok.getDay() === 0) besok.setDate(besok.getDate() + 1);
    const iso = besok.getFullYear() + "-" + String(besok.getMonth()+1).padStart(2,"0") + "-" + String(besok.getDate()).padStart(2,"0");
    set("nama", "Andi Saputra");
    set("email", "andi.saputra@kampus.ac.id");
    set("nomor-hp", "+62 812-3456-7890");
    set("tanggal", iso);
    set("alat", "Laptop");
    set("keterangan", "Praktikum basis data, 2 unit laptop");
    return iso;
  })()`,
  bacaGalat: `(() => {
    const g = {};
    document.querySelectorAll("#formulir-peminjaman .pesan-galat").forEach((p) => { if (p.textContent.trim()) g[p.id] = p.textContent.trim(); });
    const s = document.getElementById("notifikasi-sukses");
    return {
      galat: g,
      fokus: document.activeElement ? document.activeElement.id : "",
      tidakSah: document.querySelectorAll("#formulir-peminjaman .kelompok-isian.tidak-sah").length,
      ariaInvalid: Array.from(document.querySelectorAll("#formulir-peminjaman [aria-invalid=true]")).map((e) => e.id),
      suksesTampil: !s.hidden,
      ringkasan: document.getElementById("ringkasan-permohonan").textContent,
      nilai: { nama: document.getElementById("nama").value, tanggal: document.getElementById("tanggal").value, alat: document.getElementById("alat").value }
    };
  })()`,
  kirim: `document.querySelector("#formulir-peminjaman button[type=submit]").click()`,
  tanggalMinggu: `(() => {
    const d = new Date(); let tambah = (7 - d.getDay()) % 7; if (tambah === 0) tambah = 7;
    d.setDate(d.getDate() + tambah);
    const iso = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
    const el = document.getElementById("tanggal"); el.value = iso; el.dispatchEvent(new Event("change", {bubbles:true}));
    return iso;
  })()`,
  tanggalKemarin: `(() => {
    const d = new Date(); d.setDate(d.getDate() - 1);
    const iso = d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
    const el = document.getElementById("tanggal"); el.value = iso; el.dispatchEvent(new Event("change", {bubbles:true}));
    return iso;
  })()`,
  isiSalah: `(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };
    set("nama", "A");
    set("email", "andi@kampus");
    set("nomor-hp", "12345");
    set("alat", "");
    return true;
  })()`,
  bersihkan: `document.querySelector("#formulir-peminjaman button[type=reset]").click()`,
  info: `(() => ({ minTanggal: document.getElementById("tanggal").min, statusBuka: document.getElementById("status-buka").textContent, kelasStatus: document.getElementById("status-buka").className }))()`
};

const SKENARIO_PROFIL = {
  baca: `(() => {
    const g = {};
    document.querySelectorAll("#form-profil .pesan-galat-kecil").forEach((p) => { if (p.textContent.trim()) g[p.id] = p.textContent.trim(); });
    const a = document.getElementById("pesan-berhasil");
    return {
      galat: g,
      tidakSah: document.querySelectorAll("#form-profil .is-invalid").length,
      suksesTampil: !a.classList.contains("d-none"),
      teksBerhasil: document.getElementById("teks-berhasil").textContent,
      kartu: {
        nama: document.getElementById("nama-tampil").textContent,
        email: document.getElementById("email-tampil").textContent,
        telepon: document.getElementById("telepon-tampil").textContent,
        zona: document.getElementById("zona-tampil").textContent,
        foto: document.getElementById("foto-tampil").getAttribute("src").slice(0, 40)
      },
      tersimpan: window.localStorage.getItem("profil-admin-lab")
    };
  })()`,
  kosongkan: `(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };
    set("nama", ""); set("email", "");
    return true;
  })()`,
  isiSalah: `(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };
    set("nama", "R"); set("email", "rina@kampus"); set("telepon", "12345");
    return true;
  })()`,
  isiBenar: `(() => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event("input", {bubbles:true})); el.dispatchEvent(new Event("change", {bubbles:true})); };
    set("nama", "Rina Kartika, M.Kom.");
    set("email", "rina.kartika@kampus.ac.id");
    set("telepon", "0813-1111-2222");
    document.getElementById("notif-email").checked = false;
    document.getElementById("baris-tabel").value = "50";
    document.getElementById("zona-waktu").value = "WITA";
    return true;
  })()`,
  kirim: `document.querySelector("#form-profil button[type=submit]").click()`,
  ubahTanpaSimpan: `(() => {
    const el = document.getElementById("nama"); el.value = "Nama Sementara"; el.dispatchEvent(new Event("input", {bubbles:true}));
    return el.value;
  })()`,
  batal: `document.getElementById("tombol-batal").click()`
};

const laporan = { waktu: new Date().toISOString(), skenario: {}, konsol: {}, ringkasan: {} };

try {
  const target = await httpJson(`http://127.0.0.1:${PORT_DEBUG}/json/list`);
  const halaman = target.find((t) => t.type === "page");
  const sesi = new Sesi(halaman.webSocketDebuggerUrl);
  sesi.wsUrl = halaman.webSocketDebuggerUrl;
  await sesi.sambung();

  await sesi.kirim("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

  /* ---------- Halaman Kontak ---------- */
  await sesi.buka(`${DASAR}/kontak/kontak.html`);
  const k = laporan.skenario.kontak = {};
  k.infoAwal = await sesi.nilai(SKENARIO_KONTAK.info);
  k.tangkapanDesktop = await sesi.tangkapanLayar("01-kontak-desktop.png");

  await sesi.nilai(SKENARIO_KONTAK.kirim);
  k.galatKosong = await sesi.nilai(SKENARIO_KONTAK.bacaGalat);
  k.tangkapanGalatKosong = await sesi.tangkapanLayar("02-kontak-galat-kosong.png");

  await sesi.nilai(SKENARIO_KONTAK.isiSalah);
  await sesi.nilai(SKENARIO_KONTAK.tanggalKemarin);
  await sesi.nilai(SKENARIO_KONTAK.kirim);
  k.galatFormat = await sesi.nilai(SKENARIO_KONTAK.bacaGalat);
  k.tangkapanGalatFormat = await sesi.tangkapanLayar("03-kontak-galat-format.png");

  await sesi.nilai(SKENARIO_KONTAK.kirim); /* kirim ulang untuk memastikan fokus tetap di isian salah */
  k.galatHariMinggu = await sesi.nilai(`(() => { const iso = ${SKENARIO_KONTAK.tanggalMinggu}; return { iso }; })()`);
  await sesi.nilai(SKENARIO_KONTAK.isiSalah);
  await sesi.nilai(SKENARIO_KONTAK.kirim);
  k.galatMinggu = await sesi.nilai(SKENARIO_KONTAK.bacaGalat);

  await sesi.nilai(SKENARIO_KONTAK.bersihkan);
  await jeda(150);
  k.setelahBersihkan = await sesi.nilai(SKENARIO_KONTAK.bacaGalat);

  k.tanggalDipakai = await sesi.nilai(SKENARIO_KONTAK.isiSemua);
  await sesi.nilai(SKENARIO_KONTAK.kirim);
  k.sukses = await sesi.nilai(SKENARIO_KONTAK.bacaGalat);
  k.tangkapanSukses = await sesi.tangkapanLayar("04-kontak-sukses.png");

  k.konsol = { console: sesi.console.slice(), galatHalaman: sesi.galatHalaman.slice(), jaringanGagal: sesi.jaringanGagal.slice() };

  await sesi.kirim("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await sesi.muatUlang();
  k.tangkapanSeluler = await sesi.tangkapanLayar("05-kontak-seluler.png");
  k.galatSeluler = await sesi.nilai(`(() => { const t = document.getElementById("menu-toggle"); t.click(); const terbuka = document.getElementById("nav-menu").classList.contains("terbuka"); const exp = t.getAttribute("aria-expanded"); t.click(); return { terbuka, ariaExpanded: exp, tertutupLagi: !document.getElementById("nav-menu").classList.contains("terbuka") }; })()`);
  laporan.konsol.kontak = k.konsol;
  await sesi.kirim("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

  /* ---------- Halaman Profil Admin ---------- */
  await sesi.buka(`${DASAR}/admin/profil.html`);
  const p = laporan.skenario.profil = {};
  k.bersihkanLocalStorage = `dihapus sebelum uji`;
  await sesi.nilai(`window.localStorage.removeItem("profil-admin-lab"); true`);
  await sesi.muatUlang();
  p.tangkapanAwal = await sesi.tangkapanLayar("06-profil-admin.png");
  p.dataAwal = await sesi.nilai(SKENARIO_PROFIL.baca);

  await sesi.nilai(SKENARIO_PROFIL.kosongkan);
  await sesi.nilai(SKENARIO_PROFIL.kirim);
  p.galatKosong = await sesi.nilai(SKENARIO_PROFIL.baca);
  p.tangkapanGalat = await sesi.tangkapanLayar("07-profil-galat.png");

  await sesi.nilai(SKENARIO_PROFIL.isiSalah);
  await sesi.nilai(SKENARIO_PROFIL.kirim);
  p.galatFormat = await sesi.nilai(SKENARIO_PROFIL.baca);

  await sesi.nilai(SKENARIO_PROFIL.isiBenar);
  await sesi.nilai(SKENARIO_PROFIL.kirim);
  p.suksesSimpan = await sesi.nilai(SKENARIO_PROFIL.baca);
  p.tangkapanTersimpan = await sesi.tangkapanLayar("08-profil-tersimpan.png");

  await sesi.muatUlang();
  p.setelahMuatUlang = await sesi.nilai(SKENARIO_PROFIL.baca);

  await sesi.nilai(SKENARIO_PROFIL.ubahTanpaSimpan);
  await sesi.nilai(SKENARIO_PROFIL.batal);
  p.setelahBatal = await sesi.nilai(SKENARIO_PROFIL.baca);

  p.galatFotoFormat = await sesi.nilai(`(() => {
    const dt = new DataTransfer();
    dt.items.add(new File(["halo"], "profil.txt", { type: "text/plain" }));
    const inp = document.getElementById("foto");
    inp.files = dt.files;
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { pesan: document.getElementById("galat-foto").textContent, berkasTersisa: inp.files.length };
  })()`);

  p.galatFotoBesar = await sesi.nilai(`(() => {
    const dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(Math.round(2.2 * 1024 * 1024))], "besar.png", { type: "image/png" }));
    const inp = document.getElementById("foto");
    inp.files = dt.files;
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { pesan: document.getElementById("galat-foto").textContent, berkasTersisa: inp.files.length };
  })()`);

  p.pratinjauFoto = await sesi.nilai(`new Promise((selesai) => {
    const b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const biner = atob(b64);
    const arr = new Uint8Array(biner.length);
    for (let i = 0; i < biner.length; i++) arr[i] = biner.charCodeAt(i);
    const dt = new DataTransfer();
    dt.items.add(new File([arr], "foto.png", { type: "image/png" }));
    const inp = document.getElementById("foto");
    inp.files = dt.files;
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    setTimeout(() => selesai({
      awalanSrc: document.getElementById("foto-tampil").src.slice(0, 22),
      pesan: document.getElementById("galat-foto").textContent
    }), 400);
  })`);
  p.tangkapanPratinjauFoto = null; /* pratinjau 1x1 px tidak dijadikan lampiran */

  await sesi.nilai(SKENARIO_PROFIL.batal);
  p.setelahBatalFoto = await sesi.nilai(SKENARIO_PROFIL.baca);

  await sesi.nilai(`window.localStorage.removeItem("profil-admin-lab"); true`);
  p.konsol = { console: sesi.console.slice(), galatHalaman: sesi.galatHalaman.slice(), jaringanGagal: sesi.jaringanGagal.slice() };
  laporan.konsol.profil = p.konsol;

  /* ---------- Muat halaman lain untuk cek konsol ---------- */
  laporan.konsol.halamanLain = {};
  for (const alamat of ["index.html", "tentang.html", "laporan.html", "admin/index.html"]) {
    await sesi.buka(`${DASAR}/${alamat}`);
    laporan.konsol.halamanLain[alamat] = {
      console: sesi.console.slice(),
      galatHalaman: sesi.galatHalaman.slice(),
      jaringanGagal: sesi.jaringanGagal.slice()
    };
  }

  laporan.ringkasan = {
    kontakKonsolBersih: k.konsol.galatHalaman.length === 0 && k.konsol.jaringanGagal.length === 0 && k.konsol.console.filter((c) => c.jenis === "error").length === 0,
    profilKonsolBersih: p.konsol.galatHalaman.length === 0 && p.konsol.jaringanGagal.filter((j) => !String(j.url).includes("peminjaman")).length === 0 && p.konsol.console.filter((c) => c.jenis === "error").length === 0
  };

  writeFileSync(path.join(DIR_HASIL, "uji-browser.json"), JSON.stringify(laporan, null, 2));
  console.log(JSON.stringify(laporan.ringkasan));
  console.log("Kontak sukses:", p && JSON.stringify(k.sukses && { suksesTampil: k.sukses.suksesTampil, ringkasan: k.sukses.ringkasan }));
  console.log("Profil simpan:", JSON.stringify(p.suksesSimpan && { suksesTampil: p.suksesSimpan.suksesTampil, kartu: p.suksesSimpan.kartu }));
  console.log("Konsol kontak:", JSON.stringify(k.konsol));
  console.log("Konsol profil:", JSON.stringify(p.konsol));
  console.log("Konsol halaman lain:", JSON.stringify(laporan.konsol.halamanLain));
  sesi.ws.close();
} catch (err) {
  console.error("UJI GAGAL:", err);
  process.exitCode = 1;
} finally {
  chrome.kill();
  await jeda(500);
  try { rmSync(profilDir, { recursive: true, force: true }); } catch (e) { /* abaikan */ }
}
