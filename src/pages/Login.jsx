import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0); // setelah 429

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  if (!loading && user) return <Navigate to={from} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Validasi sisi klien hanya untuk UX; validasi sebenarnya di DTO NestJS
    if (!EMAIL_RE.test(email)) return setError('Format email tidak valid.');
    if (!password) return setError('Password wajib diisi.');

    try {
      setSubmitting(true);
      setError(null);
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      if (err.status === 429) {
        setError('Terlalu banyak percobaan login. Silakan tunggu sebentar.');
        setCooldown(30);
      } else {
        setError(err.message || 'Gagal login.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5" style={{ maxWidth: '440px' }}>
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white fw-bold">Masuk ke Perpustakaan Mini</div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label fw-semibold">Email</label>
              <input
                type="email"
                className="form-control"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoFocus
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Password</label>
              <input
                type="password"
                className="form-control"
                autoComplete="current-password"
                maxLength={72}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={submitting || cooldown > 0}
            >
              {submitting
                ? 'Memproses...'
                : cooldown > 0
                  ? `Coba lagi dalam ${cooldown}s`
                  : 'Masuk'}
            </button>
          </form>
          <p className="text-muted small mt-3 mb-0">
            Akun baru hanya dapat dibuat oleh Admin dari menu Kelola Pengguna setelah login.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
