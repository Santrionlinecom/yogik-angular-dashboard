import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Logo } from './logo';

@Component({
  selector: 'app-site-footer',
  imports: [RouterLink, Logo],
  template: `
    <footer class="site-footer">
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-about">
            <app-logo />
            <p>Gudang Contoh adalah perusahaan fiktif. Halaman dan dasbor ini dibuat sebagai contoh kerja Angular 22 oleh Yogik Pratama Aprilian.</p>
          </div>
          <nav aria-labelledby="ft-produk">
            <h2 id="ft-produk">Produk</h2>
            <ul>
              <li><a routerLink="/" fragment="fitur">Fitur</a></li>
              <li><a routerLink="/" fragment="alur">Alur kerja</a></li>
              <li><a routerLink="/" fragment="keamanan">Keamanan</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="ft-demo">
            <h2 id="ft-demo">Demo</h2>
            <ul>
              <li><a routerLink="/login">Masuk</a></li>
              <li><a routerLink="/dashboard">Ringkasan</a></li>
              <li><a routerLink="/dashboard/pengguna">Pengguna</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="ft-sumber">
            <h2 id="ft-sumber">Sumber</h2>
            <ul>
              <li><a href="https://github.com/Santrionlinecom/yogik-angular-dashboard" rel="noopener">Repo GitHub</a></li>
              <li><a href="https://github.com/Santrionlinecom/yogik-angular-dashboard/tree/main/flask_example" rel="noopener">Contoh backend Flask</a></li>
              <li><a href="https://masyogik.santrionline.com" rel="noopener">Pembuat</a></li>
            </ul>
          </nav>
        </div>
        <div class="footer-legal">
          <p>© 2026 Yogik Pratama Aprilian. Merek, nama klien, SKU, dan angka di situs ini fiktif.</p>
          <p>Foto ilustrasi dibuat dengan AI. Huruf IBM Plex Sans (lisensi OFL).</p>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {}
