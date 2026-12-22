import os

from flask import Flask

from .config import Config
from .extensions import cors, db, jwt, migrate, redis_client, socketio


def create_app(config_class: type = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)
    os.makedirs(app.config["UPLOAD_DIR"], exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    redis_client.init_app(app)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CLIENT_URL"]}})
    socketio.init_app(
        app,
        async_mode="threading",
        cors_allowed_origins=app.config["CLIENT_URL"],
        message_queue=app.config["REDIS_URL"],
    )

    from . import models  # noqa: F401  registruje modele za migracije
    from .api import register_blueprints
    from .cli import register_cli
    from .security import register_jwt_callbacks
    from .sockets import register_socket_handlers

    register_blueprints(app)
    register_jwt_callbacks(jwt)
    register_socket_handlers(socketio)
    register_cli(app)

    return app
