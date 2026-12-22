import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import TimestampMixin, utcnow, value_enum


class Difficulty(str, enum.Enum):
    EASY = "easy"  # laka
    MEDIUM = "medium"  # srednja
    HARD = "hard"  # zahtevna


class Trail(TimestampMixin, db.Model):
    __tablename__ = "trails"

    id: Mapped[int] = mapped_column(primary_key=True)
    author_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)

    name: Mapped[str] = mapped_column(String(200))
    mountain_range: Mapped[str] = mapped_column(String(100), index=True)
    trail_type: Mapped[str] = mapped_column(String(50))
    length_km: Mapped[float] = mapped_column(Float)
    elevation_gain_m: Mapped[int] = mapped_column(Integer)
    highest_point_m: Mapped[int] = mapped_column(Integer)
    peak_lat: Mapped[float] = mapped_column(Float)
    peak_lon: Mapped[float] = mapped_column(Float)
    recommended_season: Mapped[str] = mapped_column(String(50))
    recommended_start_time: Mapped[str] = mapped_column(String(50))
    estimated_duration_min: Mapped[int] = mapped_column(Integer)
    difficulty: Mapped[Difficulty] = mapped_column(value_enum(Difficulty, "difficulty"))
    recommended_group_size: Mapped[int] = mapped_column(Integer)
    equipment: Mapped[str] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(500))

    # Dodatne oznake
    is_marked: Mapped[bool] = mapped_column(Boolean, default=False)
    has_water_source: Mapped[bool] = mapped_column(Boolean, default=False)
    has_mountain_hut: Mapped[bool] = mapped_column(Boolean, default=False)
    kid_friendly: Mapped[bool] = mapped_column(Boolean, default=False)
    pets_allowed: Mapped[bool] = mapped_column(Boolean, default=False)

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow
    )

    author = relationship("User", back_populates="trails")
    # passive_deletes: brisanje zavisnih redova prepusta se ON DELETE CASCADE u bazi
    steps = relationship(
        "TrailStep",
        back_populates="trail",
        order_by="TrailStep.position",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    hikes = relationship(
        "Hike", back_populates="trail", cascade="all, delete-orphan", passive_deletes=True
    )
    comments = relationship(
        "Comment",
        back_populates="trail",
        order_by="Comment.created_at.desc()",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )
    ratings = relationship("Rating", cascade="all, delete-orphan", passive_deletes=True)
    favorites = relationship("Favorite", cascade="all, delete-orphan", passive_deletes=True)
    followers = relationship("Follow", cascade="all, delete-orphan", passive_deletes=True)


class TrailStep(db.Model):
    """Opis rute po deonicama."""

    __tablename__ = "trail_steps"

    id: Mapped[int] = mapped_column(primary_key=True)
    trail_id: Mapped[int] = mapped_column(ForeignKey("trails.id", ondelete="CASCADE"), index=True)
    position: Mapped[int] = mapped_column(Integer)
    description: Mapped[str] = mapped_column(Text)

    trail = relationship("Trail", back_populates="steps")
