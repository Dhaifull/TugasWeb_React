import { useState } from 'react';
import { API_BASE_URL } from '../utils/api';

function FormAuth({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pesan, setPesan] = useState('');
  const [memproses, setMemproses] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setPesan('');
    setMemproses(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(Array.isArray(data?.message) ? data.message.join(' ') : data?.message || 'Permintaan gagal.');
      }
      if (mode === 'register') {
        setMode('login');
        setPassword('');
        setPesan('Pendaftaran berhasil. Silakan login.');
      } else {
        onLogin(data.accessToken);
      }
    } catch (error) {
      setPesan(error.message);
    } finally {
      setMemproses(false);
    }
  }

  return (
    <section className="auth-container">
      <h2>{mode === 'login' ? 'Login' : 'Daftar Akun'}</h2>
      <p>Masuk untuk melihat dan mengelola jadwal kuliah.</p>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="auth-email">Email</label>
          <input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </div>
        <div className="form-group">
          <label htmlFor="auth-password">Password (minimal 8 karakter)</label>
          <input id="auth-password" type="password" minLength="8" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </div>
        {pesan && <p className="auth-message" role="alert">{pesan}</p>}
        <button className="btn-tambah" type="submit" disabled={memproses}>
          {memproses ? 'Memproses...' : mode === 'login' ? 'Login' : 'Daftar'}
        </button>
      </form>
      <button className="auth-toggle" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setPesan(''); }}>
        {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Login'}
      </button>
    </section>
  );
}

export default FormAuth;
