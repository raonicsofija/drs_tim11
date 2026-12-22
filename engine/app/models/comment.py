from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import TimestampMixin


class Comment(TimestampMixin, db.Model):
    __tablename__ = "comments"

    id: Mapped[int] = mapped_column(primary_key=True)
    trail_id: Mapped[int] = mapped_column(ForeignKey("trails.id", ondelete="CASCADE"), index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    text: Mapped[str] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(String(500))

    trail = relationship("Trail", back_populates="comments")
    user = relationship("User")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "trailId": self.trail_id,
            "title": self.title,
            "text": self.text,
            "imageUrl": self.image_url,
            "createdAt": self.created_at.isoformat(),
            "user": self.user.public_dict(),
        }
