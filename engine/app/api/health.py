from flask import Blueprint, jsonify
from sqlalchemy import text

from ..extensions import db, redis_client

bp = Blueprint("health", __name__)


@bp.get("/health")
def health():
    status = {"database": "ok", "redis": "ok"}
    try:
        db.session.execute(text("SELECT 1"))
    except Exception:  # noqa: BLE001
        status["database"] = "down"
    try:
        redis_client.ping()
    except Exception:  # noqa: BLE001
        status["redis"] = "down"
    code = 200 if all(v == "ok" for v in status.values()) else 503
    return jsonify(status), code
