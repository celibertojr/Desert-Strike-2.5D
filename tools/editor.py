#!/usr/bin/env python3
"""
Desert Strike — Asset Editor Server
Porta 8002. Rode com: python tools/editor.py
"""

import http.server
import socketserver
import json
import shutil
from pathlib import Path
from urllib.parse import urlparse
from datetime import datetime

ROOT     = Path(__file__).parent.parent
ENTITIES = ROOT / 'src' / 'entities'
TOOLS    = Path(__file__).parent
PORT     = 8002

MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js':   'application/javascript; charset=utf-8',
    '.css':  'text/css; charset=utf-8',
    '.svg':  'image/svg+xml',
    '.mp3':  'audio/mpeg',
    '.json': 'application/json',
}

class Handler(http.server.BaseHTTPRequestHandler):

    def log_message(self, *a): pass

    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store')

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    # ── GET ──────────────────────────────────────────────────────────────────

    def do_GET(self):
        p = urlparse(self.path).path

        if p in ('/', '/index.html', '/asset-editor.html'):
            self._file(TOOLS / 'asset-editor.html')

        elif p == '/asset-viewer.html':
            self._file(TOOLS / 'asset-viewer.html')

        elif p == '/api/files':
            files = sorted(f.name for f in ENTITIES.glob('*.js')
                           if '_bkp_' not in f.name)
            self._json(files)

        elif p == '/api/backups':
            files = sorted(f.name for f in ENTITIES.glob('*_bkp_*.js'))
            self._json(files)

        elif p.startswith('/api/file/'):
            name = p[len('/api/file/'):]
            path = ENTITIES / name
            self._file(path) if (path.exists() and '..' not in name) else self.send_error(404)

        elif p.startswith('/src/') or p.startswith('/public/'):
            path = ROOT / p.lstrip('/')
            self._file(path) if path.exists() else self.send_error(404)

        else:
            self.send_error(404)

    # ── POST ─────────────────────────────────────────────────────────────────

    def do_POST(self):
        p      = urlparse(self.path).path
        length = int(self.headers.get('Content-Length', 0))
        body   = self.rfile.read(length).decode('utf-8') if length else ''

        if p.startswith('/api/file/'):
            name = p[len('/api/file/'):]
            if '..' in name or not name.endswith('.js'):
                self.send_error(400); return
            path = ENTITIES / name
            path.write_text(body, encoding='utf-8')
            self._json({'ok': True, 'file': name})

        elif p == '/api/new':
            data = json.loads(body)
            name = data.get('name', '').strip()
            if not name or '..' in name:
                self.send_error(400); return
            if not name.endswith('.js'):
                name += '.js'
            path = ENTITIES / name
            if path.exists():
                self._json({'ok': False, 'error': 'Arquivo já existe'}); return
            template = (
                f"export function draw{name.replace('.js','').replace('-','_')}(ctx, x, y) {{\n"
                f"  ctx.save();\n"
                f"  ctx.translate(x, y);\n\n"
                f"  // desenhe aqui\n\n"
                f"  ctx.restore();\n"
                f"}}\n"
            )
            path.write_text(template, encoding='utf-8')
            self._json({'ok': True, 'file': name})

        elif p.startswith('/api/backup/'):
            name = p[len('/api/backup/'):]
            src  = ENTITIES / name
            if not src.exists() or '..' in name:
                self.send_error(404); return
            ts  = datetime.now().strftime('%Y%m%d_%H%M%S')
            dst = ENTITIES / f'{src.stem}_bkp_{ts}.js'
            shutil.copy2(src, dst)
            self._json({'ok': True, 'backup': dst.name})

        elif p.startswith('/api/restore/'):
            name = p[len('/api/restore/'):]
            src  = ENTITIES / name
            if not src.exists() or '_bkp_' not in name or '..' in name:
                self.send_error(404); return
            # nome original: tudo antes de _bkp_
            original_stem = name.split('_bkp_')[0]
            dst = ENTITIES / f'{original_stem}.js'
            shutil.copy2(src, dst)
            self._json({'ok': True, 'restored': dst.name})

        elif p.startswith('/api/delete/'):
            name = p[len('/api/delete/'):]
            path = ENTITIES / name
            if not path.exists() or '..' in name or '_bkp_' not in name:
                self.send_error(400); return
            path.unlink()
            self._json({'ok': True})

        else:
            self.send_error(404)

    # ── Helpers ───────────────────────────────────────────────────────────────

    def _file(self, path: Path):
        try:
            data = path.read_bytes()
        except Exception:
            self.send_error(404); return
        mime = MIME.get(path.suffix, 'application/octet-stream')
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', len(data))
        self._cors()
        self.end_headers()
        self.wfile.write(data)

    def _json(self, data):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', len(body))
        self._cors()
        self.end_headers()
        self.wfile.write(body)


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', PORT), Handler) as srv:
        print(f'Desert Strike Asset Editor -> http://127.0.0.1:{PORT}')
        srv.serve_forever()
