from sqlalchemy import Select, and_, func, select
from sqlalchemy.orm import joinedload

from ..extensions import db
from ..models import Difficulty, Favorite, Rating, Trail, TrailStep, User

# Kolone koje se direktno kopiraju iz validiranih podataka u model
_SCALAR_FIELDS = (
    "name",
    "mountain_range",
    "trail_type",
    "length_km",
    "elevation_gain_m",
    "highest_point_m",
    "peak_lat",
    "peak_lon",
    "recommended_season",
    "recommended_start_time",
    "estimated_duration_min",
    "recommended_group_size",
    "equipment",
    "image_url",
    "is_marked",
    "has_water_source",
    "has_mountain_hut",
    "kid_friendly",
    "pets_allowed",
)


def apply_trail_data(trail: Trail, data: dict) -> None:
    for field in _SCALAR_FIELDS:
        setattr(trail, field, data[field])
    trail.difficulty = Difficulty(data["difficulty"])
    trail.steps = [TrailStep(position=i, description=s) for i, s in enumerate(data["steps"], 1)]


def _rating_stats():
    return (
        select(
            Rating.trail_id.label("trail_id"),
            func.avg(Rating.value).label("avg_rating"),
            func.count(Rating.value).label("rating_count"),
        )
        .group_by(Rating.trail_id)
        .subquery()
    )


def _apply_filters(stmt: Select, filters: dict) -> Select:
    if q := filters.get("q"):
        stmt = stmt.where(Trail.name.ilike(f"%{q}%"))
    if mr := filters.get("mountain_range"):
        stmt = stmt.where(Trail.mountain_range == mr)
    if diff := filters.get("difficulty"):
        stmt = stmt.where(Trail.difficulty == Difficulty(diff))
    if tt := filters.get("trail_type"):
        stmt = stmt.where(Trail.trail_type == tt)
    if author_id := filters.get("author_id"):
        stmt = stmt.where(Trail.author_id == author_id)
    if fav_user := filters.get("favorites_of"):
        stmt = stmt.join(
            Favorite, and_(Favorite.trail_id == Trail.id, Favorite.user_id == fav_user)
        )
    return stmt


def list_trails(filters: dict, page: int, page_size: int, sort: str) -> dict:
    stats = _rating_stats()
    avg = func.coalesce(stats.c.avg_rating, 0)
    cnt = func.coalesce(stats.c.rating_count, 0)

    total = db.session.scalar(
        _apply_filters(select(func.count(Trail.id)).select_from(Trail), filters)
    )

    stmt = (
        _apply_filters(select(Trail, avg, cnt), filters)
        .outerjoin(stats, stats.c.trail_id == Trail.id)
        .options(joinedload(Trail.author))
    )
    if sort == "rating":
        stmt = stmt.order_by(avg.desc(), cnt.desc(), Trail.id.desc())
    else:
        stmt = stmt.order_by(Trail.created_at.desc(), Trail.id.desc())

    rows = db.session.execute(stmt.limit(page_size).offset((page - 1) * page_size)).all()
    return {
        "items": [trail_summary(t, a, c) for t, a, c in rows],
        "total": total,
        "page": page,
        "pageSize": page_size,
        "pages": max(1, -(-total // page_size)),
    }


def mountain_ranges() -> list[str]:
    return list(
        db.session.scalars(select(Trail.mountain_range).distinct().order_by(Trail.mountain_range))
    )


def trail_summary(t: Trail, avg_rating, rating_count) -> dict:
    return {
        "id": t.id,
        "name": t.name,
        "mountainRange": t.mountain_range,
        "trailType": t.trail_type,
        "difficulty": t.difficulty.value,
        "lengthKm": t.length_km,
        "elevationGainM": t.elevation_gain_m,
        "highestPointM": t.highest_point_m,
        "estimatedDurationMin": t.estimated_duration_min,
        "imageUrl": t.image_url,
        "isMarked": t.is_marked,
        "hasWaterSource": t.has_water_source,
        "hasMountainHut": t.has_mountain_hut,
        "kidFriendly": t.kid_friendly,
        "petsAllowed": t.pets_allowed,
        "author": t.author.public_dict(),
        "averageRating": round(float(avg_rating or 0), 2),
        "ratingCount": int(rating_count or 0),
        "createdAt": t.created_at.isoformat(),
    }


def trail_detail(t: Trail, viewer: User | None) -> dict:
    avg, cnt = db.session.execute(
        select(func.avg(Rating.value), func.count(Rating.value)).where(Rating.trail_id == t.id)
    ).one()
    favorite_count = db.session.scalar(
        select(func.count()).select_from(Favorite).where(Favorite.trail_id == t.id)
    )

    user_rating = None
    is_favorite = False
    if viewer is not None:
        user_rating = db.session.scalar(
            select(Rating.value).where(Rating.trail_id == t.id, Rating.user_id == viewer.id)
        )
        is_favorite = db.session.get(Favorite, (viewer.id, t.id)) is not None

    return {
        **trail_summary(t, avg, cnt),
        "peakLat": t.peak_lat,
        "peakLon": t.peak_lon,
        "recommendedSeason": t.recommended_season,
        "recommendedStartTime": t.recommended_start_time,
        "recommendedGroupSize": t.recommended_group_size,
        "equipment": t.equipment,
        "steps": [s.description for s in t.steps],
        "updatedAt": t.updated_at.isoformat(),
        "favoriteCount": favorite_count,
        "userRating": user_rating,
        "isFavorite": is_favorite,
        "isOwner": viewer is not None and viewer.id == t.author_id,
    }
