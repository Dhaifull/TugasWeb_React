export function filterJadwal(daftarJadwal, pencarian = "", kategori = "") {
  if (!Array.isArray(daftarJadwal)) return [];

  const namaDicari = pencarian.trim().toLocaleLowerCase("id-ID");

  return daftarJadwal.filter((jadwal) => {
    const namaCocok = jadwal.nama
      .toLocaleLowerCase("id-ID")
      .includes(namaDicari);
    const kategoriCocok = !kategori || jadwal.kategori === kategori;
    return namaCocok && kategoriCocok;
  });
}

export function urutkanJadwal(daftarJadwal, urutan = "terdekat") {
  if (!Array.isArray(daftarJadwal)) return [];

  return [...daftarJadwal].sort((jadwalA, jadwalB) => {
    const perbandingan = `${jadwalA.tanggal} ${jadwalA.jam}`.localeCompare(
      `${jadwalB.tanggal} ${jadwalB.jam}`,
    );
    return urutan === "terlama" ? -perbandingan : perbandingan;
  });
}

export function formatTanggal(tanggal) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) return "Tanggal tidak valid";

  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  const nilaiTanggal = new Date(tahun, bulan - 1, hari);
  const tanggalValid =
    nilaiTanggal.getFullYear() === tahun &&
    nilaiTanggal.getMonth() === bulan - 1 &&
    nilaiTanggal.getDate() === hari;

  if (!tanggalValid) return "Tanggal tidak valid";

  return nilaiTanggal.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
