import { Point } from '../core/models';

export interface ChartGeometry {
  line: string;
  area: string;
  last: { x: number; y: number } | null;
  ticks: { y: number; label: string }[];
  baseline: number;
}

export const CHART_PAD = { left: 30, right: 10, top: 10, bottom: 24 };

/** Ubah deret titik menjadi path SVG (koordinat piksel asli). Skala Y dibulatkan ke kelipatan 10. */
export function buildChart(points: readonly Point[], width: number, height: number): ChartGeometry {
  const { left, right, top, bottom } = CHART_PAD;
  const baseline = height - bottom;
  if (points.length < 2) return { line: '', area: '', last: null, ticks: [], baseline };
  const values = points.map((p) => p.value);
  const min = Math.floor(Math.min(...values) / 10) * 10;
  const max = Math.max(min + 10, Math.ceil(Math.max(...values) / 10) * 10);
  const innerW = width - left - right;
  const innerH = baseline - top;
  const x = (i: number) => left + (i / (points.length - 1)) * innerW;
  const y = (v: number) => top + innerH - ((v - min) / (max - min)) * innerH;
  const coords = points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`);
  const line = 'M' + coords.join(' L');
  const area = `${line} L${x(points.length - 1).toFixed(1)},${baseline} L${left},${baseline} Z`;
  const ticks = [0, 1, 2, 3].map((i) => {
    const v = min + ((max - min) * i) / 3;
    return { y: y(v), label: String(Math.round(v)) };
  });
  const lastV = points[points.length - 1].value;
  return { line, area, last: { x: x(points.length - 1), y: y(lastV) }, ticks, baseline };
}
