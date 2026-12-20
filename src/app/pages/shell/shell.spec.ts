import { initialsOf } from '../../shared/format';
import { crumbFor } from './shell';

describe('Shell helpers', () => {
  it('breadcrumb mengikuti rute', () => {
    expect(crumbFor('/dashboard')).toBe('Ringkasan');
    expect(crumbFor('/dashboard?q=Malang')).toBe('Ringkasan');
    expect(crumbFor('/dashboard/pengguna')).toBe('Pengguna');
  });

  it('inisial avatar dari nama', () => {
    expect(initialsOf('Admin Demo')).toBe('AD');
    expect(initialsOf('Supervisor Shift Malam')).toBe('SM');
    expect(initialsOf('budi')).toBe('B');
    expect(initialsOf('')).toBe('?');
  });
});
