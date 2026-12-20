import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Ubah deret angka jadi path SVG berukuran w×h (piksel), dengan jarak tepi 2 px. */
export function sparkPath(values: readonly number[], w: number, h: number): string {
  if (values.length < 2) return '';
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 2;
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = pad + (1 - (v - min) / span) * (h - pad * 2);
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/** Sparkline dekoratif: angka aslinya selalu ditulis di kartu, jadi grafik ini aria-hidden. */
@Component({
  selector: 'app-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'spark', 'aria-hidden': 'true' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + w + ' ' + h" [attr.width]="w" [attr.height]="h" preserveAspectRatio="none" focusable="false">
      <path [attr.d]="d()" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" />
    </svg>
  `,
})
export class Sparkline {
  readonly values = input<readonly number[]>([]);
  protected readonly w = 96;
  protected readonly h = 28;
  protected readonly d = computed(() => sparkPath(this.values(), this.w, this.h));
}
