"""Local helper for an AIRA picture run: feeds jobs and the driver to the AIRA page, saves finished images.

The driver runs inside the signed-in AIRA page (http://localhost:8000) and talks to this helper over CORS.

GET  /driver.js              -> driver.js (the page evals it)
GET  /jobs                   -> jobs still without OUT/<name>.webp
GET  /status                 -> {"jobs", "saved", "failed_log_lines"}
POST /result {name,url,desc} -> download the signed image URL, convert to 1024px webp, save OUT/<name>.webp
POST /fail   {name,reason}   -> log only

Usage: python3 tools/aira_images/helper.py <jobs.json> <out_dir> [port=8790]   (run in background)
Log: <out_dir>/log.jsonl, one line per result or failure.
"""
import json, os, subprocess, sys, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

JOBS, OUT = sys.argv[1], sys.argv[2]
PORT = int(sys.argv[3]) if len(sys.argv) > 3 else 8790
DRIVER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "driver.js")
LOG = os.path.join(OUT, "log.jsonl")
os.makedirs(OUT, exist_ok=True)


def log(entry):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def pending():
    return [j for j in json.load(open(JOBS, encoding="utf-8")) if not os.path.exists(os.path.join(OUT, j["name"] + ".webp"))]


class Handler(BaseHTTPRequestHandler):
    def reply(self, code, body=b"", ctype="application/json"):
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "content-type")
        self.send_header("Content-Type", ctype)
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.reply(204)

    def do_GET(self):
        if self.path == "/driver.js":
            self.reply(200, open(DRIVER, "rb").read(), "text/javascript")
        elif self.path == "/status":
            saved = sum(1 for f in os.listdir(OUT) if f.endswith(".webp"))
            fails = sum(1 for l in open(LOG) if '"ok": false' in l) if os.path.exists(LOG) else 0
            self.reply(200, json.dumps({"jobs_left": len(pending()), "saved": saved, "failed_log_lines": fails}).encode())
        else:
            self.reply(200, json.dumps(pending(), ensure_ascii=False).encode())

    def do_POST(self):
        data = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        name = os.path.basename(data["name"])
        if self.path != "/result":
            log({"name": name, "ok": False, "reason": data.get("reason", "")})
            return self.reply(200, b'{"ok":true}')
        raw = os.path.join(OUT, name + ".src")
        try:
            urllib.request.urlretrieve(data["url"], raw)
            subprocess.run(["cwebp", "-quiet", "-q", "82", "-resize", "1024", "0", raw,
                            "-o", os.path.join(OUT, name + ".webp")], check=True)
            os.remove(raw)
            log({"name": name, "ok": True, "desc": data.get("desc", "")})
            self.reply(200, b'{"ok":true}')
        except Exception as e:  # report to the page; it logs the job as failed
            log({"name": name, "ok": False, "reason": f"save: {e}"})
            self.reply(500, json.dumps({"ok": False, "err": str(e)}).encode())

    def log_message(self, *args):
        pass


ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
