import { sparkPath } from './sparkline';

describe('sparkPath', () => {
  it('kosong bila titik kurang dari dua', () => {
    expect(sparkPath([5], 96, 28)).toBe('');
  });

  it('mulai di kiri, berakhir di kanan, nilai tertinggi di atas', () => {
    const d = sparkPath([1, 3, 2], 100, 20);
    expect(d.startsWith('M0.0,')).toBe(true);
    expect(d).toContain('L50.0,2.0'); // 3 = maksimum -> y = jarak tepi
    expect(d.endsWith('L100.0,10.0')).toBe(true);
  });

  it('deret datar tidak menghasilkan NaN', () => {
    expect(sparkPath([4, 4, 4], 96, 28)).not.toContain('NaN');
  });
});
