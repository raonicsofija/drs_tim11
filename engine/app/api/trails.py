from flask import Blueprint, abort, jsonify, request
from sqlalchemy import select

from ..extensions import db
from ..models import Comment, Difficulty, Favorite, Rating, Trail
from ..schemas.trails import TRAIL_TYPES, CommentSchema, RatingSchema, TrailSchema
from ..security import auth_required, current_user, optional_user
from ..services import trail_service
from ..services.email_queue import enqueue_email

bp = Blueprint("trails", __name__)

MAX_PAGE_SIZE = 50


def _get_trail_or_404(trail_id: int) -> Trail:
    trail = db.session.get(Trail, trail_id)
    if trail is None:
        abort(404, description="Staza ne postoji.")
    return trail


@bp.get("")
def list_trails():
    args = request.args
    difficulty = args.get("difficulty") or None
    trail_type = args.get("trailType") or None
    if difficulty and difficulty not in {d.value for d in Difficulty}:
        return jsonify(message="Nepoznata tezina."), 400
    if trail_type and trail_type not in TRAIL_TYPES:
        return jsonify(message="Nepoznat tip staze."), 400

    filters = {
        "q": args.get("q", "").strip() or None,
        "mountain_range": args.get("mountainRange") or None,
        "difficulty": difficulty,
        "trail_type": trail_type,
        "author_id": args.get("authorId", type=int),
    }
    page = max(args.get("page", 1, type=int), 1)
    page_size = min(max(args.get("pageSize", 12, type=int), 1), MAX_PAGE_SIZE)
    sort = args.get("sort", "newest")
    return jsonify(trail_service.list_trails(filters, page, page_size, sort))


@bp.get("/meta")
def meta():
    """Vrednosti za filtere i formu."""
    return jsonify(
        mountainRanges=trail_service.mountain_ranges(),
        trailTypes=TRAIL_TYPES,
        difficulties=[d.value for d in Difficulty],
    )


@bp.get("/<int:trail_id>")
def get_trail(trail_id: int):
    trail = _get_trail_or_404(trail_id)
    return jsonify(trail_service.trail_detail(trail, optional_user()))


@bp.post("")
@auth_required("author")
def create_trail():
    data = TrailSchema().load(request.get_json(silent=True) or {})
    trail = Trail(author_id=current_user().id)
    trail_service.apply_trail_data(trail, data)
    db.session.add(trail)
    db.session.commit()
    return jsonify(trail_service.trail_detail(trail, current_user())), 201


@bp.put("/<int:trail_id>")
@auth_required()
def update_trail(trail_id: int):
    trail = _get_trail_or_404(trail_id)
    if trail.author_id != current_user().id:
        return jsonify(message="Samo autor staze moze da je izmeni."), 403
    data = TrailSchema().load(request.get_json(silent=True) or {})
    trail_service.apply_trail_data(trail, data)
    db.session.commit()
    return jsonify(trail_service.trail_detail(trail, current_user()))


@bp.delete("/<int:trail_id>")
@auth_required()
def delete_trail(trail_id: int):
    trail = _get_trail_or_404(trail_id)
    if trail.author_id != current_user().id:
        return jsonify(message="Samo autor staze moze da je obrise."), 403
    db.session.delete(trail)
    db.session.commit()
    return "", 204
