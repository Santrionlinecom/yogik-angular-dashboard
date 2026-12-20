import { buildKpis, buildShipments, buildSpark, buildStock, lowStock } from './mock-db';

describe('mock-db: stok dan sparkline', () => {
  it('lowStock hanya SKU <= 110% minimum, paling kritis di atas', () => {
    const low = lowStock(buildStock());
    expect(low.map((s) => s.sku)).toEqual(['ATK-1180', 'KMS-0412', 'SCD-2207', 'BRS-0033', 'ELK-3051']);
    expect(low.some((s) => s.sku === 'KMS-0415')).toBe(false);
  });

  it('sparkline 14 titik, berakhir di nilai KPI dan tidak negatif', () => {
    const s = buildSpark(12, 30, 5);
    expect(s).toHaveLength(14);
    expect(s.at(-1)).toBe(12);
    expect(Math.min(...s)).toBeGreaterThanOrEqual(0);
  });

  it('setiap KPI punya sparkline', () => {
    for (const k of buildKpis(buildShipments(), 50)) expect(k.spark?.length).toBe(14);
  });
});
