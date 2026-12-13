export function validateBukuInput(data) {
  const errors = {};
  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: { general: 'Data tidak valid' } };
  }
  if (!data.judul || String(data.judul).trim().length < 2) {
    errors.judul = 'Judul buku minimal 2 karakter';
  }
  if (!data.penulis || String(data.penulis).trim() === '') {
    errors.penulis = 'Nama penulis wajib diisi';
  }
  const tahun = Number(data.tahunTerbit);
  const currentYear = new Date().getFullYear();
  if (!tahun || isNaN(tahun) || tahun < 1000 || tahun > currentYear) {
    errors.tahunTerbit = `Tahun terbit harus antara 1000 - ${currentYear}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterDaftarBuku(listBuku, keyword) {
  if (!Array.isArray(listBuku)) return [];
  if (!keyword || typeof keyword !== 'string' || keyword.trim() === '') {
    return listBuku;
  }

  const q = keyword.trim().toLowerCase();
  return listBuku.filter(
    (buku) =>
      (buku.judul && buku.judul.toLowerCase().includes(q)) ||
      (buku.penulis && buku.penulis.toLowerCase().includes(q))
  );
}

export function hitungStatistikBuku(listBuku) {
  if (!Array.isArray(listBuku) || listBuku.length === 0) {
    return { totalBuku: 0, totalStok: 0, bukuTersedia: 0 };
  }

  return listBuku.reduce(
    (acc, buku) => {
      const stok = Number(buku.stok) > 0 ? Number(buku.stok) : 0;
      acc.totalBuku += 1;
      acc.totalStok += stok;
      if (stok > 0) acc.bukuTersedia += 1;
      return acc;
    },
    { totalBuku: 0, totalStok: 0, bukuTersedia: 0 }
  );
}