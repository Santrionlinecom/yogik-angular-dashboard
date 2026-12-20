import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Nama ikon yang tersedia. Digambar sendiri (24×24, garis 1,75) agar relevan dengan isi gudang. */
export type IconName =
  | 'chart' | 'users' | 'box' | 'truck' | 'scan' | 'shield' | 'bell' | 'search' | 'logout'
  | 'menu' | 'close' | 'alert' | 'check' | 'code' | 'rack' | 'clock' | 'home' | 'api' | 'pause' | 'play';

const PATHS: Record<IconName, string[]> = {
  chart: ['M4 19h16', 'M5 15l4-5 4 3 6-7'],
  users: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M3 20c.6-3.3 3-5 6-5s5.4 1.7 6 5', 'M16 4.3a3.5 3.5 0 0 1 0 6.4', 'M18 15c1.6.6 2.6 2.2 3 5'],
  box: ['M12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M4 7.5l8 4.5 8-4.5', 'M12 12v9', 'M8 5.3l8 4.4'],
  truck: ['M3 6h11v10H3z', 'M14 10h4l3 3v3h-7', 'M7 19a1.8 1.8 0 1 0 0-3.6A1.8 1.8 0 0 0 7 19z', 'M17.5 19a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z'],
  scan: ['M4 8V5h3', 'M17 5h3v3', 'M20 16v3h-3', 'M7 19H4v-3', 'M8 9v6', 'M11 9v6', 'M13.5 9v6', 'M16 9v6'],
  shield: ['M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z', 'M9 12l2 2 4-4'],
  bell: ['M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z', 'M10 20.5a2 2 0 0 0 4 0'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M16.5 16.5L21 21'],
  logout: ['M10 4H5v16h5', 'M15 8l4 4-4 4', 'M19 12H9'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  alert: ['M12 4l9 16H3z', 'M12 10v4', 'M12 17v.5'],
  check: ['M5 12.5l4.5 4.5L19 7'],
  code: ['M8 8l-4 4 4 4', 'M16 8l4 4-4 4', 'M13.5 5l-3 14'],
  rack: ['M5 3v18', 'M19 3v18', 'M5 8h14', 'M5 14h14', 'M5 20h14', 'M8 5.5h3v2.5H8z', 'M13 11h4v3h-4z'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M12 7v5l3 2'],
  home: ['M4 11l8-7 8 7', 'M6 9.5V20h12V9.5'],
  api: ['M4 7h10', 'M4 12h16', 'M4 17h7', 'M17 5l3 2-3 2', 'M14 15l3 2-3 2'],
  pause: ['M9 6v12', 'M15 6v12'],
  play: ['M8 5.5v13l10-6.5z'],
};

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'icon', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" [attr.width]="size()" [attr.height]="size()" fill="none" stroke="currentColor"
      stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" focusable="false">
      @for (d of paths(); track $index) {
        <path [attr.d]="d" />
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(20);
  protected paths(): string[] {
    return PATHS[this.name()] ?? [];
  }
}

export const ICON_NAMES = Object.keys(PATHS) as IconName[];
