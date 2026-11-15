import { useState } from "react";

function FormTugas({
  onTambahTugas,
  onUpdateTugas,
  jadwalEdit,
  onBatalEdit,
  kategori: daftarKategori,
  onTambahKategori,
}) {
  const [nama, setNama] = useState(jadwalEdit?.nama || "");
  const [tanggal, setTanggal] = useState(jadwalEdit?.tanggal || "");
  const [jam, setJam] = useState(jadwalEdit?.jam || "");
  const [kategori, setKategori] = useState(jadwalEdit?.kategori || "");
  const [catatan, setCatatan] = useState(jadwalEdit?.catatan || "");
  const [tambahKategoriTerbuka, setTambahKategoriTerbuka] = useState(false);
  const [kategoriBaru, setKategoriBaru] = useState("");
  const [pesanKategori, setPesanKategori] = useState("");

  function simpanKategori() {
    const namaKategori = kategoriBaru.trim();
    if (!namaKategori) {
      setPesanKategori("Masukkan nama kategori.");
      return;
    }
    if (!onTambahKategori(namaKategori)) {
      setPesanKategori("Kategori sudah ada.");
      return;
    }
    setKategori(namaKategori);
    setKategoriBaru("");
    setPesanKategori("");
    setTambahKategoriTerbuka(false);
  }

  function handlePilihKategori(e) {
    if (e.target.value === "__tambah_kategori__") {
      setKategori("");
      setTambahKategoriTerbuka(true);
      setPesanKategori("");
      return;
    }
    setKategori(e.target.value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const dataJadwal = {
      nama: nama.trim(),
      tanggal,
      jam,
      kategori,
      catatan: catatan.trim(),
    };
    const berhasil = jadwalEdit
      ? await onUpdateTugas(jadwalEdit.id, dataJadwal)
      : await onTambahTugas(dataJadwal);

    if (berhasil) {
      setNama("");
      setTanggal("");
      setJam("");
      setKategori("");
      setCatatan("");
    }
  }

  return (
    <section className="form-container">
      <h3>{jadwalEdit ? "Ubah Jadwal" : "Tambah Jadwal"}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="nama">Nama Jadwal</label>
          <input id="nama" type="text" placeholder="Contoh: Kuliah Pemrograman Web" value={nama} onChange={(e) => setNama(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="tanggal">Tanggal</label>
          <input id="tanggal" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="jam">Jam</label>
          <input id="jam" type="time" value={jam} onChange={(e) => setJam(e.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="kategori">Kategori</label>
          <select id="kategori" value={kategori} onChange={handlePilihKategori} required>
            <option value="" disabled>-- Pilih Kategori --</option>
            {daftarKategori.map((item) => <option key={item} value={item}>{item}</option>)}
            <option value="__tambah_kategori__">＋ Tambah kategori...</option>
          </select>
          {tambahKategoriTerbuka && (
            <div className="kategori-baru">
              <input aria-label="Nama kategori baru" placeholder="Nama kategori baru" value={kategoriBaru} onChange={(e) => { setKategoriBaru(e.target.value); setPesanKategori(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); simpanKategori(); } }} />
              <button type="button" className="btn-simpan-kategori" onClick={simpanKategori}>Simpan</button>
              <button type="button" className="btn-batal-kategori" onClick={() => { setTambahKategoriTerbuka(false); setKategoriBaru(""); setPesanKategori(""); }}>Batal</button>
            </div>
          )}
          {pesanKategori && <small className="pesan-kategori" role="status">{pesanKategori}</small>}
        </div>
        <div className="form-group">
          <label htmlFor="catatan">Catatan <span>(opsional)</span></label>
          <textarea id="catatan" rows="4" placeholder="Tuliskan catatan tambahan di sini..." value={catatan} onChange={(e) => setCatatan(e.target.value)} />
        </div>
        <button type="submit" className="btn-tambah">{jadwalEdit ? "Simpan Perubahan" : "Simpan Jadwal"}</button>
        {jadwalEdit && <button type="button" className="btn-batal-edit" onClick={onBatalEdit}>Batal Ubah</button>}
      </form>
    </section>
  );
}

export default FormTugas;
