import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { SiteFooter } from '../../shared/site-footer';

interface Feature {
  title: string;
  body: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink, SiteFooter],
  templateUrl: './landing.html',
})
export class Landing {
  protected readonly auth = inject(AuthService);

  protected readonly features: Feature[] = [
    { title: 'Grafik real-time', body: 'Pesanan per menit mengalir tiap 1,5 detik lewat RxJS, siap diganti SSE/WebSocket dari Flask. Ada tombol jeda.' },
    { title: 'Login & route guard', body: 'Token JWT (palsu, untuk demo) disimpan di localStorage dan ditempel otomatis oleh HTTP interceptor.' },
    { title: 'Manajemen pengguna', body: 'Tambah pengguna, ganti peran, nonaktifkan. Formulir Reactive Forms dengan validasi dan pesan yang jelas.' },
    { title: 'Tabel data', body: 'Cari, urutkan per kolom, dan pindah halaman. Di ponsel baris berubah jadi kartu, tanpa geser ke samping.' },
    { title: 'API berbentuk Flask', body: 'Service memanggil /api/login, /api/users, /api/metrics. Ganti satu baris environment untuk memakai backend sungguhan.' },
    { title: 'Lint, test, build', body: 'Workflow GitHub Actions disiapkan untuk lint, unit test, dan build produksi; sementara dijalankan lokal dengan perintah yang sama.' },
  ];
}
