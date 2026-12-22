from functools import wraps

from flask import g, jsonify
from flask_jwt_extended import JWTManager, get_jwt_identity, verify_jwt_in_request

from .extensions import db, redis_client

BLOCKLIST_PREFIX = "jwt:blocklist:"


def register_jwt_callbacks(jwt: JWTManager) -> None:
    @jwt.token_in_blocklist_loader
    def is_revoked(_header, payload) -> bool:
        return redis_client.exists(BLOCKLIST_PREFIX + payload["jti"]) == 1

    @jwt.revoked_token_loader
    def revoked(_header, _payload):
        return jsonify(message="Token je opozvan, prijavite se ponovo."), 401

    @jwt.expired_token_loader
    def expired(_header, _payload):
        return jsonify(message="Token je istekao."), 401

    @jwt.invalid_token_loader
    def invalid(reason):
        return jsonify(message=reason), 401

    @jwt.unauthorized_loader
    def missing(reason):
        return jsonify(message=reason), 401


def auth_required(*roles: str):
    """Zahteva prijavljenog korisnika i, ako su navedene, neku od uloga.

    Uloga se proverava iz baze, a ne iz tokena, da bi promena uloge (odobren zahtev za autora)
    i brisanje naloga vazili odmah, bez ponovne prijave.
    """

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            from .models import User

            verify_jwt_in_request()
            user = db.session.get(User, int(get_jwt_identity()))
            if user is None:
                return jsonify(message="Nalog ne postoji."), 401
            if roles and user.role.value not in roles:
                return jsonify(message="Nemate dozvolu za ovu akciju."), 403
            g.current_user = user
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def current_user():
    """Korisnik postavljen u auth_required."""
    return g.current_user


def optional_user():
    """Prijavljeni korisnik ako je poslat token, inace None (za javne rute)."""
    from .models import User

    verify_jwt_in_request(optional=True)
    identity = get_jwt_identity()
    return db.session.get(User, int(identity)) if identity else None
