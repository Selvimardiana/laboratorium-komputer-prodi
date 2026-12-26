const cari = document.getElementById("cari");
const filterStatus = document.getElementById("filterStatus");
const isiTabel = document.getElementById("isiTabel");
const jumlah = document.getElementById("jumlah");
const formTambah = document.getElementById("formTambah");
const modalHapus = document.getElementById("modalHapus");
const warnaStatus = {
  Dipinjam: "text-bg-warning",
  Dikembalikan: "text-bg-success",
  Terlambat: "text-bg-danger",
};
let barisDipilih;

// Sembunyikan baris yang tidak cocok dengan pencarian dan status
function saring() {
  const kata = cari.value.toLowerCase();
  let total = 0;

  for (const baris of isiTabel.rows) {
    const teks = (
      baris.cells[0].textContent +
      " " +
      baris.cells[1].textContent
    ).toLowerCase();
    const status = baris.cells[3].textContent.trim();
    const cocok =
      teks.includes(kata) &&
      (filterStatus.value === "" || status === filterStatus.value);

    baris.hidden = !cocok;
    if (cocok) total++;
  }

  jumlah.textContent = total + " data ditemukan";
}

// Tampilkan notifikasi di pojok kanan bawah
function tampilToast(pesan) {
  const toast = document.getElementById("toastSukses");
  toast.querySelector(".toast-body").textContent = pesan;
  bootstrap.Toast.getOrCreateInstance(toast).show();
}

// Pasang tombol Hapus di ujung baris
function pasangTombolHapus(baris) {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "btn btn-sm btn-outline-danger";
  tombol.textContent = "Hapus";
  tombol.dataset.bsToggle = "modal";
  tombol.dataset.bsTarget = "#modalHapus";
  baris.insertCell().appendChild(tombol);
}

// Tambah baris baru ke tabel saat tombol Simpan ditekan
formTambah.addEventListener("submit", function (event) {
  event.preventDefault();

  const nama = document.getElementById("inNama").value.trim();
  const alat = document.getElementById("inAlat").value.trim();
  const status = document.getElementById("inStatus").value;
  const tanggal = new Date(
    document.getElementById("inTanggal").value,
  ).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // Tolak data yang sama persis (nama, alat, dan tanggal)
  const pesanGanda = document.getElementById("pesanGanda");
  const ganda = Array.from(isiTabel.rows).some(function (row) {
    return (
      row.cells[0].textContent.toLowerCase() === nama.toLowerCase() &&
      row.cells[1].textContent.toLowerCase() === alat.toLowerCase() &&
      row.cells[2].textContent === tanggal
    );
  });

  pesanGanda.classList.toggle("d-none", !ganda);
  if (ganda) return;

  const baris = isiTabel.insertRow();
  baris.insertCell().textContent = nama;
  baris.insertCell().textContent = alat;
  baris.insertCell().textContent = tanggal;

  const badge = document.createElement("span");
  badge.className = "badge " + warnaStatus[status];
  badge.textContent = status;
  baris.insertCell().appendChild(badge);
  pasangTombolHapus(baris);

  formTambah.reset();
  bootstrap.Modal.getInstance(document.getElementById("modalTambah")).hide();
  saring();
  tampilToast("Data peminjaman berhasil ditambahkan.");
});

// relatedTarget = tombol Hapus yang diklik, dipakai untuk tahu barisnya
modalHapus.addEventListener("show.bs.modal", function (event) {
  barisDipilih = event.relatedTarget.closest("tr");
  document.getElementById("namaHapus").textContent =
    barisDipilih.cells[0].textContent;
});

document.getElementById("tombolHapus").addEventListener("click", function () {
  barisDipilih.remove();
  bootstrap.Modal.getInstance(modalHapus).hide();
  saring();
  tampilToast("Data peminjaman berhasil dihapus.");
});

cari.addEventListener("input", saring);
filterStatus.addEventListener("change", saring);
Array.from(isiTabel.rows).forEach(pasangTombolHapus);
saring();
