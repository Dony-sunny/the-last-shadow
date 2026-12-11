"""Serve the game and one household's Nizhal on localhost or a private IPv4 address."""
import argparse
import contextlib
import hmac
import ipaddress
import json
import mimetypes
import secrets
import sqlite3
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
GAME = ROOT / "the-last-shadow"
FILES = {p.name for p in GAME.iterdir() if p.suffix in {".html", ".css", ".js", ".png", ".svg"}}
MOODS = {
    "play": "happy", "comfort": "happy", "break": "happy",
    "reminder": "angry", "notes": "sad", "checkmark": "surprised", "wave": "happy",
}


class Household:
    def __init__(self, directory):
        directory.mkdir(parents=True, exist_ok=True)
        self.path = directory / "household.sqlite"
        with contextlib.closing(sqlite3.connect(self.path)) as db, db:
            db.execute("CREATE TABLE IF NOT EXISTS household (id INTEGER PRIMARY KEY, code TEXT, pet_id TEXT)")
            db.execute("CREATE TABLE IF NOT EXISTS actions (version INTEGER PRIMARY KEY, action_id TEXT UNIQUE, kind TEXT)")
            db.execute("INSERT OR IGNORE INTO household VALUES (1, ?, ?)", (secrets.token_urlsafe(18), uuid.uuid4().hex))
            self.code, self.pet_id = db.execute("SELECT code, pet_id FROM household WHERE id=1").fetchone()

    def state(self, action=None):
        with contextlib.closing(sqlite3.connect(self.path, timeout=10)) as db, db:
            if action:
                db.execute("BEGIN IMMEDIATE")
                action_id, kind = action
                previous = db.execute("SELECT kind FROM actions WHERE action_id=?", (action_id,)).fetchone()
                if previous and previous[0] != kind:
                    raise ValueError("Action ID already belongs to a different action")
                if not previous:
                    db.execute("INSERT INTO actions(action_id, kind) VALUES (?, ?)", action)
            row = db.execute("SELECT version, kind FROM actions ORDER BY version DESC LIMIT 1").fetchone()
            version, kind = row or (0, None)
            return dict(petId=self.pet_id, version=version, mood=MOODS.get(kind, "surprised"), lastAction=kind)


class GameRequest(BaseHTTPRequestHandler):
    def reply(self, status, payload, content_type="application/json"):
        if content_type == "application/json":
            payload = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(payload)

    def authorized(self):
        expected = "Bearer " + self.server.household.code
        if hmac.compare_digest(self.headers.get("Authorization", "").encode(), expected.encode()):
            return True
        self.reply(401, {"error": "Check the household code."})
        return False

    def do_GET(self):
        route = urlsplit(self.path).path
        if route == "/api/pet":
            if self.authorized():
                self.reply(200, self.server.household.state())
            return
        name = "index.html" if route == "/" else route[1:]
        if name not in FILES:
            self.reply(404, {"error": "Unknown path"})
            return
        body = (GAME / name).read_bytes()
        if name.endswith(".html"):
            body = body.replace(b"<head>", b'<head><meta name="household-service" content="enabled">', 1)
        self.reply(200, body, mimetypes.guess_type(name)[0] or "application/octet-stream")

    def do_POST(self):
        if urlsplit(self.path).path != "/api/pet/actions":
            self.reply(404, {"error": "Unknown path"})
            return
        if not self.authorized():
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 1024:
                raise ValueError
            action = json.loads(self.rfile.read(length))
            action_id = uuid.UUID(action["id"]).hex
            kind = action["kind"]
            if kind not in MOODS:
                raise ValueError
        except (TypeError, ValueError, AttributeError, KeyError):
            self.reply(400, {"error": "Invalid care action"})
            return
        try:
            self.reply(200, self.server.household.state((action_id, kind)))
        except ValueError as error:
            self.reply(409, {"error": str(error)})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bind", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8766)
    parser.add_argument("--data-dir", type=Path, default=ROOT / ".nizhal-data")
    parser.add_argument("--show-code", action="store_true", help="Show this household's pairing code and exit")
    args = parser.parse_args()
    address = ipaddress.IPv4Address(args.bind)
    local_ranges = ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8")
    if not any(address in ipaddress.ip_network(block) for block in local_ranges):
        parser.error("Choose a loopback or private LAN IPv4 address")
    household = Household(args.data_dir)
    print("Household code:", household.code, flush=True)
    if not args.show_code:
        with ThreadingHTTPServer((str(address), args.port), GameRequest) as server:
            server.household = household
            print(f"Open http://{address}:{server.server_port}/ on each device.", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
