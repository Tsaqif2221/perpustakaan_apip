import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Beranda from './pages/Beranda';
import Login from './pages/Login';

const DaftarBuku = lazy(() => import('./pages/DaftarBuku'));
const TambahBuku = lazy(() => import('./pages/TambahBuku'));
const EditBuku = lazy(() => import('./pages/EditBuku'));
const KelolaPengguna = lazy(() => import('./pages/KelolaPengguna'));

const STAF = ['ADMIN', 'PUSTAKAWAN'];

function App() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="container py-5 text-center">Memuat halaman...</div>}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Beranda /></ProtectedRoute>} />
          <Route path="/daftar" element={<ProtectedRoute><DaftarBuku /></ProtectedRoute>} />
          <Route path="/buku" element={<ProtectedRoute><DaftarBuku /></ProtectedRoute>} />
          <Route path="/tambah" element={<ProtectedRoute roles={STAF}><TambahBuku /></ProtectedRoute>} />
          <Route path="/edit/:id" element={<ProtectedRoute roles={STAF}><EditBuku /></ProtectedRoute>} />
          <Route path="/pengguna" element={<ProtectedRoute roles={['ADMIN']}><KelolaPengguna /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
