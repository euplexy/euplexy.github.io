"""Index local catalogue photos with the same grayscale MobileNet used in the browser.

Run from the repository with Python and Microsoft Edge installed. No customer images
are involved. The temporary server listens only on localhost.
"""
import json
import os
from urllib.parse import quote
from pathlib import Path
import subprocess
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "public" / "object-embeddings.json"
prefix = os.environ.get("PHOTO_PREFIX", "")
vectors = json.loads(OUTPUT.read_text()) if prefix else {}
finished = threading.Event()
failure = []


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, *_):
        pass

    def do_POST(self):
        if self.path != "/__index/report":
            self.send_error(404)
            return
        size = int(self.headers.get("Content-Length", 0))
        if size > 2_000_000:
            self.send_error(413)
            return
        data = json.loads(self.rfile.read(size))
        if "batch" in data:
            vectors.update(data["batch"])
            OUTPUT.write_text(json.dumps(vectors, separators=(",", ":")), encoding="utf8")
            print("Indexed", data.get("count"), flush=True)
        if "warning" in data:
            print(data["warning"], flush=True)
        if "error" in data:
            failure.append(data["error"])
            finished.set()
        if data.get("done"):
            finished.set()
        self.send_response(200)
        self.end_headers()


if __name__ == "__main__":
    edge = Path(os.environ["ProgramFiles(x86)"]) / "Microsoft/Edge/Application/msedge.exe"
    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory() as profile:
        browser = subprocess.Popen([
            str(edge), "--headless=new", "--no-first-run", "--no-default-browser-check",
            "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
            "--user-data-dir=" + profile,
            f"http://127.0.0.1:{server.server_port}/tools/index-object-photos.html?prefix={quote(prefix)}"
        ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            if not finished.wait(1800):
                raise RuntimeError("Indexing timed out")
            if failure:
                raise RuntimeError(failure[0])
        finally:
            browser.terminate()
            server.shutdown()
