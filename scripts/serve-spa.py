"""Server statis kecil dengan fallback SPA (meniru public/_redirects) untuk QA lokal.
Pakai: python3 scripts/serve-spa.py <dir> <port>"""
import http.server, os, sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'dist/yogik-angular-dashboard/browser')
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 8765


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def send_head(self):
        path = self.translate_path(self.path)
        if not os.path.exists(path):
            self.path = '/index.html'
        return super().send_head()

    def log_message(self, *a):
        pass


http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
