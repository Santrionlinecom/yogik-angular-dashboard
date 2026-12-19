# Gudang Contoh: demo dasbor Angular (fiktif)

**Live:** https://demo-angular.santrionline.com

Demo kecil dan **fiktif** untuk menunjukkan pekerjaan Angular: landing page, login dengan route guard,
dasbor dengan grafik real-time, tabel data, dan manajemen pengguna. "Gudang Contoh", nama pengguna,
dan semua angka adalah data contoh. Tidak ada data yang dikirim ke server.

Dibuat oleh Yogik Pratama Aprilian ([masyogik.santrionline.com](https://masyogik.santrionline.com)) dengan bantuan asisten AI.

## Isi

| Bagian | Detail |
| --- | --- |
| Landing page | Hero, fitur, bagian "nyata vs tiruan", CTA ke dasbor. Responsif 390 px sampai desktop. |
| Login | Reactive Forms + validasi, akun demo tampil di layar, token JWT **palsu** di `localStorage`, `authGuard` / `guestGuard`. |
| Dasbor | 4 kartu KPI, grafik garis SVG buatan sendiri (tanpa library chart) yang bertambah tiap 1,5 detik, indikator **Live** + tombol Jeda, tabel pengiriman dengan cari / urut / halaman (di ponsel baris jadi kartu). |
| Pengguna | Daftar, tambah (validasi wajib, panjang, format email, email unik), ganti peran, nonaktifkan/aktifkan. Akun "Pemantau" hanya baca (403 dari API). |
| API | `ApiService` memanggil `/api/...`; `authInterceptor` menempel `Authorization: Bearer`; `mockApiInterceptor` menjawab dengan fixture berbentuk respons Flask. |
| CI | CI GitHub Actions disiapkan (`.github/workflows/ci.yml`: `npm ci` → lint angular-eslint → unit test Vitest → build, plus uji contoh Flask); sementara dijalankan lokal dengan perintah yang sama (lihat "Menjalankan"). |

Teknologi: Angular 22 (standalone components, signals, `@if/@for`, lazy `loadComponent`), RxJS, Angular Router,
HttpClient dengan functional interceptors, Reactive Forms. CSS biasa, tanpa UI kit. `prefers-reduced-motion` dihormati
(animasi titik "Live" dan transisi dimatikan).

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

Hasil lokal terakhir (19 Des 2026): lint lolos, 16 unit test lolos (6 berkas), build produksi
~296 kB awal (~81 kB terkompresi), uji Flask lolos.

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
| GET | `/api/stream` | Server-Sent Events, satu titik `{t, value}` tiap 1,5 detik (`?token=` karena EventSource tidak bisa kirim header) |

Catatan jujur: contoh Flask menerbitkan JWT HS256 dengan pustaka standar Python dan menyimpan data di memori.
Untuk produksi pakai PyJWT / `flask-jwt-extended`, database, `SECRET_KEY` dari variabel lingkungan, dan CORS yang
dibatasi ke domain frontend. Frontend hanya membaca klaim (nama, peran, `exp`) dari JWT; verifikasi tanda tangan
tetap tugas server.

## Yang nyata vs tiruan

- **Nyata:** kode Angular, route guard, interceptor, validasi form, grafik, tabel, unit test, workflow CI (sementara dijalankan lokal), contoh Flask yang lolos uji.
- **Tiruan:** organisasi dan semua data; API dijawab di browser; JWT tidak ditandatangani; aliran "live" disimulasikan RxJS `interval`.

## Deploy

Cloudflare Pages (proyek `yogik-angular-dashboard`), keluaran statis `dist/yogik-angular-dashboard/browser`,
fallback SPA lewat `public/_redirects` (`/* /index.html 200`).
