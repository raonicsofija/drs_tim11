from flask import Flask, jsonify
from marshmallow import ValidationError
from werkzeug.exceptions import HTTPException

from .admin import bp as admin_bp
from .auth import bp as auth_bp
from .health import bp as health_bp
from .trails import bp as trails_bp
from .uploads import bp as uploads_bp
from .uploads import files_bp
from .users import bp as users_bp


def register_blueprints(app: Flask) -> None:
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(users_bp, url_prefix="/api/users")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(trails_bp, url_prefix="/api/trails")
    app.register_blueprint(uploads_bp, url_prefix="/api")
    app.register_blueprint(files_bp)

    @app.errorhandler(ValidationError)
    def _validation_error(err: ValidationError):
        return jsonify(message="Neispravni podaci.", errors=err.messages), 400

    @app.errorhandler(HTTPException)
    def _http_error(err: HTTPException):
        messages = {413: "Fajl je prevelik (najvise 5 MB)."}
        return jsonify(message=messages.get(err.code, err.description)), err.code
