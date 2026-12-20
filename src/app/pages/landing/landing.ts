import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { Icon, IconName } from '../../shared/icon';
import { Logo } from '../../shared/logo';
import { Photo } from '../../shared/photo';
import { SiteFooter } from '../../shared/site-footer';

interface Feature {
  icon: IconName;
  title: string;
  body: string;
}

interface Stage {
  photo: string;
  alt: string;
  title: string;
  body: string;
  icon: IconName;
  where: string;
}

@Component({
  selector: 'app-landing',
  imports: [RouterLink, SiteFooter, Icon, Logo, Photo],
  templateUrl: './landing.html',
})
export class Landing {
  protected readonly auth = inject(AuthService);
  protected readonly dashLink = computed(() => (this.auth.isLoggedIn() ? '/dashboard' : '/login'));

  protected readonly features: Feature[] = [
    { icon: 'truck', title: 'Tabel pengiriman', body: 'Cari kode, kota, atau status, urutkan per kolom, dan pindah halaman. Di ponsel setiap baris berubah jadi kartu.' },
    { icon: 'shield', title: 'Peran dan akses', body: 'Admin mengelola pengguna, pemantau hanya membaca. Halaman dasbor menolak pengunjung tanpa token yang masih berlaku.' },
    { icon: 'users', title: 'Manajemen pengguna', body: 'Tambah pengguna, ganti peran, nonaktifkan akun. Formulir memeriksa email ganda sebelum dikirim.' },
    { icon: 'api', title: 'API berbentuk Flask', body: 'Service memanggil /api/metrics, /api/stock, /api/shipments, dan /api/users. Satu baris environment mengarahkannya ke backend sungguhan.' },
  ];

  protected readonly stages: Stage[] = [
    {
      photo: 'area-muat', icon: 'truck', where: 'Tabel pengiriman',
      alt: 'Truk boks putih di area muat gudang, palet terbungkus plastik dan dua petugas berompi',
      title: 'Bongkar muat',
      body: 'Kiriman keluar dimuat ke truk. Status setiap kiriman bergeser dari Diproses ke Dikirim, lalu Selesai.',
    },
    {
      photo: 'pindai-barcode', icon: 'scan', where: 'Panel stok minimum',
      alt: 'Tangan bersarung memindai barcode pada kardus di rak besi',
      title: 'Pindai di rak',
      body: 'Kardus dipindai saat masuk dan keluar rak, jadi stok tercatat per lokasi, misalnya Rak C-01-4.',
    },
    {
      photo: 'meja-kemas', icon: 'chart', where: 'Grafik pesanan per menit',
      alt: 'Meja kemas dari atas: kardus terbuka, kertas pengisi, dispenser lakban, dan tablet',
      title: 'Kemas pesanan',
      body: 'Laju pesanan per menit menunjukkan kapan meja kemas perlu tambahan orang sebelum antrean menumpuk.',
    },
    {
      photo: 'ruang-supervisor', icon: 'users', where: 'Ringkasan dan Pengguna',
      alt: 'Supervisor di meja kantor dengan laptop, jendela besar menghadap lantai gudang',
      title: 'Pantau dan atur',
      body: 'Supervisor membaca ringkasan, menindaklanjuti stok minimum, dan mengatur akses pengguna.',
    },
  ];

  protected readonly secured = [
    'Route guard: /dashboard hanya terbuka dengan token yang belum kedaluwarsa',
    'Token berlaku 8 jam dan dihapus saat keluar',
    'Peran dicek dua kali: di tampilan dan di mock API (403 untuk non‑admin)',
    'Validasi formulir dengan pesan per kolom',
    'Tidak ada data yang dikirim ke server mana pun',
  ];

  protected readonly todo = [
    'JWT ditandatangani server (di demo token tidak ditandatangani)',
    'Backend dan database sungguhan, contoh Flask sudah ada di repo',
    'Aliran live lewat SSE atau WebSocket, bukan simulasi RxJS',
    'Log audit untuk setiap perubahan pengguna',
  ];
}
