import { buildChart } from './chart-utils';

describe('buildChart', () => {
  it('mengembalikan geometri kosong untuk kurang dari 2 titik', () => {
    expect(buildChart([{ t: 1, value: 5 }], 100, 100).line).toBe('');
  });

  it('membuat path dengan satu segmen per titik dan titik terakhir di kanan', () => {
    const pts = [10, 20, 15, 40].map((value, i) => ({ t: i, value }));
    const g = buildChart(pts, 640, 220);
    expect(g.line.startsWith('M')).toBe(true);
    expect(g.line.split('L').length).toBe(4);
    expect(g.last?.x).toBeCloseTo(630, 0);
    expect(g.ticks.length).toBe(4);
    expect(g.ticks[0].label).toBe('10');
    expect(g.ticks[3].label).toBe('40');
  });
});
