import { Component, ElementRef, afterNextRender, computed, inject, input, signal } from '@angular/core';
import { Point } from '../core/models';
import { CHART_PAD, buildChart } from './chart-utils';

const timeFmt = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * Grafik garis SVG buatan sendiri (tanpa library chart).
 * Ukuran viewBox mengikuti ukuran elemen (ResizeObserver) agar teks sumbu tidak ikut terskala.
 * Tinggi minimal 220 px; di kartu yang diregangkan grid, grafik mengisi sisa tinggi kartu.
 */
@Component({
  selector: 'app-line-chart',
  host: { class: 'chart-host' },
  template: `
    <svg
      class="chart"
      [attr.viewBox]="'0 0 ' + width() + ' ' + height()"
      [attr.width]="width()"
      [attr.height]="height()"
      role="img"
      [attr.aria-label]="label() + ': nilai terakhir ' + (lastValue() ?? '-')"
    >
      @for (t of geo().ticks; track $index) {
        <line class="grid" [attr.x1]="pad.left" [attr.x2]="width() - pad.right" [attr.y1]="t.y" [attr.y2]="t.y" />
        <text class="tick" x="0" [attr.y]="t.y + 4">{{ t.label }}</text>
      }
      <path class="area" [attr.d]="geo().area" />
      <path class="line" [attr.d]="geo().line" />
      @if (geo().last; as last) {
        <circle class="dot" [attr.cx]="last.x" [attr.cy]="last.y" r="4.5" />
      }
      @if (range(); as r) {
        <text class="tick" [attr.x]="pad.left" [attr.y]="height() - 6">{{ r.from }}</text>
        <text class="tick" text-anchor="end" [attr.x]="width() - pad.right" [attr.y]="height() - 6">{{ r.to }}</text>
      }
    </svg>
  `,
})
export class LineChart {
  readonly points = input.required<readonly Point[]>();
  readonly label = input('Grafik');
  protected readonly pad = CHART_PAD;
  protected readonly height = signal(220);
  protected readonly width = signal(640);
  protected readonly geo = computed(() => buildChart(this.points(), this.width(), this.height()));
  protected readonly lastValue = computed(() => this.points().at(-1)?.value ?? null);
  protected readonly range = computed(() => {
    const ps = this.points();
    return ps.length < 2 ? null : { from: timeFmt.format(ps[0].t), to: timeFmt.format(ps[ps.length - 1].t) };
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const measure = () => {
        this.width.set(Math.max(240, Math.round(host.clientWidth)));
        this.height.set(Math.max(220, Math.round(host.clientHeight)));
      };
      measure();
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(measure).observe(host);
    });
  }
}
