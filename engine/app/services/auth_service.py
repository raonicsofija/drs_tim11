import time

from flask import current_app
from flask_jwt_extended import create_access_token

from ..extensions import db, redis_client
from ..models import User
from ..security import BLOCKLIST_PREFIX


class LoginBlocked(Exception):
    def __init__(self, retry_after: int):
        super().__init__("Nalog je privremeno blokiran.")
        self.retry_after = retry_after


class InvalidCredentials(Exception):
    def __init__(self, attempts_left: int):
        super().__init__("Pogresan imejl ili lozinka.")
        self.attempts_left = attempts_left


def _fail_key(email: str) -> str:
    return f"login:fail:{email}"


def _block_key(email: str) -> str:
    return f"login:block:{email}"


def _register_failure(email: str) -> int:
    """Uvecava brojac neuspesnih prijava i vraca broj preostalih pokusaja."""
    cfg = current_app.config
    max_attempts = cfg["LOGIN_MAX_ATTEMPTS"]
    block_seconds = cfg["LOGIN_BLOCK_SECONDS"]

    pipe = redis_client.pipeline()
    pipe.incr(_fail_key(email))
    pipe.expire(_fail_key(email), block_seconds)
    failures = pipe.execute()[0]

    if failures >= max_attempts:
        pipe = redis_client.pipeline()
        pipe.set(_block_key(email), 1, ex=block_seconds)
        pipe.delete(_fail_key(email))
        pipe.execute()
        raise LoginBlocked(block_seconds)

    return max_attempts - failures


def login(email: str, password: str) -> tuple[str, User]:
    email = email.strip().lower()

    ttl = redis_client.ttl(_block_key(email))
    if ttl and ttl > 0:
        raise LoginBlocked(ttl)

    user = db.session.scalar(db.select(User).filter_by(email=email))
    if user is None or not user.check_password(password):
        raise InvalidCredentials(_register_failure(email))

    redis_client.delete(_fail_key(email))
    token = create_access_token(identity=str(user.id), additional_claims={"role": user.role.value})
    return token, user


def logout(jwt_payload: dict) -> None:
    """Stavlja token na crnu listu do njegovog isteka."""
    remaining = int(jwt_payload["exp"] - time.time())
    if remaining > 0:
        redis_client.set(BLOCKLIST_PREFIX + jwt_payload["jti"], 1, ex=remaining)
