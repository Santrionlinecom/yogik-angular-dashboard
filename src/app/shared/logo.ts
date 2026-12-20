import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Logo Gudang Contoh: tanda berbentuk rak (dua tiang, tiga papan, dua kotak) + wordmark.
 * Sama dengan public/favicon.svg. Merek fiktif untuk demo.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'logo' },
  template: `
    <svg class="logo-mark" viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#0f6e5c" />
      <path d="M9 7v18M23 7v18M9 12.5h14M9 19h14M9 25h14" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" />
      <rect x="11.5" y="8.5" width="5" height="4" rx=".6" fill="#f2c46d" />
      <rect x="15" y="15" width="6" height="4" rx=".6" fill="#ffffff" opacity=".85" />
    </svg>
    @if (wordmark()) {
      <span class="logo-word">Gudang Contoh</span>
    }
  `,
})
export class Logo {
  readonly wordmark = input(true);
}
