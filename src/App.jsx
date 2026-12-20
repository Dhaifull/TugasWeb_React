import { useEffect, useState } from "react";
import Header from "./components/Header";
import RingkasanTugas from "./components/RingkasanTugas";
import FormTugas from "./components/FormTugas";
import DaftarTugas from "./components/DaftarTugas";
import AktivitasApi from "./components/AktivitasApi";
import FormAuth from "./components/FormAuth";
import { formatTanggal } from "./utils/jadwal";
import { API_BASE_URL } from "./utils/api";
import "./App.css";

const API_JADWAL = `${API_BASE_URL}/jadwal`;
const kategoriBawaan = ["Kuliah", "Tugas", "Pribadi"];

async function requestJadwal(path = "", options = {}) {
  const token = localStorage.getItem("dailyflow-token");
  const response = await fetch(`${API_JADWAL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join(" ")
      : data?.message || "Permintaan ke server gagal.";
    throw new Error(pesan);
  }

  return data;
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("dailyflow-token"));
  const [daftarTugas, setDaftarTugas] = useState([]);
  const [jadwalDetail, setJadwalDetail] = useState(null);
  const [jadwalEdit, setJadwalEdit] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [pesanApi, setPesanApi] = useState("");
  const [kategoriTambahan, setKategoriTambahan] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dailyflow-kategori")) || [];
    } catch {
      return [];
    }
  });

  async function muatJadwal() {
    setSedangMemuat(true);
    setPesanApi("");
    try {
      const jadwal = await requestJadwal();
      setDaftarTugas(jadwal);
    } catch (error) {
      setPesanApi(error.message);
    } finally {
      setSedangMemuat(false);
    }
  }

  useEffect(() => {
    if (!token) {
      setSedangMemuat(false);
      setDaftarTugas([]);
      return;
    }
    let komponenAktif = true;
    requestJadwal()
      .then((jadwal) => {
        if (komponenAktif) setDaftarTugas(jadwal);
      })
      .catch((error) => {
        if (komponenAktif) setPesanApi(error.message);
      })
      .finally(() => {
        if (komponenAktif) setSedangMemuat(false);
      });

    return () => {
      komponenAktif = false;
    };
  }, [token]);

  function handleLogin(accessToken) {
    localStorage.setItem("dailyflow-token", accessToken);
    setToken(accessToken);
  }

  useEffect(() => {
    localStorage.setItem("dailyflow-kategori", JSON.stringify(kategoriTambahan));
  }, [kategoriTambahan]);

  async function handleTambahTugas(jadwalBaru) {
    setPesanApi("");
    try {
      const jadwalTersimpan = await requestJadwal("", {
        method: "POST",
        body: JSON.stringify(jadwalBaru),
      });
      setDaftarTugas((jadwal) => [...jadwal, jadwalTersimpan]);
      return true;
    } catch (error) {
      setPesanApi(error.message);
      return false;
    }
  }

  async function handleBuatDraftAi(teks) {
    const tokenAktif = localStorage.getItem("dailyflow-token");
    const response = await fetch(`${API_BASE_URL}/ai/jadwal`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(tokenAktif ? { Authorization: `Bearer ${tokenAktif}` } : {}),
      },
      body: JSON.stringify({ teks }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const pesan = Array.isArray(data?.message)
        ? data.message.join(" ")
        : data?.message || "Draft belum bisa dibuat. Coba lagi nanti.";
      throw new Error(pesan);
    }
    return data.draft;
  }

  async function handleUpdateTugas(id, perubahan) {
    setPesanApi("");
    try {
      const jadwalDiperbarui = await requestJadwal(`/${id}`, {
        method: "PATCH",
        body: JSON.stringify(perubahan),
      });
      setDaftarTugas((jadwal) =>
        jadwal.map((item) => (item.id === id ? jadwalDiperbarui : item)),
      );
      setJadwalEdit(null);
      return true;
    } catch (error) {
      setPesanApi(error.message);
      return false;
    }
  }

  async function handleHapusJadwal(id) {
    setPesanApi("");
    try {
      await requestJadwal(`/${id}`, { method: "DELETE" });
      setDaftarTugas((jadwal) => jadwal.filter((item) => item.id !== id));
      if (jadwalDetail?.id === id) setJadwalDetail(null);
      if (jadwalEdit?.id === id) setJadwalEdit(null);
    } catch (error) {
      setPesanApi(error.message);
    }
  }

  function handleTambahKategori(namaKategori) {
    const namaBersih = namaKategori.trim();
    if (
      !namaBersih ||
      [...kategoriBawaan, ...kategoriTambahan].some(
        (kategori) =>
          kategori.toLocaleLowerCase("id-ID") ===
          namaBersih.toLocaleLowerCase("id-ID"),
      )
    ) {
      return false;
    }
    setKategoriTambahan((kategori) => [...kategori, namaBersih]);
    return true;
  }

  const dateDetail = jadwalDetail && formatTanggal(jadwalDetail.tanggal);

  return (
    <div className="app-container">
      <Header />
      {token && <RingkasanTugas totalTugas={daftarTugas.length} />}
      <main className="main-content">
        {!token ? (
          <FormAuth onLogin={handleLogin} />
        ) : (
          <>
        {pesanApi && (
          <div className="pesan-api" role="alert">
            <p>{pesanApi}</p>
            <button type="button" onClick={muatJadwal}>Muat ulang jadwal</button>
          </div>
        )}
        {sedangMemuat ? (
          <p className="pesan-kosong" role="status">Memuat jadwal...</p>
        ) : (
          <>
            <FormTugas
              key={jadwalEdit?.id ?? "form-jadwal-baru"}
              onTambahTugas={handleTambahTugas}
              onUpdateTugas={handleUpdateTugas}
              jadwalEdit={jadwalEdit}
              onBatalEdit={() => setJadwalEdit(null)}
              kategori={[...kategoriBawaan, ...kategoriTambahan]}
              onTambahKategori={handleTambahKategori}
              onBuatDraftAi={handleBuatDraftAi}
            />
            <DaftarTugas
              daftarTugas={daftarTugas}
              kategori={[...kategoriBawaan, ...kategoriTambahan]}
              onHapus={handleHapusJadwal}
              onDetail={setJadwalDetail}
              onEdit={setJadwalEdit}
            />
          </>
        )}
          </>
        )}
      </main>
      {token && <AktivitasApi />}
      {jadwalDetail && (
        <div className="modal-backdrop" onClick={() => setJadwalDetail(null)}>
          <section
            className="detail-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="detail-title">Detail Jadwal</h3>
            <dl>
              <div><dt>Nama Jadwal</dt><dd>{jadwalDetail.nama}</dd></div>
              <div><dt>Tanggal</dt><dd>{dateDetail}</dd></div>
              <div><dt>Jam</dt><dd>{jadwalDetail.jam}</dd></div>
              <div><dt>Kategori</dt><dd>{jadwalDetail.kategori}</dd></div>
              <div><dt>Catatan</dt><dd>{jadwalDetail.catatan || "Tidak ada catatan"}</dd></div>
            </dl>
            <button type="button" className="btn-detail" onClick={() => setJadwalDetail(null)}>Tutup</button>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
