import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Lebar varian yang dibuat untuk setiap foto di public/img/foto (AVIF + WebP). */
export const PHOTO_WIDTHS = [640, 1024, 1536] as const;

export function photoSrcset(name: string, ext: 'avif' | 'webp', dir = '/img/foto'): string {
  return PHOTO_WIDTHS.map((w) => `${dir}/${name}-${w}.${ext} ${w}w`).join(', ');
}

/**
 * Foto responsif: <picture> dengan AVIF lalu WebP, srcset 640/1024/1536, ukuran intrinsik 3:2.
 * Default lazy; set `priority` untuk gambar LCP (eager + fetchpriority=high).
 */
@Component({
  selector: 'app-photo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: contents' },
  template: `
    <picture [class]="cls()">
      <source type="image/avif" [attr.srcset]="avif()" [attr.sizes]="sizes()" />
      <source type="image/webp" [attr.srcset]="webp()" [attr.sizes]="sizes()" />
      <img [attr.src]="fallback()" [alt]="alt()" width="1536" height="1024" [attr.sizes]="sizes()"
        [attr.loading]="priority() ? 'eager' : 'lazy'" [attr.fetchpriority]="priority() ? 'high' : null" decoding="async" />
    </picture>
  `,
})
export class Photo {
  readonly name = input.required<string>();
  readonly alt = input('');
  readonly sizes = input('100vw');
  readonly priority = input(false);
  readonly cls = input('');
  protected readonly avif = computed(() => photoSrcset(this.name(), 'avif'));
  protected readonly webp = computed(() => photoSrcset(this.name(), 'webp'));
  protected readonly fallback = computed(() => `/img/foto/${this.name()}-1024.webp`);
}
