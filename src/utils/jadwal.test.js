import { describe, expect, it } from "vitest";
import { filterJadwal, formatTanggal, urutkanJadwal } from "./jadwal";

const daftarContoh = [
  { id: 1, nama: "Pemrograman Web", tanggal: "2026-12-10", jam: "09:00", kategori: "Kuliah" },
  { id: 2, nama: "Tugas Basis Data", tanggal: "2026-12-08", jam: "13:00", kategori: "Tugas" },
  { id: 3, nama: "Kuliah Basis Data", tanggal: "2026-12-08", jam: "08:00", kategori: "Kuliah" },
];

describe("filterJadwal", () => {
  it("mencari nama tanpa membedakan huruf besar kecil dan spasi tepi", () => {
    // Arrange
    const jadwal = daftarContoh;

    // Act
    const hasil = filterJadwal(jadwal, "  PEMROGRAMAN ");

    // Assert
    expect(hasil.map((item) => item.id)).toEqual([1]);
  });

  it("menggabungkan pencarian nama dengan filter kategori", () => {
    // Arrange
    const jadwal = daftarContoh;

    // Act
    const hasil = filterJadwal(jadwal, "basis data", "Kuliah");

    // Assert
    expect(hasil.map((item) => item.id)).toEqual([3]);
  });

  it("mengembalikan daftar kosong untuk input daftar tidak valid", () => {
    // Arrange
    const jadwal = null;

    // Act
    const hasil = filterJadwal(jadwal, "kelas");

    // Assert
    expect(hasil).toEqual([]);
  });
});

describe("urutkanJadwal", () => {
  it("mengurutkan jadwal dari waktu terdekat", () => {
    // Arrange
    const jadwal = daftarContoh;

    // Act
    const hasil = urutkanJadwal(jadwal, "terdekat");

    // Assert
    expect(hasil.map((item) => item.id)).toEqual([3, 2, 1]);
  });

  it("mengurutkan jadwal dari waktu terlama", () => {
    // Arrange
    const jadwal = daftarContoh;

    // Act
    const hasil = urutkanJadwal(jadwal, "terlama");

    // Assert
    expect(hasil.map((item) => item.id)).toEqual([1, 2, 3]);
  });

  it("tidak mengubah urutan daftar masukan", () => {
    // Arrange
    const jadwal = [...daftarContoh];
    const urutanAwal = jadwal.map((item) => item.id);

    // Act
    urutkanJadwal(jadwal, "terdekat");

    // Assert
    expect(jadwal.map((item) => item.id)).toEqual(urutanAwal);
  });
});

describe("formatTanggal", () => {
  it("memformat tanggal ISO ke bahasa Indonesia", () => {
    // Arrange
    const tanggal = "2026-12-06";

    // Act
    const hasil = formatTanggal(tanggal);

    // Assert
    expect(hasil).toBe("6 Desember 2026");
  });

  it("menolak tanggal yang tidak mengikuti format ISO", () => {
    // Arrange
    const tanggal = "06/12/2026";

    // Act
    const hasil = formatTanggal(tanggal);

    // Assert
    expect(hasil).toBe("Tanggal tidak valid");
  });

  it("menolak tanggal kalender yang tidak ada", () => {
    // Arrange
    const tanggal = "2026-02-30";

    // Act
    const hasil = formatTanggal(tanggal);

    // Assert
    expect(hasil).toBe("Tanggal tidak valid");
  });
});
