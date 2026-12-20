import { TestBed } from '@angular/core/testing';
import { Photo, photoSrcset } from './photo';

describe('Photo', () => {
  it('srcset berisi tiga lebar', () => {
    expect(photoSrcset('gudang-lorong', 'avif')).toBe(
      '/img/foto/gudang-lorong-640.avif 640w, /img/foto/gudang-lorong-1024.avif 1024w, /img/foto/gudang-lorong-1536.avif 1536w',
    );
  });

  it('lazy secara default, eager + fetchpriority bila priority', async () => {
    const f = TestBed.createComponent(Photo);
    f.componentRef.setInput('name', 'meja-kemas');
    f.componentRef.setInput('alt', 'Meja kemas');
    await f.whenStable();
    const img = (f.nativeElement as HTMLElement).querySelector('img')!;
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('alt')).toBe('Meja kemas');
    expect(img.getAttribute('width')).toBe('1536');
    f.componentRef.setInput('priority', true);
    await f.whenStable();
    expect(img.getAttribute('loading')).toBe('eager');
    expect(img.getAttribute('fetchpriority')).toBe('high');
  });
});
