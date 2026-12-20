# Gudang Contoh: demo dasbor Angular (fiktif)

**Live:** https://demo-angular.santrionline.com

Demo kecil dan **fiktif** untuk menunjukkan pekerjaan Angular: landing page, login dengan route guard,
dasbor dengan grafik real-time, tabel data, dan manajemen pengguna. "Gudang Contoh", nama pengguna,
dan semua angka adalah data contoh. Tidak ada data yang dikirim ke server.

Dibuat oleh Yogik Pratama Aprilian ([masyogik.santrionline.com](https://masyogik.santrionline.com)) dengan bantuan asisten AI.

| Landing (1440) | Dasbor (1440) | Dasbor (390) |
| --- | --- | --- |
| ![Landing](docs/screenshots/landing-1440.webp) | ![Dasbor](docs/screenshots/dashboard-1440.webp) | ![Dasbor ponsel](docs/screenshots/dashboard-390.webp) |

Tangkapan layar lain: [pengguna](docs/screenshots/users-1440.webp), [masuk (ponsel)](docs/screenshots/login-390.webp),
[landing (ponsel)](docs/screenshots/landing-390.webp). Alasan desain ada di [DESIGN.md](DESIGN.md).

## Isi

| Bagian | Detail |
| --- | --- |
| Landing page | Hero dengan tangkapan layar asli dasbor, fitur, contoh daftar klien (fiktif, diberi label), alur kerja bergambar, keamanan dan batasan (apa yang sudah dan belum), CTA, footer peta situs. Responsif 390 px sampai desktop. |
| Login | Tata letak dua kolom dengan foto; Reactive Forms + validasi, akun demo tampil di layar, token JWT **palsu** di `localStorage`, `authGuard` / `guestGuard`. |
| Kerangka aplikasi | Sidebar (laci di ponsel, tutup dengan Escape), breadcrumb, kotak cari di bar atas (`/dashboard?q=...` mengisi pencarian tabel), lonceng peringatan stok, menu akun dengan Keluar. |
| Dasbor | 4 kartu KPI dengan delta dan sparkline, grafik garis SVG buatan sendiri (tanpa library chart) yang bertambah tiap 1,5 detik, indikator **Live** + tombol Jeda, panel **stok minimum** per SKU dan lokasi rak, tabel pengiriman dengan cari / urut / halaman (di ponsel baris jadi kartu 2 kolom). Keadaan memuat, kosong, dan galat (dengan Coba lagi) untuk setiap panel data. |
| Pengguna | Daftar, tambah (validasi wajib, panjang, format email, email unik), ganti peran, nonaktifkan/aktifkan. Akun "Pemantau" hanya baca (403 dari API). |
| API | `ApiService` memanggil `/api/...`; `authInterceptor` menempel `Authorization: Bearer`; `mockApiInterceptor` menjawab dengan fixture berbentuk respons Flask. |
| CI | CI GitHub Actions disiapkan (`.github/workflows/ci.yml`: `npm ci` → lint angular-eslint → unit test Vitest → build, plus uji contoh Flask); sementara dijalankan lokal dengan perintah yang sama (lihat "Menjalankan"). |

Teknologi: Angular 22 (standalone components, signals, `@if/@for`, lazy `loadComponent`), RxJS, Angular Router,
HttpClient dengan functional interceptors, Reactive Forms. CSS biasa, tanpa UI kit. Huruf IBM Plex Sans di-host sendiri
(`public/fonts`, lisensi OFL), ikon SVG digambar sendiri (`src/app/shared/icon.ts`). `prefers-reduced-motion` dihormati
(animasi titik "Live", skeleton, dan transisi dimatikan).

## Aset gambar

| Berkas | Isi | Asal |
| --- | --- | --- |
| `public/img/foto/{gudang-lorong,pindai-barcode,area-muat,meja-kemas,ruang-supervisor,rak-atas}-{640,1024,1536}.{avif,webp}` | Foto adegan gudang (tanpa wajah, teks, atau logo) | Dibuat dengan ChatGPT (gambar AI), diperkecil ke AVIF/WebP. Ditandai "dibuat dengan AI" di halaman. |
| `public/img/produk/dasbor-*.{avif,webp}`, `panel-*.{avif,webp}` | Tangkapan layar asli dasbor | Playwright dari build lokal |
| `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192/512*.png`, `site.webmanifest` | Logo Gudang Contoh (rak + kotak) | SVG buatan sendiri, PNG dirender `scripts/make-brand-assets.py` |
| `public/og-image.jpg` (1200×630) | Gambar pratinjau tautan | `scripts/make-brand-assets.py` (judul + tangkapan layar + foto) |

Gambar memakai `<picture>` AVIF lalu WebP dengan `srcset` 640/1024/1536, `width`/`height` tetap, `loading="lazy"`
kecuali gambar hero (`fetchpriority="high"`).

## Akun demo

| Email | Sandi | Peran |
| --- | --- | --- |
| `admin@contoh.test` | `demo123` | Admin (boleh kelola pengguna) |
| `pemantau@contoh.test` | `demo123` | Pemantau (hanya baca) |

## Menjalankan

```bash
npm ci
npm start          # http://localhost:4200
npm run lint
npm test -- --watch=false
npm run build      # keluaran: dist/yogik-angular-dashboard/browser

# uji contoh Flask
pip install -r flask_example/requirements.txt pytest
cd flask_example && python -m pytest -q
```

Hasil lokal terakhir (20 Des 2026): lint lolos, 26 unit test lolos (10 berkas), build produksi
~316 kB awal (~85 kB terkompresi), uji Flask lolos.

QA tampilan lokal: `python3 scripts/serve-spa.py dist/yogik-angular-dashboard/browser 8765` (server statis dengan
fallback SPA), lalu buka di browser atau Playwright.

## Menyambungkan ke backend Flask sungguhan

Semua request lewat `environment.apiUrl`. Mock hanya aktif bila `useMockApi` bernilai `true`.

```ts
// src/environments/environment.ts
export const environment = {
  apiUrl: 'http://localhost:5000/api', // atau https://api.domain-anda.com/api
  useMockApi: false,                   // request diteruskan ke Flask, grafik live memakai SSE /api/stream
};
```

Contoh backend ada di [`flask_example/app.py`](flask_example/app.py) (tidak di-deploy):

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r flask_example/requirements.txt
flask --app flask_example/app.py run --port 5000
```

| Metode | Rute | Keterangan |
| --- | --- | --- |
| POST | `/api/login` | `{email, password}` → `{access_token, token_type, user}` |
| GET | `/api/users` | `{items: User[], total}` (butuh Bearer) |
| POST | `/api/users` | buat pengguna, 409 bila email ganda, 403 bila bukan admin |
| PATCH | `/api/users/<id>` | ubah `role` / `active` |
| GET | `/api/metrics` | `{kpis, series}` |
| GET | `/api/shipments` | `{items, total}` |
| GET | `/api/stock` | `{items: StockItem[], total}` (SKU, nama, lokasi rak, stok, minimum) |
| GET | `/api/stream` | Server-Sent Events, satu titik `{t, value}` tiap 1,5 detik (`?token=` karena EventSource tidak bisa kirim header) |

Catatan jujur: contoh Flask menerbitkan JWT HS256 dengan pustaka standar Python dan menyimpan data di memori.
Untuk produksi pakai PyJWT / `flask-jwt-extended`, database, `SECRET_KEY` dari variabel lingkungan, dan CORS yang
dibatasi ke domain frontend. Frontend hanya membaca klaim (nama, peran, `exp`) dari JWT; verifikasi tanda tangan
tetap tugas server.

## Yang nyata vs tiruan

- **Nyata:** kode Angular, route guard, interceptor, validasi form, grafik, tabel, unit test, workflow CI (sementara dijalankan lokal), contoh Flask yang lolos uji.
- **Tiruan:** organisasi, nama klien di landing, dan semua data; API dijawab di browser; JWT tidak ditandatangani; aliran "live" disimulasikan RxJS `interval`; foto gudang dibuat dengan AI.

## Deploy

Cloudflare Pages (proyek `yogik-angular-dashboard`), keluaran statis `dist/yogik-angular-dashboard/browser`,
fallback SPA lewat `public/_redirects` (`/* /index.html 200`). GitHub Actions sedang nonaktif, jadi deploy dari lokal:

```bash
npm run build
npx wrangler@4 pages deploy dist/yogik-angular-dashboard/browser --project-name yogik-angular-dashboard --branch main
```
