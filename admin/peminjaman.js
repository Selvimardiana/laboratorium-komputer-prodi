const cari = document.getElementById("cari");
const filterStatus = document.getElementById("filterStatus");
const isiTabel = document.getElementById("isiTabel");
const jumlah = document.getElementById("jumlah");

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

cari.addEventListener("input", saring);
filterStatus.addEventListener("change", saring);
saring();
