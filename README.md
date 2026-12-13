Perpustakaan Mini adalah aplikasi web fullstack berbasis React Vite pada sisi frontend dan NestJS Prisma PostgreSQL pada sisi backend untuk mencatat, mencari, menambah, mengubah, dan menghapus koleksi data buku.

Kontrak Fungsi dan Unit Testing Vitest

Pengujian unit diterapkan pada tiga fungsi JavaScript murni yang dipisahkan ke dalam berkas src/utils/bukuHelpers.js menggunakan pola Arrange Act Assert.

Fungsi validateBukuInput
Seharusnya terjadi mengembalikan nilai isValid true dan objek errors kosong apabila judul buku memiliki panjang minimal 2 karakter, nama penulis terisi, serta tahun terbit berupa angka valid antara tahun 1000 hingga tahun berjalan.
Tidak seharusnya terjadi meloloskan input kosong, spasi saja, tipe data bukan objek seperti null atau undefined, maupun tahun terbit di masa depan tanpa memberikan pesan kesalahan.

Fungsi filterDaftarBuku
Seharusnya terjadi menyaring array daftar buku berdasarkan kecocokan kata kunci pada properti judul atau penulis tanpa membedakan huruf besar dan kecil, serta mengembalikan seluruh data apabila kata kunci kosong.
Tidak seharusnya terjadi menyebabkan aplikasi error atau gagal berjalan ketika parameter daftar buku yang diberikan bukan bertipe array.

Fungsi hitungStatistikBuku
Seharusnya terjadi menghitung total jumlah buku, akumulasi total stok, serta jumlah judul buku yang masih tersedia dengan stok lebih dari nol.
Tidak seharusnya terjadi menjumlahkan nilai stok negatif atau tidak valid ke dalam akumulasi total stok maupun mengalami kegagalan saat menerima array kosong.

Hasil Eksekusi Unit Test
Seluruh 9 skenario pengujian pada 3 fungsi di atas telah dijalankan menggunakan perintah npm test dengan Vitest v5.1.2 dan dinyatakan lulus seluruhnya dalam waktu 6 milidetik. Bukti screenshot hasil eksekusi tersimpan pada folder docs/screenshots.

Audit Performa dan Optimisasi Chrome Lighthouse

Audit performa dijalankan melalui Google Chrome DevTools pada halaman utama aplikasi versi production build http //localhost 4173.

Hasil Audit Sebelum Optimisasi
Skor Performa Desktop 91 dengan First Contentful Paint 0.5 detik, Largest Contentful Paint 0.5 detik, Total Blocking Time 0 milidetik, dan Cumulative Layout Shift 0.
Skor Performa Mobile 99 dengan First Contentful Paint 1.6 detik, Largest Contentful Paint 1.6 detik, Total Blocking Time 0 milidetik, dan Cumulative Layout Shift 0.
Rekomendasi Teratas Lighthouse memperkecil ukuran bundle JavaScript awal yang tidak langsung digunakan pada halaman pertama serta mengoptimalkan pemrosesan daftar elemen saat interaksi pencarian dan render data.

Optimisasi yang Diterapkan

Code Splitting dengan React.lazy dan Suspense pada berkas src/App.jsx untuk memecah bundle JavaScript rute halaman DaftarBuku, TambahBuku, dan EditBuku agar tidak diunduh sekaligus saat pengguna membuka Beranda.

Debouncing selama 300 milidetik pada kolom pencarian di berkas src/pages/DaftarBuku.jsx agar proses penyaringan tidak berjalan pada setiap ketikan huruf.

Memoization menggunakan hook useMemo pada hasil penyaringan daftar buku agar komputasi filter tidak diulang ketika state lain berubah.

Pembatasan render awal menggunakan tombol Muat Lebih Banyak untuk menjaga ukuran DOM tetap ringan saat koleksi buku bertambah banyak.

Hasil Audit Sesudah Optimisasi
Skor Performa Desktop meningkat dari 91 menjadi 100 dengan First Contentful Paint turun menjadi 0.4 detik, Largest Contentful Paint turun menjadi 0.4 detik, Total Blocking Time 0 milidetik, dan Cumulative Layout Shift 0.
Skor Performa Mobile bertahan optimal pada angka 99 dengan Total Blocking Time 0 milidetik dan Cumulative Layout Shift 0.

Analisis Dampak Perubahan
Penerapan code splitting menurunkan ukuran bundle JavaScript yang harus diunduh dan dieksekusi browser saat pertama kali halaman dibuka sehingga mempercepat waktu tampil konten utama Largest Contentful Paint dari 0.5 detik menjadi 0.4 detik dan menaikkan skor performa desktop hingga menyentuh nilai sempurna 100. Sementara itu, kombinasi debouncing, useMemo, dan pembatasan render awal mencegah pemrosesan ulang berlebih pada main thread saat pengguna mengetik pencarian sehingga responsivitas antarmuka tetap terjaga pada angka 0 milidetik blocking time.