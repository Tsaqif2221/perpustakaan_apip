import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { bukuApi } from '../api';
import { filterDaftarBuku } from '../utils/bukuHelpers';
import { useAuth } from '../context/AuthContext';

function DaftarBuku() {
  const { hasRole } = useAuth();
  const bisaKelola = hasRole('ADMIN', 'PUSTAKAWAN'); // hanya UX; BE tetap memeriksa role
  const [bukuList, setBukuList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    let cancelled = false;

    const loadBuku = async () => {
      try {
        const res = await bukuApi.getAll();
        if (cancelled) return;
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res?.items)
              ? res.items
              : [];
        setBukuList(list);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat daftar buku.');
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadBuku();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchInput);
      setVisibleCount(6);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const filteredBuku = useMemo(() => {
    return filterDaftarBuku(bukuList, debouncedKeyword);
  }, [bukuList, debouncedKeyword]);

  const displayedBuku = filteredBuku.slice(0, visibleCount);

  const handleDelete = async (id, judul) => {
    if (!window.confirm(`Yakin ingin menghapus buku "${judul}"?`)) return;
    try {
      await bukuApi.remove(id);
      setBukuList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message || 'Gagal menghapus buku.');
    }
  };

  if (loading) {
    return <div className="container py-5 text-center">Memuat daftar buku...</div>;
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0">Daftar Koleksi Buku</h2>
        {bisaKelola && (
          <Link to="/tambah" className="btn btn-primary">
            + Tambah Buku
          </Link>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="mb-4">
        <input
          type="text"
          className="form-control"
          placeholder="Cari judul buku atau nama penulis..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      {displayedBuku.length === 0 ? (
        <div className="alert alert-info">Tidak ada buku yang ditemukan.</div>
      ) : (
        <div className="row g-3">
          {displayedBuku.map((buku) => (
            <div key={buku.id} className="col-md-4">
              <div className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold">{buku.judul}</h5>
                  <p className="card-text text-muted mb-1">
                    Penulis: {buku.penulis}
                  </p>
                  {buku.tahunTerbit && (
                    <p className="card-text text-muted mb-1">
                      Tahun: {buku.tahunTerbit}
                    </p>
                  )}
                  {buku.stok !== undefined && (
                    <p className="card-text mb-3">
                      Stok: <span className="badge bg-secondary">{buku.stok}</span>
                    </p>
                  )}

                  {bisaKelola && (
                  <div className="mt-auto d-flex gap-2">
                    <Link
                      to={`/edit/${buku.id}`}
                      className="btn btn-sm btn-warning"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(buku.id, buku.judul)}
                      className="btn btn-sm btn-danger"
                    >
                      Hapus
                    </button>
                  </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {visibleCount < filteredBuku.length && (
        <div className="text-center mt-4">
          <button
            className="btn btn-outline-primary"
            onClick={() => setVisibleCount((prev) => prev + 6)}
          >
            Muat Lebih Banyak ({filteredBuku.length - visibleCount} tersisa)
          </button>
        </div>
      )}
    </div>
  );
}

export default DaftarBuku;