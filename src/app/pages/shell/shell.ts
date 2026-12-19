import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/auth.service';
import { ROLE_LABEL } from '../../core/models';
import { SiteFooter } from '../../shared/site-footer';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SiteFooter],
  template: `
    <a class="skip" href="#isi">Lewati ke isi</a>
    <header class="topbar app-bar">
      <a class="brand" routerLink="/" aria-label="Gudang Contoh, beranda">
        <span class="logo" aria-hidden="true">GC</span>
        <span>Gudang Contoh</span>
      </a>
      <span class="badge">Demo fiktif</span>
      <nav class="tabs" aria-label="Dasbor">
        <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">Ringkasan</a>
        <a routerLink="/dashboard/pengguna" routerLinkActive="active" ariaCurrentWhenActive="page">Pengguna</a>
      </nav>
      <div class="who">
        <span class="who-name">{{ auth.claims()?.name }} <small>· {{ roleLabel() }}</small></span>
        <button type="button" class="btn btn-sm btn-ghost" (click)="auth.logout()">Keluar</button>
      </div>
    </header>
    @if (mock) {
      <p class="mock-note">Mode demo: request ke <code>/api/...</code> dijawab mock interceptor di browser (bentuk respons sama dengan contoh Flask di repo).</p>
    }
    <main id="isi" class="app-main">
      <router-outlet />
    </main>
    <app-site-footer />
  `,
})
export class Shell {
  protected readonly auth = inject(AuthService);
  protected readonly mock = environment.useMockApi;
  protected readonly roleLabel = computed(() => {
    const r = this.auth.claims()?.role;
    return r ? ROLE_LABEL[r] : '';
  });
}
