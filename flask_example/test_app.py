"""Uji cepat contoh Flask: python -m pytest flask_example (atau python flask_example/test_app.py)."""
from app import app


def test_flow():
    c = app.test_client()
    assert c.get("/api/users").status_code == 401
    r = c.post("/api/login", json={"email": "admin@contoh.test", "password": "demo123"})
    assert r.status_code == 200
    token = r.get_json()["access_token"]
    assert len(token.split(".")) == 3  # JWT: header.payload.signature
    assert c.get("/api/users", headers={"Authorization": "Bearer " + token[:-2] + "xx"}).status_code == 401
    h = {"Authorization": "Bearer " + token}
    assert c.get("/api/users", headers=h).get_json()["total"] >= 3
    assert len(c.get("/api/metrics", headers=h).get_json()["series"]) == 30
    assert c.get("/api/stock").status_code == 401
    assert c.get("/api/stock", headers=h).get_json()["items"][0]["sku"] == "KMS-0412"
    new = c.post("/api/users", headers=h, json={"name": "Petugas Baru", "email": "baru@contoh.test", "role": "operator"})
    assert new.status_code == 201
    assert c.post("/api/users", headers=h, json={"name": "Petugas Baru", "email": "baru@contoh.test"}).status_code == 409
    uid = new.get_json()["id"]
    assert c.patch(f"/api/users/{uid}", headers=h, json={"active": False}).get_json()["active"] is False
    viewer = c.post("/api/login", json={"email": "pemantau@contoh.test", "password": "demo123"}).get_json()
    vh = {"Authorization": "Bearer " + viewer["access_token"]}
    assert c.post("/api/users", headers=vh, json={"name": "X Y Z", "email": "x@contoh.test"}).status_code == 403


if __name__ == "__main__":
    test_flow()
    print("OK")
