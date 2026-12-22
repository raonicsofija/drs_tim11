import enum
from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import TimestampMixin, value_enum


class WeatherCondition(str, enum.Enum):
    SUNNY = "sunny"
    CLOUDY = "cloudy"
    RAIN = "rain"
    SNOW = "snow"
    FOG = "fog"


class Hike(TimestampMixin, db.Model):
    """Zapis u dnevniku prelazaka."""

    __tablename__ = "hikes"

    id: Mapped[int] = mapped_column(primary_key=True)
    trail_id: Mapped[int] = mapped_column(ForeignKey("trails.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    hiked_on: Mapped[date] = mapped_column(Date)
    duration_min: Mapped[int] = mapped_column(Integer)
    distance_km: Mapped[float] = mapped_column(Float)
    weather: Mapped[WeatherCondition] = mapped_column(value_enum(WeatherCondition, "weather"))
    image_url: Mapped[str | None] = mapped_column(String(500))

    trail = relationship("Trail", back_populates="hikes")
    user = relationship("User")
