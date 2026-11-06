"""Queue + relay that lets the browser pane turn scenes.json prompts into images with a signed-in Gemini.

Gemini's page may not fetch localhost, but it may navigate to it, and a URL hash survives both ways:
  GET  /go                 next job whose .webp is missing -> redirect to Gemini, job in the #hash
  (gemini page, driven by GEMINI_JS below, sends the prompt, waits for a NEW image,
   then navigates to /save?... with the image as base64 in the #hash)
  GET  /save?book&name&chat  page whose script POSTs the hash to /store, then goes to /go
  GET  /fail?name&msg      records the failure and stops (no redirect)
  GET  /status             counts per book

A new Gemini chat starts for each chapter (the name prefix before the first "_", e.g. ch07).
Run:  python3 tools/gemini_relay.py <book_dir> [...]       (port 8799)
"""
import base64, glob, io, json, os, re, sys, time, urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8799
# Kept in step with STYLE in gemini_relay_page.js, which is what is actually sent.
STYLE = ("Style: flat vector editorial illustration in the manner of a high-quality science magazine explainer. "
         "Clean rounded geometric shapes, no outlines, subtle paper-grain texture, soft drop-shadows only under objects. "
         "Limited palette: deep teal, warm amber, muted plum, soft coral accents, warm greys, on a plain warm off-white "
         "background that fills the whole frame edge to edge. Friendly, simply drawn Indian characters with minimal facial "
         "detail but expressive posture. Rich environmental detail in the props, but a calm, uncluttered composition with "
         "clear visual flow and generous margins. Labels in a clean bold geometric sans-serif, dark charcoal, spelled exactly "
         "as given, each appearing once. No other words, numbers only where specified, no watermark, no logos, no brand "
         "names. 3:2 landscape.")
LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gemini_relay.log")

BOOKS = [os.path.abspath(b) for b in sys.argv[1:]]
state = {"chat": "", "chapter": None, "stopped": None}


def jobs():
    for book in BOOKS:
        for f in sorted(glob.glob(os.path.join(book, "illus", "scenes*.json"))):
            for s in json.load(open(f, encoding="utf-8")):
                yield book, s


def next_job():
    for book, s in jobs():
        if not os.path.exists(os.path.join(book, "illus", s["name"] + ".webp")):
            return book, s
    return None


def ahash(data_or_path):
    # 16x11 average hash; two images within a few bits of each other are the same picture.
    from PIL import Image
    im = Image.open(io.BytesIO(data_or_path) if isinstance(data_or_path, bytes) else data_or_path)
    px = list(im.convert("L").resize((16, 11)).getdata())
    m = sum(px) / len(px)
    return [p > m for p in px]


def duplicate_of(book, data):
    new = ahash(data)
    for f in glob.glob(os.path.join(book, "illus", "*.webp")):
        if sum(a != b for a, b in zip(new, ahash(f))) < 12:
            return os.path.basename(f)
    return None


def log(msg):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(time.strftime("%H:%M:%S ") + msg + "\n")


SAVE_PAGE = """<!doctype html><title>relay</title><p id=s>saving…</p><script>
(async () => {
  const q = location.search, b64 = location.hash.slice(1);
  const r = await fetch('/store' + q, {method: 'POST', body: b64});
  const t = await r.text(); document.title = t; document.getElementById('s').textContent = t;
  if (r.ok) location.replace('/go');
})();
</script>"""


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, code, body, ctype="text/html; charset=utf-8", headers=()):
        data = body.encode() if isinstance(body, str) else body
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        for k, v in headers:
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        u = urllib.parse.urlparse(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        if u.path == "/go":
            if state["stopped"]:
                return self.send(200, f"<title>STOPPED</title><p>STOPPED: {state['stopped']}</p>")
            job = next_job()
            if not job:
                return self.send(200, "<title>DONE</title><p>DONE: every scene has an image</p>")
            book, s = job
            chapter = s["name"].split("_")[0] + "@" + book
            if chapter != state["chapter"]:
                state["chat"], state["chapter"] = "", chapter   # fresh chat per chapter
            payload = {"book": book, "name": s["name"], "scene": s["scene"]}   # the page script adds STYLE
            frag = urllib.parse.quote(json.dumps(payload), safe="")
            url = "https://gemini.google.com" + (state["chat"] or "/app") + "#job=" + frag
            return self.send(302, "", headers=[("Location", url)])
        if u.path == "/save":
            return self.send(200, SAVE_PAGE)
        if u.path == "/fail":
            state["stopped"] = f"{q.get('name')}: {q.get('msg')}"
            log("FAIL " + state["stopped"])
            return self.send(200, f"<title>STOPPED</title><p>STOPPED: {state['stopped']}</p>")
        if u.path == "/resume":
            state["stopped"] = None
            return self.send(302, "", headers=[("Location", "/go")])
        if u.path == "/status":
            done = {}
            for book, s in jobs():
                k = os.path.relpath(book, os.path.expanduser("~/Desktop/GFV/Notes"))
                d = done.setdefault(k, [0, 0])
                d[1] += 1
                d[0] += os.path.exists(os.path.join(book, "illus", s["name"] + ".webp"))
            return self.send(200, json.dumps({"books": done, "stopped": state["stopped"]}), "application/json")
        self.send(404, "not found")

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        q = dict(urllib.parse.parse_qsl(u.query))
        book, name = q.get("book", ""), q.get("name", "")
        if u.path != "/store" or book not in BOOKS or not re.fullmatch(r"[a-z0-9_]+", name):
            return self.send(400, "bad request")
        data = base64.b64decode(self.rfile.read(int(self.headers["Content-Length"])))
        if len(data) < 20000:
            state["stopped"] = f"{name}: image only {len(data)} bytes"
            return self.send(400, "STOPPED too small")
        dup = duplicate_of(book, data)
        if dup:   # the page grabbed an old image instead of the new one: stop rather than save it
            state["stopped"] = f"{name}: same picture as {dup}"
            log("DUP " + state["stopped"])
            return self.send(409, "STOPPED duplicate of " + dup)
        open(os.path.join(book, "illus", name + ".webp"), "wb").write(data)
        if q.get("chat", "").startswith("/app/"):
            state["chat"] = q["chat"]
        log(f"saved {name} {len(data)} bytes")
        self.send(200, f"SAVED {name} {len(data)}")


if __name__ == "__main__":
    log("start " + " ".join(BOOKS))
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
