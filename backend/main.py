"""Nigerian Dish Recognizer API. Start with:

    .venv\\Scripts\\python -m uvicorn backend.main:app --reload --port 8000
"""
import logging
import os
import time

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from . import model as m

MAX_BYTES = 5 * 1024 * 1024
ALLOWED = {"image/jpeg", "image/png", "image/webp"}

log = logging.getLogger("uvicorn.error")
app = FastAPI(title="Nigerian Dish Recognizer")

# In development the website is proxied through Vite, so no browser check applies. Once the
# site is hosted somewhere else (Vercel), its address must be listed in ALLOWED_ORIGINS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "*").split(",")],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
MODEL, LABELS, INFO = m.load()


@app.get("/api/health")
def health():
    return {"status": "ok", "model": INFO.get("model", "unknown"), "classes": len(LABELS)}


@app.get("/api/dishes")
def dishes():
    """Everything the site shows about a dish once it has been recognised."""
    return {"dishes": {d["id"]: d for d in LABELS}}


@app.get("/api/classes")
def classes():
    return {"classes": LABELS}


@app.post("/api/predict")
async def predict(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Only JPEG, PNG or WebP images are supported.")
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "Image is too large (max 5 MB).")
    try:
        array = m.prepare(data)
    except Exception:
        raise HTTPException(400, "That file is not a readable image.")

    start = time.perf_counter()
    try:
        ranked = m.predict(MODEL, LABELS, array)
    except Exception:
        log.exception("prediction failed")
        raise HTTPException(500, "Could not process that image.")

    best = ranked[0]
    return {
        "dish": best["name"],
        "id": best["id"],
        "confidence": best["confidence"],
        "certain": best["confidence"] >= m.THRESHOLD,
        "top3": ranked[:3],
        "ms": round((time.perf_counter() - start) * 1000),
    }
