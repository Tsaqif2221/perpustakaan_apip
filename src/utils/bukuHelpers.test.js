import { describe, it, expect } from 'vitest';
import {
  validateBukuInput,
  filterDaftarBuku,
  hitungStatistikBuku,
} from './bukuHelpers';

describe('validateBukuInput', () => {
  it('mengembalikan isValid: true jika seluruh data buku valid (happy path)', () => {
    const input = { judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', tahunTerbit: 2005 };

    const result = validateBukuInput(input);

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });

  it('mengembalikan error tahunTerbit jika tahun melebihi tahun sekarang (edge case)', () => {
    const input = { judul: 'Buku Masa Depan', penulis: 'Anonim', tahunTerbit: 2099 };

    const result = validateBukuInput(input);

    expect(result.isValid).toBe(false);
    expect(result.errors.tahunTerbit).toBeDefined();
  });

  it('mengembalikan isValid: false jika judul kosong atau data null (invalid input)', () => {
    const inputKosong = { judul: ' ', penulis: '', tahunTerbit: 'bukan-angka' };

    const res1 = validateBukuInput(inputKosong);
    const res2 = validateBukuInput(null);

    expect(res1.isValid).toBe(false);
    expect(res1.errors.judul).toBeDefined();
    expect(res1.errors.penulis).toBeDefined();
    expect(res2.isValid).toBe(false);
  });
});

describe('filterDaftarBuku', () => {
  const sampleBuku = [
    { id: 1, judul: 'Clean Code', penulis: 'Robert C. Martin' },
    { id: 2, judul: 'Bumi Manusia', penulis: 'Pramoedya Ananta Toer' },
    { id: 3, judul: 'Filosofi Teras', penulis: 'Henry Manampiring' },
  ];

  it('menyaring buku berdasarkan judul atau penulis secara case-insensitive (happy path)', () => {
    const keyword = 'pramoedya';

    const result = filterDaftarBuku(sampleBuku, keyword);

    expect(result).toHaveLength(1);
    expect(result[0].judul).toBe('Bumi Manusia');
  });

  it('mengembalikan seluruh daftar buku jika keyword kosong atau spasi (edge case)', () => {
    const resEmpty = filterDaftarBuku(sampleBuku, '');
    const resSpace = filterDaftarBuku(sampleBuku, '   ');

    expect(resEmpty).toHaveLength(3);
    expect(resSpace).toHaveLength(3);
  });

  it('mengembalikan array kosong jika input listBuku bukan array (invalid input)', () => {
    const result = filterDaftarBuku(null, 'Clean');

    expect(result).toEqual([]);
  });
});

describe('hitungStatistikBuku', () => {
  it('menghitung totalBuku, totalStok, dan bukuTersedia dengan benar (happy path)', () => {
    const list = [
      { judul: 'Buku A', stok: 5 },
      { judul: 'Buku B', stok: 3 },
      { judul: 'Buku C', stok: 0 },
    ];

    const result = hitungStatistikBuku(list);

    expect(result).toEqual({
      totalBuku: 3,
      totalStok: 8,
      bukuTersedia: 2,
    });
  });

  it('mengembalikan nilai 0 semua jika array kosong (edge case)', () => {
    const result = hitungStatistikBuku([]);

    expect(result).toEqual({ totalBuku: 0, totalStok: 0, bukuTersedia: 0 });
  });

  it('mengabaikan stok negatif atau invalid dan tidak crash jika input null (invalid input)', () => {
    const listInvalidStok = [{ judul: 'Buku Rusak', stok: -4 }];

    const res1 = hitungStatistikBuku(listInvalidStok);
    const res2 = hitungStatistikBuku(undefined);

    expect(res1).toEqual({ totalBuku: 1, totalStok: 0, bukuTersedia: 0 });
    expect(res2).toEqual({ totalBuku: 0, totalStok: 0, bukuTersedia: 0 });
  });
});