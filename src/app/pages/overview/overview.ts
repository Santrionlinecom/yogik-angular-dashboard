import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { LiveStreamService } from '../../core/live-stream.service';
import { Kpi, Point, Shipment } from '../../core/models';
import { LineChart } from '../../shared/line-chart';
import { SortDir, queryRows } from '../../shared/table-utils';

const WINDOW = 30;
const num1 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** KPI yang lebih baik bila turun (kenaikan = merah). */
const LOWER_IS_BETTER = new Set(['delayed', 'in_process']);

@Component({
  selector: 'app-overview',
  imports: [LineChart],
  templateUrl: './overview.html',
})
export class Overview {
  private readonly api = inject(ApiService);
  private readonly live = inject(LiveStreamService);

  protected readonly kpis = signal<Kpi[]>([]);
  protected readonly points = signal<Point[]>([]);
  protected readonly loaded = signal(false);
  protected readonly paused = signal(false);
  protected readonly received = signal(0);
  protected readonly loadError = signal<string | null>(null);
  protected readonly running = computed(() => this.loaded() && !this.paused());
  protected readonly lastTime = computed(() => {
    const t = this.points().at(-1)?.t;
    return t ? new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '-';
  });

  // Tabel pengiriman
  protected readonly rows = signal<Shipment[]>([]);
  protected readonly q = signal('');
  protected readonly sortKey = signal<keyof Shipment | null>('date');
  protected readonly dir = signal<SortDir>('desc');
  protected readonly page = signal(1);
  protected readonly size = 8;
  protected readonly table = computed(() =>
    queryRows(this.rows(), { q: this.q(), sortKey: this.sortKey(), dir: this.dir(), page: this.page(), size: this.size }),
  );
  protected readonly columns: { key: keyof Shipment; label: string; num?: boolean }[] = [
    { key: 'code', label: 'Kode' },
    { key: 'destination', label: 'Tujuan' },
    { key: 'category', label: 'Kategori' },
    { key: 'qty', label: 'Jumlah', num: true },
    { key: 'status', label: 'Status' },
    { key: 'date', label: 'Tanggal' },
  ];

  constructor() {
    this.api.metrics().subscribe({
      next: (m) => {
        this.kpis.set(m.kpis);
        this.points.set(m.series.slice(-WINDOW));
        this.loaded.set(true);
      },
      error: () => this.loadError.set('Gagal memuat metrik.'),
    });
    this.api.shipments().subscribe((r) => this.rows.set(r.items));

    // Jeda = unsubscribe dari stream (di mode backend: EventSource ditutup).
    toObservable(this.running)
      .pipe(
        switchMap((on) => (on ? this.live.stream(this.points().at(-1)?.value ?? 50) : EMPTY)),
        takeUntilDestroyed(),
      )
      .subscribe((pt) => {
        this.points.update((ps) => [...ps, pt].slice(-WINDOW));
        this.received.update((n) => n + 1);
        this.kpis.update((ks) => ks.map((k) => (k.key === 'per_minute' ? { ...k, value: pt.value } : k)));
      });
  }

  protected togglePause(): void {
    this.paused.update((p) => !p);
  }

  protected sortBy(key: keyof Shipment): void {
    if (this.sortKey() === key) this.dir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      this.sortKey.set(key);
      this.dir.set('asc');
    }
    this.page.set(1);
  }

  /** Di ponsel kepala tabel tersembunyi, jadi pengurutan lewat select "key:dir". */
  protected setSort(value: string): void {
    const [key, dir] = value.split(':') as [keyof Shipment, SortDir];
    this.sortKey.set(key);
    this.dir.set(dir);
    this.page.set(1);
  }

  protected ariaSort(key: keyof Shipment): 'ascending' | 'descending' | 'none' {
    if (this.sortKey() !== key) return 'none';
    return this.dir() === 'asc' ? 'ascending' : 'descending';
  }

  protected search(value: string): void {
    this.q.set(value);
    this.page.set(1);
  }

  protected go(delta: number): void {
    this.page.set(this.table().page + delta);
  }

  protected kpiValue(k: Kpi): string {
    return k.unit === '%' ? num1.format(k.value) : String(k.value);
  }

  protected delta(k: Kpi): string {
    return num1.format(Math.abs(k.delta)) + '%';
  }

  protected isGood(k: Kpi): boolean {
    return LOWER_IS_BETTER.has(k.key) ? k.delta <= 0 : k.delta >= 0;
  }

  protected fmtDate(iso: string): string {
    return dateFmt.format(new Date(iso + 'T00:00:00Z'));
  }

  protected statusClass(s: string): string {
    return 'pill pill-' + s.toLowerCase();
  }
}
