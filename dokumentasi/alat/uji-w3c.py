"""Validasi berkas HTML dengan W3C Nu Html Checker.

Sumber pemeriksa:
  1. Layanan daring validator.w3.org/nu (bila tersedia), atau
  2. Berkas vnu.jar lokal (mesin pemeriksa yang sama dengan situs W3C Nu),
     dicari lewat variabel lingkungan VNU_JAR atau lokasi unduhan npm vnu-jar.
"""
import io
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

AKAR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BERKAS = [
    "index.html",
    "tentang.html",
    "kontak/kontak.html",
    "admin/index.html",
    "admin/profil.html",
    "laporan.html",
]
TUJUAN = os.path.join(AKAR, "dokumentasi", "hasil", "uji-w3c.json")
VNU_BAWAAN = os.path.join(
    os.path.expanduser("~"),
    "AppData", "Local", "hermes", "cache", "scratch", "vnu",
    "node_modules", "vnu-jar", "build", "dist", "vnu.jar",
)


def cari_vnu():
    kandidat = [os.environ.get("VNU_JAR", ""), VNU_BAWAAN]
    for jalur in kandidat:
        if jalur and os.path.isfile(jalur):
            return jalur
    return None


def rapikan(pesan):
    return {
        "tipe": pesan.get("type") or ("error" if pesan.get("subType") == "fatal" else "info"),
        "subtipe": pesan.get("subType"),
        "baris": pesan.get("lastLine"),
        "kolom": pesan.get("lastColumn"),
        "pesan": pesan.get("message"),
        "cuplikan": (pesan.get("extract") or "")[:160],
    }


def periksa_daring(jalur):
    isi = io.open(jalur, "rb").read()
    permintaan = urllib.request.Request(
        "https://validator.w3.org/nu/?out=json",
        data=isi,
        headers={
            "Content-Type": "text/html; charset=utf-8",
            "User-Agent": "tugas-web1-validator/1.0",
        },
        method="POST",
    )
    with urllib.request.urlopen(permintaan, timeout=90) as balasan:
        data = json.loads(balasan.read().decode("utf-8"))
    return data.get("messages", [])


def periksa_lokal(jalur, vnu):
    proses = subprocess.run(
        ["java", "-jar", vnu, "--format", "json", "--errors-only", jalur],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    keluaran = (proses.stdout or "").strip()
    galat_java = (proses.stderr or "")
    if "Exception" in galat_java or (proses.returncode not in (0, 1) and not keluaran):
        raise RuntimeError("vnu.jar gagal dijalankan: " + galat_java.strip().splitlines()[0][:200])
    if not keluaran:
        return []
    return json.loads(keluaran).get("messages", [])


def main():
    vnu = cari_vnu()
    hasil = {"sumber": None, "berkas": {}}

    if vnu:
        hasil["sumber"] = "vnu.jar lokal (Nu Html Checker, mesin yang sama dengan validator.w3.org)"
    for nama in BERKAS:
        jalur = os.path.join(AKAR, nama)
        try:
            pesan = periksa_daring(jalur)
            sumber = "validator.w3.org/nu (daring)"
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError) as e:
            if not vnu:
                hasil["berkas"][nama] = {"kesalahan_jaringan": str(e)}
                print(nama, "-> GAGAL:", e)
                continue
            sumber = "vnu.jar lokal (layanan daring sedang gangguan: %s)" % e
            try:
                pesan = periksa_lokal(jalur, vnu)
            except Exception as e2:  # noqa: BLE001
                hasil["berkas"][nama] = {"kesalahan_pemeriksa": str(e2)}
                print(nama, "-> GAGAL:", e2)
                continue
        hasil["sumber"] = hasil["sumber"] or sumber
        rapi = [rapikan(p) for p in pesan]
        galat = [p for p in rapi if p["tipe"] == "error"]
        peringatan = [p for p in rapi if p["tipe"] != "error"]
        hasil["berkas"][nama] = {"galat": galat, "peringatan": peringatan}
        print(nama, "-> galat:", len(galat), "peringatan:", len(peringatan))
        for g in galat:
            print("   [GALAT]", g["baris"], g["pesan"])
        for p in peringatan:
            print("   [INFO]", p["baris"], p["pesan"])

    os.makedirs(os.path.dirname(TUJUAN), exist_ok=True)
    with io.open(TUJUAN, "w", encoding="utf-8") as f:
        json.dump(hasil, f, ensure_ascii=False, indent=2)
    print("Tersimpan:", TUJUAN)
    return 0


if __name__ == "__main__":
    sys.exit(main())
