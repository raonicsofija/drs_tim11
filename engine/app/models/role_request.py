import enum
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..extensions import db
from .base import TimestampMixin, value_enum


class RoleRequestStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class RoleRequest(TimestampMixin, db.Model):
    """Zahtev planinara da postane autor."""

    __tablename__ = "role_requests"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    status: Mapped[RoleRequestStatus] = mapped_column(
        value_enum(RoleRequestStatus, "role_request_status"), default=RoleRequestStatus.PENDING
    )
    rejection_reason: Mapped[str | None] = mapped_column(Text)
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    decided_by_id: Mapped[int | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"))

    user = relationship("User", foreign_keys=[user_id])

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "status": self.status.value,
            "rejectionReason": self.rejection_reason,
            "createdAt": self.created_at.isoformat(),
            "decidedAt": self.decided_at.isoformat() if self.decided_at else None,
            "user": {**self.user.public_dict(), "email": self.user.email},
        }
