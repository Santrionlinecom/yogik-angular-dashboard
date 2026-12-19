import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <main class="center-page">
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamat ini tidak ada di demo.</p>
      <a class="btn" routerLink="/">Kembali ke beranda</a>
    </main>
  `,
})
export class NotFound {}
