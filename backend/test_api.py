"""Run with: .venv\\Scripts\\python -m pytest backend/test_api.py -q"""
from pathlib import Path

from fastapi.testclient import TestClient

from .main import app

client = TestClient(app)
SAMPLES = Path(__file__).parent.parent / "frontend" / "public" / "samples"


def test_health():
    body = client.get("/api/health").json()
    assert body["status"] == "ok" and body["classes"] == 9


def test_rejects_non_image():
    r = client.post("/api/predict", files={"file": ("notes.txt", b"hello", "text/plain")})
    assert r.status_code == 400


def test_recognises_sample_dishes():
    """The sample photos on the website should come back as the dish they show."""
    expected = {"jollof_rice.jpg": "Jollof rice", "akara.jpg": "Akara", "moi_moi.jpg": "Moi moi",
                "okra_soup.jpg": "Okra soup", "edikang_ikong.jpg": "Edikang Ikong"}
    hits = 0
    for name, dish in expected.items():
        path = SAMPLES / name
        r = client.post("/api/predict", files={"file": (path.name, path.read_bytes(), "image/jpeg")})
        assert r.status_code == 200
        body = r.json()
        assert len(body["top3"]) == 3
        assert [t["confidence"] for t in body["top3"]] == sorted((t["confidence"] for t in body["top3"]), reverse=True)
        hits += body["dish"] == dish and body["confidence"] > 0.5
    assert hits >= 4, f"only {hits}/5 sample photos recognised"
