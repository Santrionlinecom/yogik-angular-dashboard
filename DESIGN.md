# DESIGN.md: Gudang Contoh

Arah visual demo ini. Setiap keputusan besar punya satu baris alasan.

**Design read:** halaman produk B2B dan aplikasi operasional gudang untuk kepala gudang dan supervisor,
bahasa visual perangkat lunak industri yang tenang dan padat data. Dial: ENERGY 1 / RHYTHM 2 / MOTION 1.

## Keputusan

| Keputusan | Alasan |
| --- | --- |
| Satu warna merek `#0f6e5c` (hijau-teal) | Warna lama proyek dipertahankan; dipakai untuk aksi utama dan status aktif saja. |
| Satu aksen amber `#a14e07` / `#f2c46d` | Warna garis lajur dan label rak di gudang; dipakai untuk stok minimum, peringatan, dan label "Demo fiktif". |
| Merah, biru, hijau status hanya di lencana dan delta | Status kiriman harus terbaca cepat; warna selalu disertai teks. |
| IBM Plex Sans, di-host sendiri (`public/fonts`, OFL) | Huruf berkarakter industri dengan angka yang rapi; tanpa CDN Google Fonts. Kode SKU memakai monospace sistem. |
| Sudut 4 / 6 / 10 px, tanpa pil | Kontrol dan lencana kotak kecil terasa seperti perangkat kerja, bukan materi promosi. |
| Bayangan hanya untuk popover, laci menu, dan bingkai tangkapan layar | Bayangan menandai lapisan yang mengambang; kartu cukup diberi garis. |
| Sidebar + bar atas (breadcrumb, cari, lonceng stok, menu akun) | Pola aplikasi operasional yang sudah dikenal; setiap tombol punya fungsi nyata. |
| Kartu KPI dengan sparkline 14 hari | Angka tetap ditulis; sparkline hanya konteks tren (aria-hidden). |
| Panel stok minimum di samping grafik | Pertanyaan pagi kepala gudang: pesanan naik? stok apa yang menipis? |
| Tabel jadi kartu 2 kolom di ponsel | Tanpa geser horizontal di 390 px. |
| Motif: garis putus-putus kuning di depan label bagian | Diambil dari marka lajur lantai gudang; satu-satunya ornamen. |
| Foto AI adegan gudang tanpa wajah, tanpa teks, tanpa logo | Pemilik meminta aset gambar; setiap foto dipasangkan dengan bagian dasbor yang relevan dan diberi keterangan "dibuat dengan AI". |
| Tangkapan layar asli dasbor di hero dan OG | Bukti produk, bukan ilustrasi. |
| Deretan nama klien fiktif | Diminta pemilik; diberi label jelas bahwa semua nama fiktif. |
| Tidak ada testimoni, statistik, harga, atau klaim sertifikasi | Tidak ada data nyata; bagian keamanan menulis apa yang ada dan apa yang belum. |
| Mode terang saja | Dipakai di kantor gudang siang hari; mode gelap belum dibuat (bukan setengah jadi). |
| Gerak: titik Live berdenyut, kilau skeleton, laci menu | Semua mati di `prefers-reduced-motion`; grafik live punya tombol Jeda. |
