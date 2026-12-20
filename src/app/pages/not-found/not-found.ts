import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from '../../shared/logo';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, Logo],
  template: `
    <main class="center-page">
      <a class="brand" routerLink="/" aria-label="Gudang Contoh, beranda"><app-logo /></a>
      <p class="kicker">Kode 404</p>
      <h1>Halaman tidak ditemukan</h1>
      <p class="muted">Alamat ini tidak ada di demo. Mungkin tautannya salah ketik.</p>
      <div class="cta-row">
        <a class="btn" routerLink="/">Kembali ke beranda</a>
        <a class="btn btn-secondary" routerLink="/dashboard">Buka dasbor</a>
      </div>
    </main>
  `,
})
export class NotFound {}
