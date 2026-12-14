"""Local preview of the repo with Vercel's clean URLs and rewrites.
usage: python -I devserver.py <repo> <port>"""
import http.server, os, re, sys
ROOT, PORT = os.path.abspath(sys.argv[1]), int(sys.argv[2])


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        path, _, query = self.path.partition('?')
        path = re.sub(r'^/(design-[12])/shades/[\w-]+/?$', r'/\1/product', path)
        local = self.translate_path(path)
        if not os.path.exists(local) and os.path.isfile(local.rstrip('\\/') + '.html'):
            path = path.rstrip('/') + '.html'
        self.path = path + ('?' + query if query else '')
        return super().send_head()


http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
