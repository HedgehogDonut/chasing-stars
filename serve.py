"""Local Chasing Stars preview with an optional public listing metadata importer."""
import json, re, html, mimetypes
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import build_opener, HTTPRedirectHandler, Request

class DirectOnly(HTTPRedirectHandler):
    def redirect_request(self,*args):
        return None

def metadata(room):
    url = 'https://www.airbnb.com/rooms/' + room
    req = Request(url,headers={'Accept-Language':'en-US,en;q=0.9'})
    with build_opener(DirectOnly).open(req, timeout=10) as result:
        doc=result.read(5000000).decode('utf-8','replace')
    schema=re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', doc, re.S|re.I)
    obj=next(item for item in map(json.loads,schema) if isinstance(item,dict) and item.get('@type')=='VacationRental')
    text=html.unescape(re.sub('<[^>]+>', ' ', re.sub(r'<script[^>]*>.*?</script>', '', doc, flags=re.S)))
    def count(label):
        match=re.search(r'(\d+(?:\.\d+)?)\s+'+label+r's?\b',text,re.I)
        return float(match[1]) if match else None
    lat,lon=float(obj['latitude']), float(obj['longitude'])
    if not (-90<=lat<=90 and -180<=lon<=180):
        raise ValueError()
    return dict(id=room,name=str(obj['name'])[:110],a=round(lat,4),b=round(lon,4),
                rooms=count('bedroom'), beds=count('bed'), baths=count('bath'))

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host') not in ('127.0.0.1:8766','localhost:8766'):
            return self.send_error(403)
        root = Path(__file__).resolve().parent
        name = self.path.split('?',1)[0].lstrip('/') or 'index.html'
        path = (root/'docs'/name).resolve()
        if (root/'docs') in path.parents and path.is_file():
            body = path.read_bytes()
            kind = mimetypes.guess_type(name)[0] or 'application/octet-stream'
            if name.endswith('.js'):
                kind = 'text/javascript; charset=utf-8'
            private = root/'homes.local.json'
            if name == 'index.html' and private.is_file():
                data = json.dumps(json.loads(private.read_text(encoding='utf-8-sig'))).replace('<',r'\u003c')
                body = body.replace(b'<!-- local-data -->',f'<script>window.localHomes={data}</script>'.encode())
        else:
            match=re.fullmatch(r'/listing/([0-9]{4,22})',self.path)
            if not match or self.headers.get('X-Listing')!='1':
                return self.send_error(404)
            kind='application/json'
            try:
                body=json.dumps(metadata(match[1])).encode()
            except Exception:
                body=b'{}'
        self.send_response(200)
        self.send_header('Content-Type',kind)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8766),Handler).serve_forever()
