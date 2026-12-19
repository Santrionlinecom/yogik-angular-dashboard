import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="site-footer">
      <p>
        Demo fiktif oleh Yogik Pratama Aprilian ·
        <a href="https://masyogik.santrionline.com" rel="noopener">masyogik.santrionline.com</a>
      </p>
      <p class="muted">
        Semua nama, angka, dan akun di sini contoh. Tidak ada data yang dikirim ke server.
        <a href="https://github.com/Santrionlinecom/yogik-angular-dashboard" rel="noopener">Kode sumber</a>
      </p>
    </footer>
  `,
})
export class SiteFooter {}
