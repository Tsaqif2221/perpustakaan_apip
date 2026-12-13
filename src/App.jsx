import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Beranda from './pages/Beranda';

const DaftarBuku = lazy(() => import('./pages/DaftarBuku'));
const TambahBuku = lazy(() => import('./pages/TambahBuku'));
const EditBuku = lazy(() => import('./pages/EditBuku'));

function App() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="container py-5 text-center">Memuat halaman...</div>}>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/daftar" element={<DaftarBuku />} />
          <Route path="/buku" element={<DaftarBuku />} />
          <Route path="/tambah" element={<TambahBuku />} />
          <Route path="/edit/:id" element={<EditBuku />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;