"""Render ikon aplikasi dan gambar OG dari sumber di repo (butuh Playwright + Pillow).
Pakai: python scripts/make-brand-assets.py
Hasil: public/favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png,
       icon-512-maskable.png, og-image.png
"""
import pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
PUB = ROOT / 'public'
SVG = (PUB / 'favicon.svg').read_text()
FONT = (PUB / 'fonts').as_uri()

ICON_HTML = """<html><body style="margin:0;background:{bg}">
<div style="width:{s}px;height:{s}px;display:grid;place-items:center;background:{bg}">
<div style="width:{inner}px;height:{inner}px">{svg}</div></div></body></html>"""

OG_HTML = f"""<html><head><style>
@font-face {{ font-family: Plex; src: url('{FONT}/ibm-plex-sans-latin-400-normal.woff2'); font-weight: 400; }}
@font-face {{ font-family: Plex; src: url('{FONT}/ibm-plex-sans-latin-600-normal.woff2'); font-weight: 600; }}
body {{ margin: 0; font-family: Plex, sans-serif; }}
.og {{ width: 1200px; height: 630px; display: grid; grid-template-columns: 520px 1fr; background: #fff; overflow: hidden; }}
.txt {{ padding: 64px 48px 56px 64px; display: flex; flex-direction: column; }}
.brand {{ display: flex; align-items: center; gap: 14px; font-weight: 600; font-size: 26px; color: #111a21; }}
.brand svg {{ width: 44px; height: 44px; }}
h1 {{ font-size: 52px; line-height: 1.06; letter-spacing: -1.4px; margin: 48px 0 20px; color: #111a21; font-weight: 600; }}
p {{ font-size: 23px; line-height: 1.4; color: #33414c; margin: 0; }}
.foot {{ margin-top: auto; display: flex; gap: 14px; align-items: center; font-size: 19px; color: #5b6771; }}
.tag {{ color: #a14e07; background: #fdf3e4; border: 1px solid #f0d3a6; border-radius: 5px; padding: 3px 10px; font-weight: 600; }}
.lane {{ width: 44px; border-top: 4px dashed #f2c46d; margin: 0 0 0 2px; }}
.pic {{ position: relative; background: #1e2a2c url('{(PUB / 'img/foto/gudang-lorong-1024.webp').as_uri()}') center/cover; }}
.pic::after {{ content: ''; position: absolute; inset: 0; background: rgba(8,30,26,.35); }}
.shot {{ position: absolute; z-index: 1; left: 48px; top: 70px; width: 820px; border-radius: 10px; overflow: hidden;
  box-shadow: 0 30px 70px rgba(0,0,0,.45); border: 1px solid rgba(255,255,255,.4); }}
.shot img {{ display: block; width: 100%; }}
</style></head><body><div class="og">
<div class="txt">
  <div class="brand">{SVG}<span>Gudang Contoh</span></div>
  <h1>Stok, pesanan, dan pengiriman dalam satu layar.</h1>
  <p>Dasbor operasional gudang dengan Angular 22: pesanan live, stok minimum, dan peran pengguna.</p>
  <div class="foot"><span class="tag">Demo fiktif</span><span>demo-angular.santrionline.com</span></div>
</div>
<div class="pic"><div class="shot"><img src="{(PUB / 'img/produk/dasbor-1100.webp').as_uri()}"></div></div>
</div></body></html>"""


def main() -> None:
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, size, inner, bg in [
            ('favicon-32.png', 32, 32, 'transparent'),
            ('apple-touch-icon.png', 180, 180, '#0f6e5c'),
            ('icon-192.png', 192, 192, 'transparent'),
            ('icon-512.png', 512, 512, 'transparent'),
            ('icon-512-maskable.png', 512, 360, '#0f6e5c'),
        ]:
            page = b.new_page(viewport={'width': size, 'height': size})
            page.set_content(ICON_HTML.format(s=size, inner=inner, svg=SVG, bg=bg))
            page.screenshot(path=str(PUB / name), omit_background=bg == 'transparent')
            page.close()
        # file:// (bukan set_content) agar gambar dan huruf lokal boleh dimuat.
        tmp = ROOT / 'scripts' / '_og.html'
        tmp.write_text(OG_HTML)
        page = b.new_page(viewport={'width': 1200, 'height': 630})
        page.goto(tmp.as_uri())
        page.wait_for_load_state('networkidle')
        page.evaluate('document.fonts.ready')
        page.screenshot(path=str(PUB / 'og-image.png'))  # lalu dikonversi ke og-image.jpg (q86)
        tmp.unlink()
        b.close()


if __name__ == '__main__':
    main()
