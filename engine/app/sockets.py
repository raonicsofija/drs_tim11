"""WebSocket (Socket.IO) dogadjaji.

Svaki prijavljeni korisnik ulazi u sobu ``user:<id>``, a administratori i u sobu ``admins``.
Zasebni procesi (worker) salju dogadjaje preko Redis message queue-a u iste sobe.

Dogadjaji koje server salje:
- ``role_request:new``      (admins)  novi zahtev za ulogu autora
- ``role_request:updated``  (admins)  zahtev je obradjen
- ``role_request:decided``  (user)    korisniku je odobren/odbijen zahtev
"""

from flask import request
from flask_jwt_extended import decode_token
from flask_socketio import SocketIO, join_room

from .extensions import db, redis_client
from .security import BLOCKLIST_PREFIX

ADMINS_ROOM = "admins"


def user_room(user_id: int | str) -> str:
    return f"user:{user_id}"


def register_socket_handlers(socketio: SocketIO) -> None:
    @socketio.on("connect")
    def on_connect(auth):
        from .models import Role, User

        token = (auth or {}).get("token")
        if not token:
            return False
        try:
            payload = decode_token(token)
        except Exception:  # noqa: BLE001
            return False
        if redis_client.exists(BLOCKLIST_PREFIX + payload["jti"]):
            return False

        user = db.session.get(User, int(payload["sub"]))
        if user is None:
            return False

        join_room(user_room(user.id), sid=request.sid)
        if user.role == Role.ADMIN:
            join_room(ADMINS_ROOM, sid=request.sid)
        return True
