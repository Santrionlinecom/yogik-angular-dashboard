"""Contoh backend Flask untuk dasbor Gudang Contoh (TIDAK di-deploy; hanya contoh).

Bentuk endpoint dan JSON-nya sama dengan mock interceptor di
src/app/core/mock-api.interceptor.ts, jadi frontend Angular cukup diarahkan ke sini:

    # src/environments/environment.ts
    apiUrl: 'http://localhost:5000/api', useMockApi: false

Jalankan:
    python -m venv .venv && . .venv/bin/activate
    pip install -r flask_example/requirements.txt
    flask --app flask_example/app.py run --port 5000

Catatan produksi: ganti penyimpanan di memori dengan database, ambil SECRET_KEY dari
variabel lingkungan, pakai PyJWT / flask-jwt-extended, dan batasi CORS ke domain frontend Anda.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import random
import time
from datetime import date
from functools import wraps

from flask import Flask, Response, g, jsonify, request, stream_with_context
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.config["SECRET_KEY"] = "ganti-dengan-rahasia-acak"  # pakai variabel lingkungan di produksi
ALLOWED_ORIGIN = "http://localhost:4200"
TOKEN_MAX_AGE = 8 * 3600


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def jwt_encode(claims: dict) -> str:
    """JWT HS256 minimal (stdlib saja). Di produksi lebih baik pakai PyJWT / flask-jwt-extended."""
    head = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    body = _b64(json.dumps({**claims, "exp": int(time.time()) + TOKEN_MAX_AGE}).encode())
    sig = hmac.new(app.config["SECRET_KEY"].encode(), f"{head}.{body}".encode(), hashlib.sha256).digest()
    return f"{head}.{body}.{_b64(sig)}"


def jwt_decode(token: str):
    try:
        head, body, sig = token.split(".")
        expected = hmac.new(app.config["SECRET_KEY"].encode(), f"{head}.{body}".encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(_b64(expected), sig):
            return None
        claims = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
        return claims if claims.get("exp", 0) > time.time() else None
    except (ValueError, json.JSONDecodeError):
        return None

USERS = [
    {"id": 1, "name": "Admin Demo", "email": "admin@contoh.test", "role": "admin", "active": True, "created_at": "2026-01-05"},
    {"id": 2, "name": "Pemantau Demo", "email": "pemantau@contoh.test", "role": "viewer", "active": True, "created_at": "2026-02-11"},
    {"id": 3, "name": "Operator Rak A", "email": "rak-a@contoh.test", "role": "operator", "active": True, "created_at": "2026-03-02"},
]
PASSWORDS = {u["email"]: generate_password_hash("demo123") for u in USERS[:2]}
ROLES = {"admin", "operator", "viewer"}
SHIPMENTS = [
    {"code": f"GC-{24001 + i}", "destination": random.choice(["Malang", "Surabaya", "Batu", "Kediri"]),
     "category": random.choice(["Kemasan", "Suku cadang", "Alat tulis"]), "qty": random.randint(5, 240),
     "status": random.choice(["Diproses", "Dikirim", "Selesai", "Tertunda"]), "date": date.today().isoformat()}
    for i in range(40)
]


@app.after_request
def cors(resp: Response) -> Response:
    resp.headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN
    resp.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
    resp.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
    return resp


def error(message: str, status: int):
    return jsonify({"error": message}), status


def public_user(u: dict) -> dict:
    return {k: u[k] for k in ("id", "name", "email", "role")}


def current_claims():
    """Token dari header Authorization: Bearer ..., atau ?token= (untuk EventSource/SSE)."""
    raw = request.headers.get("Authorization", "").removeprefix("Bearer ").strip() or request.args.get("token", "")
    return jwt_decode(raw) if raw else None


def jwt_required(admin: bool = False):
    def deco(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if request.method == "OPTIONS":
                return "", 204
            claims = current_claims()
            if not claims:
                return error("Token tidak ada atau kedaluwarsa.", 401)
            if admin and claims["role"] != "admin":
                return error("Hanya admin yang boleh mengubah pengguna.", 403)
            g.claims = claims
            return fn(*args, **kwargs)
        return wrapper
    return deco


@app.post("/api/login")
def login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email", "")).strip().lower()
    user = next((u for u in USERS if u["email"] == email), None)
    if not user or email not in PASSWORDS or not check_password_hash(PASSWORDS[email], str(body.get("password", ""))):
        return error("Email atau kata sandi salah.", 401)
    if not user["active"]:
        return error("Akun ini dinonaktifkan.", 403)
    token = jwt_encode({"sub": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]})
    return jsonify({"access_token": token, "token_type": "bearer", "user": public_user(user)})


@app.get("/api/users")
@jwt_required()
def list_users():
    return jsonify({"items": USERS, "total": len(USERS)})


@app.post("/api/users")
@jwt_required(admin=True)
def create_user():
    body = request.get_json(silent=True) or {}
    name, email = str(body.get("name", "")).strip(), str(body.get("email", "")).strip().lower()
    role = body.get("role", "viewer")
    if len(name) < 3 or "@" not in email or role not in ROLES:
        return error("Nama, email, atau peran tidak valid.", 422)
    if any(u["email"] == email for u in USERS):
        return error("Email sudah terdaftar.", 409)
    user = {"id": max(u["id"] for u in USERS) + 1, "name": name, "email": email, "role": role,
            "active": True, "created_at": date.today().isoformat()}
    USERS.append(user)
    return jsonify(user), 201


@app.patch("/api/users/<int:user_id>")
@jwt_required(admin=True)
def update_user(user_id: int):
    user = next((u for u in USERS if u["id"] == user_id), None)
    if not user:
        return error("Pengguna tidak ditemukan.", 404)
    if user_id == g.claims["sub"]:
        return error("Tidak bisa mengubah akun sendiri.", 400)
    body = request.get_json(silent=True) or {}
    if body.get("role") in ROLES:
        user["role"] = body["role"]
    if isinstance(body.get("active"), bool):
        user["active"] = body["active"]
    return jsonify(user)


@app.get("/api/metrics")
@jwt_required()
def metrics():
    now = int(time.time() * 1000)
    series, v = [], 52
    for i in range(29, -1, -1):
        v = max(20, min(90, v + random.randint(-7, 7)))
        series.append({"t": now - i * 2000, "value": v})
    count = lambda s: sum(1 for x in SHIPMENTS if x["status"] == s)  # noqa: E731
    kpis = [
        {"key": "per_minute", "label": "Laju pesanan", "value": v, "unit": "/menit", "delta": 4.2},
        {"key": "in_process", "label": "Sedang diproses", "value": count("Diproses"), "unit": "kiriman", "delta": -2.1},
        {"key": "delayed", "label": "Tertunda", "value": count("Tertunda"), "unit": "kiriman", "delta": 1.3},
        {"key": "on_time", "label": "Tepat waktu", "value": 96.4, "unit": "%", "delta": 0.8},
    ]
    return jsonify({"kpis": kpis, "series": series})


@app.get("/api/shipments")
@jwt_required()
def shipments():
    return jsonify({"items": SHIPMENTS, "total": len(SHIPMENTS)})


STOCK = [
    {"sku": "KMS-0412", "name": "Kardus 40x30x30 cm", "location": "Rak A-03-2", "onHand": 38, "min": 120, "unit": "lembar"},
    {"sku": "ATK-1180", "name": "Label termal 100x150", "location": "Rak C-01-4", "onHand": 6, "min": 20, "unit": "rol"},
    {"sku": "SCD-2207", "name": "Bantalan rem motor", "location": "Rak D-07-1", "onHand": 14, "min": 25, "unit": "set"},
    {"sku": "BRS-0033", "name": "Cairan pembersih lantai 5 L", "location": "Rak F-02-3", "onHand": 9, "min": 12, "unit": "jeriken"},
    {"sku": "ELK-3051", "name": "Baterai AA isi 4", "location": "Rak B-05-2", "onHand": 64, "min": 60, "unit": "pak"},
    {"sku": "KMS-0415", "name": "Lakban cokelat 48 mm", "location": "Rak A-03-4", "onHand": 210, "min": 100, "unit": "rol"},
]


@app.get("/api/stock")
@jwt_required()
def stock():
    return jsonify({"items": STOCK, "total": len(STOCK)})


@app.get("/api/stream")
@jwt_required()
def stream():
    """Server-Sent Events: satu titik data tiap 1,5 detik. Frontend memakai EventSource."""
    def events():
        v = 52
        while True:
            v = max(20, min(90, v + random.randint(-7, 7)))
            yield f"data: {json.dumps({'t': int(time.time() * 1000), 'value': v})}\n\n"
            time.sleep(1.5)

    return Response(stream_with_context(events()), mimetype="text/event-stream",
                    headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


if __name__ == "__main__":
    app.run(port=5000, debug=True, threaded=True)
