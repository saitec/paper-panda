import http.server, os, sys, base64
ROOT=sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def do_POST(s):
        n=int(s.headers['Content-Length']); data=s.rfile.read(n)
        name=os.path.basename(s.path)
        open(os.path.join(ROOT,'out',name),'wb').write(data)
        s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
http.server.ThreadingHTTPServer(('127.0.0.1',8795),H).serve_forever()
