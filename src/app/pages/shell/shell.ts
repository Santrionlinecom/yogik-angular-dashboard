import { Component, ElementRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { lowStock } from '../../core/mock-db';
import { ROLE_LABEL, StockItem } from '../../core/models';
import { initialsOf } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { Logo } from '../../shared/logo';

/** Label breadcrumb untuk URL dasbor. */
export function crumbFor(url: string): string {
  const path = url.split(/[?#]/)[0];
  if (path.startsWith('/dashboard/pengguna')) return 'Pengguna';
  return 'Ringkasan';
}

type Pop = 'notif' | 'akun' | null;

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, Logo],
  host: {
    '(document:keydown.escape)': 'closeAll()',
    '(document:click)': 'onDocClick($event)',
  },
  templateUrl: './shell.html',
})
export class Shell {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly mock = environment.useMockApi;
  protected readonly navOpen = signal(false);
  protected readonly open = signal<Pop>(null);
  protected readonly alerts = signal<StockItem[]>([]);
  protected readonly alertsError = signal(false);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly crumb = computed(() => crumbFor(this.url()));
  protected readonly initials = computed(() => initialsOf(this.auth.claims()?.name));
  protected readonly roleLabel = computed(() => {
    const r = this.auth.claims()?.role;
    return r ? ROLE_LABEL[r] : '';
  });

  constructor() {
    this.api.stock().subscribe({
      next: (r) => this.alerts.set(lowStock(r.items)),
      error: () => this.alertsError.set(true),
    });
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.closeAll());
  }

  protected toggle(p: Exclude<Pop, null>): void {
    this.open.update((cur) => (cur === p ? null : p));
  }

  protected openNav(): void {
    this.navOpen.set(true);
    queueMicrotask(() => this.host.querySelector<HTMLElement>('#sidebar .side-close')?.focus());
  }

  protected closeNav(): void {
    if (!this.navOpen()) return;
    this.navOpen.set(false);
    this.host.querySelector<HTMLElement>('.menu-btn')?.focus();
  }

  protected closeAll(): void {
    this.open.set(null);
    this.closeNav();
  }

  protected onDocClick(e: MouseEvent): void {
    if (!this.open()) return;
    const t = e.target as Node | null;
    const inside = [...this.host.querySelectorAll('.popover-host')].some((el) => t && el.contains(t));
    if (!inside) this.open.set(null);
  }

  protected search(e: Event, input: HTMLInputElement): void {
    e.preventDefault();
    const q = input.value.trim();
    void this.router.navigate(['/dashboard'], { queryParams: q ? { q } : {} });
    input.value = '';
  }

  protected ratio(s: StockItem): number {
    return Math.round((s.onHand / s.min) * 100);
  }
}
