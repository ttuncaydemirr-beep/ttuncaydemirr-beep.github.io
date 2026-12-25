"""Static layout and declared HTTP resource regression; not a browser/UI test."""
from functools import partial
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.request import urlopen
import re
import struct

ROOT = Path(__file__).resolve().parents[1]


class AssetParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.assets = []
        self.icon = None

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "link" and values.get("rel") in ("stylesheet", "icon"):
            self.assets.append(values["href"])
            if values["rel"] == "icon":
                self.icon = values["href"]
        if tag == "script" and values.get("src"):
            self.assets.append(values["src"])


parser = AssetParser()
parser.feed((ROOT / "index.html").read_text())
assert parser.icon == "favicon.png"
png = (ROOT / parser.icon).read_bytes()
assert png[:8] == b"\x89PNG\r\n\x1a\n" and struct.unpack(">II", png[16:24]) == (32, 32)
parser.assets += re.findall(r"from\s+['\"]\./([^'\"]+)['\"]", (ROOT / "scene.js").read_text())


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
thread = Thread(target=server.serve_forever, daemon=True)
thread.start()
try:
    for path in ["index.html", *parser.assets]:
        assert (ROOT / path).is_file(), path
        with urlopen(f"http://127.0.0.1:{server.server_address[1]}/{path}", timeout=4) as response:
            assert response.status == 200 and response.read() == (ROOT / path).read_bytes()
            print("HTTP 200", path, response.headers.get_content_type())
finally:
    server.shutdown()
    server.server_close()
    thread.join()

css = (ROOT / "style.css").read_text()
mobile = css.split("@media(max-width:760px){", 1)[1].split("@media(prefers-reduced-motion", 1)[0]
for pattern in ("main{padding:10px;display:flex;flex-direction:column;gap:10px}",
                ".intro{order:1;", ".workspace{display:contents}",
                ".scene-card{order:0;width:100%}", ".detail{order:2}",
                "height:clamp(300px,64svh,620px)"):
    assert pattern in mobile, pattern
assert css.count("{") == css.count("}")
print("PASS: mobile layout source and explicit favicon; actual browser layout not tested.")
