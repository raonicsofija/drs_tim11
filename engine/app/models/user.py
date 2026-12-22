import enum
from datetime import date

from sqlalchemy import Date, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from .base import TimestampMixin, value_enum


class Role(str, enum.Enum):
    HIKER = "hiker"  # planinar (citalac)
    AUTHOR = "author"
    ADMIN = "admin"


class Gender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class User(TimestampMixin, db.Model):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    first_name: Mapped[str] = mapped_column(String(80))
    last_name: Mapped[str] = mapped_column(String(80))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    birth_date: Mapped[date] = mapped_column(Date)
    gender: Mapped[Gender] = mapped_column(value_enum(Gender, "gender"))
    country: Mapped[str] = mapped_column(String(80))
    street: Mapped[str] = mapped_column(String(120))
    street_number: Mapped[str] = mapped_column(String(20))
    role: Mapped[Role] = mapped_column(value_enum(Role, "role"), default=Role.HIKER)
    profile_image_url: Mapped[str | None] = mapped_column(String(500))

    trails = relationship(
        "Trail", back_populates="author", cascade="all, delete-orphan", passive_deletes=True
    )

    def public_dict(self) -> dict:
        """Osnovni podaci koji se prikazuju drugim korisnicima."""
        return {
            "id": self.id,
            "firstName": self.first_name,
            "lastName": self.last_name,
            "profileImageUrl": self.profile_image_url,
        }

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "firstName": self.first_name,
            "lastName": self.last_name,
            "email": self.email,
            "birthDate": self.birth_date.isoformat(),
            "gender": self.gender.value,
            "country": self.country,
            "street": self.street,
            "streetNumber": self.street_number,
            "role": self.role.value,
            "profileImageUrl": self.profile_image_url,
            "createdAt": self.created_at.isoformat(),
        }
