import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { bukuApi } from '../api';

function TambahBuku() {
  const navigate = useNavigate();

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [aiInfo, setAiInfo] = useState(null);

  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleGenerateDraft = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Masukkan deskripsi buku terlebih dahulu.');
      return;
    }

    try {
      setAiLoading(true);
      setAiError(null);
      setAiInfo(null);

      const response = await bukuApi.parseWithAi(aiPrompt);
      const draft = response?.data || {};

      if (draft.judul !== undefined) setJudul(draft.judul);
      if (draft.penulis !== undefined) setPenulis(draft.penulis);

      setAiInfo('Draf berhasil diisi oleh AI. Silakan periksa kembali sebelum menekan Simpan Buku.');
    } catch (err) {
      setAiError(err.message || 'Layanan AI sedang bermasalah, silakan isi form secara manual.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!judul.trim() || !penulis.trim()) {
      setFormError('Judul dan penulis wajib diisi.');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      await bukuApi.create({
        judul: judul.trim(),
        penulis: penulis.trim(),
      });
      navigate('/buku');
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan buku.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '680px' }}>
      <div className="card border-info mb-4 shadow-sm">
        <div className="card-header bg-info text-dark fw-bold">
          Isi Draf Otomatis dengan AI
        </div>
        <div className="card-body">
          <p className="text-muted small mb-2">
            Tulis keterangan buku dalam kalimat bebas, AI akan mengekstraknya ke form draf di bawah.
          </p>
          <textarea
            className="form-control mb-2"
            rows="2"
            placeholder="Contoh: Tolong catatkan buku rongawi yang ditulis oleh suki"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            disabled={aiLoading}
          />
          <button
            type="button"
            className="btn btn-outline-info text-dark fw-semibold"
            onClick={handleGenerateDraft}
            disabled={aiLoading}
          >
            {aiLoading ? 'Memproses dengan AI...' : 'Buat Draf dari Teks'}
          </button>

          {aiError && <div className="alert alert-danger mt-3 mb-0">{aiError}</div>}
          {aiInfo && <div className="alert alert-success mt-3 mb-0">{aiInfo}</div>}
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white fw-bold">
          Form Tambah Buku
        </div>
        <div className="card-body">
          {formError && <div className="alert alert-danger">{formError}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Judul Buku</label>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan judul buku"
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Penulis</label>
              <input
                type="text"
                className="form-control"
                placeholder="Masukkan nama penulis"
                value={penulis}
                onChange={(e) => setPenulis(e.target.value)}
                required
              />
            </div>

            <div className="d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Menyimpan...' : 'Simpan Buku'}
              </button>
              <Link to="/buku" className="btn btn-secondary">
                Batal
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TambahBuku;