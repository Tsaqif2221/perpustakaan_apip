import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../api';

const ROLES = ['ANGGOTA', 'PUSTAKAWAN', 'ADMIN'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const kosong = { nama: '', email: '', password: '', role: 'ANGGOTA' };

/** Register dilakukan DI DALAM aplikasi oleh Admin yang sudah login. */
function KelolaPengguna() {
  const [form, setForm] = useState(kosong);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await authApi.users());
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(null);
    if (!form.nama.trim()) return setError('Nama wajib diisi.');
    if (!EMAIL_RE.test(form.email)) return setError('Format email tidak valid.');
    if (form.password.length < 8 || form.password.length > 72) {
      return setError('Password harus 8–72 karakter.');
    }
    if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      return setError('Password harus mengandung huruf dan angka.');
    }

    try {
      setSubmitting(true);
      setError(null);
      const baru = await authApi.register({
        ...form,
        nama: form.nama.trim(),
        email: form.email.trim(),
      });
      setSuccess(`Pengguna ${baru.nama} (${baru.role}) berhasil didaftarkan.`);
      setForm(kosong);
      loadUsers();
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan pengguna.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card shadow-sm">
            <div className="card-header bg-primary text-white fw-bold">Daftarkan Pengguna Baru</div>
            <div className="card-body">
              {error && <div className="alert alert-danger" style={{ whiteSpace: 'pre-line' }}>{error}</div>}
              {success && <div className="alert alert-success">{success}</div>}
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nama</label>
                  <input className="form-control" value={form.nama} onChange={set('nama')} maxLength={100} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={set('email')} />
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    autoComplete="new-password"
                    maxLength={72}
                    value={form.password}
                    onChange={set('password')}
                  />
                  <div className="form-text">Minimal 8 karakter, mengandung huruf dan angka.</div>
                </div>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Role</label>
                  <select className="form-select" value={form.role} onChange={set('role')}>
                    {ROLES.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Menyimpan...' : 'Daftarkan'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card shadow-sm">
            <div className="card-header fw-bold">Daftar Pengguna ({users.length})</div>
            <div className="table-responsive">
              <table className="table table-sm table-hover mb-0 align-middle">
                <thead>
                  <tr><th>Nama</th><th>Email</th><th>Role</th></tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.nama}</td>
                      <td>{u.email}</td>
                      <td><span className="badge bg-secondary">{u.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default KelolaPengguna;
