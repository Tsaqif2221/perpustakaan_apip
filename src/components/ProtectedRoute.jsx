import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Gerbang halaman (hanya UX). Keputusan akses sebenarnya tetap di NestJS (401/403).
 * `roles` opsional: batasi halaman untuk role tertentu.
 */
function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="container py-5 text-center">Memulihkan sesi...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="container py-5" style={{ maxWidth: '640px' }}>
        <div className="alert alert-warning">
          <strong>403 – Akses ditolak.</strong> Role Anda ({user.role}) tidak berhak membuka halaman ini.
        </div>
      </div>
    );
  }
  return children;
}

export default ProtectedRoute;
