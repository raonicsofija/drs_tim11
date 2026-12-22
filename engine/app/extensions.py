import redis
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_socketio import SocketIO
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
cors = CORS()
socketio = SocketIO()


class _RedisProxy:
    """Lenji Redis klijent: konekcija se pravi tek kad se pozove init_app."""

    client: redis.Redis | None = None

    def init_app(self, app):
        self.client = redis.Redis.from_url(app.config["REDIS_URL"], decode_responses=True)
        app.extensions["redis"] = self.client

    def __getattr__(self, name):
        if self.client is None:
            raise RuntimeError("Redis nije inicijalizovan")
        return getattr(self.client, name)


redis_client = _RedisProxy()
