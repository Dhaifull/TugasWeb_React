-- CreateTable
CREATE TABLE "Jadwal" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "tanggal" DATE NOT NULL,
    "jam" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "catatan" TEXT,

    CONSTRAINT "Jadwal_pkey" PRIMARY KEY ("id")
);
