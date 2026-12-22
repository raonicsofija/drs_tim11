"""Otpremanje slika (profil, staza, komentar). Klijent prvo otpremi sliku,
pa dobijeni URL salje uz ostale podatke."""

import os
from uuid import uuid4

from flask import Blueprint, current_app, jsonify, request, send_from_directory

from ..security import auth_required

bp = Blueprint("uploads", __name__)
files_bp = Blueprint("files", __name__)

# Prepoznavanje formata po prvim bajtovima, da se ne bi verovalo samo ekstenziji
_SIGNATURES = {
    "png": lambda h: h.startswith(b"\x89PNG\r\n\x1a\n"),
    "jpg": lambda h: h.startswith(b"\xff\xd8\xff"),
    "gif": lambda h: h[:6] in (b"GIF87a", b"GIF89a"),
    "webp": lambda h: h[:4] == b"RIFF" and h[8:12] == b"WEBP",
}


def _detect_image(head: bytes) -> str | None:
    return next((ext for ext, check in _SIGNATURES.items() if check(head)), None)


@bp.post("/uploads")
@auth_required()
def upload_image():
    file = request.files.get("file")
    if file is None or not file.filename:
        return jsonify(message="Fajl nije poslat."), 400

    head = file.stream.read(16)
    file.stream.seek(0)
    ext = _detect_image(head)
    if ext is None:
        return jsonify(message="Dozvoljene su samo slike (PNG, JPG, GIF, WEBP)."), 400

    name = f"{uuid4().hex}.{ext}"
    file.save(os.path.join(current_app.config["UPLOAD_DIR"], name))
    return jsonify(url=f"/uploads/{name}"), 201


@files_bp.get("/uploads/<path:name>")
def serve_upload(name: str):
    return send_from_directory(current_app.config["UPLOAD_DIR"], name, max_age=86400)
