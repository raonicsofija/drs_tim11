from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt, jwt_required

from ..extensions import db
from ..models import Gender, User
from ..schemas.auth import LoginSchema
from ..schemas.users import RegisterSchema
from ..security import auth_required, current_user
from ..services import auth_service

bp = Blueprint("auth", __name__)


@bp.post("/register")
def register():
    data = RegisterSchema().load(request.get_json(silent=True) or {})
    email = data["email"].strip().lower()

    if db.session.scalar(db.select(User.id).filter_by(email=email)) is not None:
        return jsonify(message="Korisnik sa tim imejlom vec postoji."), 409

    user = User(
        first_name=data["first_name"].strip(),
        last_name=data["last_name"].strip(),
        email=email,
        birth_date=data["birth_date"],
        gender=Gender(data["gender"]),
        country=data["country"].strip(),
        street=data["street"].strip(),
        street_number=data["street_number"].strip(),
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


@bp.post("/login")
def login():
    data = LoginSchema().load(request.get_json(silent=True) or {})
    try:
        token, user = auth_service.login(data["email"], data["password"])
    except auth_service.LoginBlocked as exc:
        return (
            jsonify(
                message="Previse neuspesnih pokusaja. Pokusajte kasnije.",
                retryAfter=exc.retry_after,
            ),
            429,
            {"Retry-After": str(exc.retry_after)},
        )
    except auth_service.InvalidCredentials as exc:
        return jsonify(message=str(exc), attemptsLeft=exc.attempts_left), 401

    return jsonify(accessToken=token, user=user.to_dict())


@bp.post("/logout")
@jwt_required()
def logout():
    auth_service.logout(get_jwt())
    return "", 204


@bp.get("/me")
@auth_required()
def me():
    return jsonify(current_user().to_dict())
