from datetime import date

from marshmallow import Schema, ValidationError, fields, validate, validates, validates_schema

from ..models import Gender
from .common import image_url_field

PASSWORD = validate.Length(min=8, max=128)


class UserDataSchema(Schema):
    first_name = fields.String(required=True, data_key="firstName", validate=validate.Length(1, 80))
    last_name = fields.String(required=True, data_key="lastName", validate=validate.Length(1, 80))
    email = fields.Email(required=True, validate=validate.Length(max=255))
    birth_date = fields.Date(required=True, data_key="birthDate")
    gender = fields.String(required=True, validate=validate.OneOf([g.value for g in Gender]))
    country = fields.String(required=True, validate=validate.Length(1, 80))
    street = fields.String(required=True, validate=validate.Length(1, 120))
    street_number = fields.String(
        required=True, data_key="streetNumber", validate=validate.Length(1, 20)
    )

    @validates("birth_date")
    def _birth_date_in_past(self, value: date, **_kwargs) -> None:
        if value >= date.today():
            raise ValidationError("Datum rodjenja mora biti u proslosti.")
        if value.year < 1900:
            raise ValidationError("Neispravan datum rodjenja.")


class RegisterSchema(UserDataSchema):
    password = fields.String(required=True, validate=PASSWORD)


class ProfileSchema(UserDataSchema):
    profile_image_url = image_url_field("profileImageUrl")
    current_password = fields.String(load_default=None, data_key="currentPassword")
    new_password = fields.String(load_default=None, data_key="newPassword", validate=PASSWORD)

    @validates_schema
    def _password_change(self, data, **_kwargs) -> None:
        if data.get("new_password") and not data.get("current_password"):
            raise ValidationError(
                "Za promenu lozinke unesite trenutnu lozinku.", field_name="currentPassword"
            )


class RoleDecisionSchema(Schema):
    approved = fields.Boolean(required=True)
    reason = fields.String(load_default=None, validate=validate.Length(max=1000))

    @validates_schema
    def _reason_when_rejected(self, data, **_kwargs) -> None:
        if not data["approved"] and not (data.get("reason") or "").strip():
            raise ValidationError("Razlog odbijanja je obavezan.", field_name="reason")
