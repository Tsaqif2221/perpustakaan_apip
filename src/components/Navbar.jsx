import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary mb-4 shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">Perpustakaan Mini</Link>
        <div className="navbar-nav flex-row gap-3 align-items-center w-100">
          {user ? (
            <>
              <Link className="nav-link" to="/">Beranda</Link>
              <Link className="nav-link" to="/daftar">Daftar Buku</Link>
              {/* Menu per role hanya kenyamanan UX; BE tetap memeriksa role */}
              {hasRole('ADMIN', 'PUSTAKAWAN') && (
                <Link className="nav-link" to="/tambah">Tambah Buku</Link>
              )}
              {hasRole('ADMIN') && (
                <Link className="nav-link" to="/pengguna">Kelola Pengguna</Link>
              )}
              <div className="ms-auto d-flex align-items-center gap-2 text-white">
                <span className="small">
                  {user.nama} <span className="badge bg-light text-primary">{user.role}</span>
                </span>
                <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
                  Keluar
                </button>
              </div>
            </>
          ) : (
            <Link className="nav-link ms-auto" to="/login">Masuk</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
