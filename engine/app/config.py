import os
from datetime import timedelta


def _int(name: str, default: int) -> int:
    return int(os.getenv(name, default))


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")

    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql+psycopg://staze:staze@localhost:5432/staze",
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=_int("JWT_ACCESS_MINUTES", 60))

    CLIENT_URL = os.getenv("CLIENT_URL", "http://localhost:5173")

    # Otpremljene slike
    UPLOAD_DIR = os.getenv(
        "UPLOAD_DIR", os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
    )
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024

    # Neuspesne prijave
    LOGIN_MAX_ATTEMPTS = _int("LOGIN_MAX_ATTEMPTS", 3)
    LOGIN_BLOCK_SECONDS = _int("LOGIN_BLOCK_SECONDS", 15 * 60)

    # Vremenska prognoza
    WEATHER_API_URL = os.getenv("WEATHER_API_URL", "https://api.open-meteo.com/v1/forecast")
    WEATHER_TIMEOUT_SECONDS = float(os.getenv("WEATHER_TIMEOUT_SECONDS", 5))
    WEATHER_CACHE_TTL = _int("WEATHER_CACHE_TTL", 30 * 60)
    WEATHER_BACKUP_TTL = _int("WEATHER_BACKUP_TTL", 6 * 60 * 60)

    # Circuit breaker
    CB_FAILURE_THRESHOLD = _int("CB_FAILURE_THRESHOLD", 5)
    CB_OPEN_SECONDS = _int("CB_OPEN_SECONDS", 60)

    # Upozorenja o nevremenu
    STORM_CHECK_INTERVAL_SECONDS = _int("STORM_CHECK_INTERVAL_SECONDS", 30 * 60)
    STORM_WIND_KMH = float(os.getenv("STORM_WIND_KMH", 60))
    STORM_PRECIP_MM = float(os.getenv("STORM_PRECIP_MM", 20))

    # Imejl
    MAIL_SERVER = os.getenv("MAIL_SERVER", "localhost")
    MAIL_PORT = _int("MAIL_PORT", 1025)
    MAIL_USERNAME = os.getenv("MAIL_USERNAME", "")
    MAIL_PASSWORD = os.getenv("MAIL_PASSWORD", "")
    MAIL_USE_TLS = os.getenv("MAIL_USE_TLS", "false").lower() == "true"
    MAIL_SENDER = os.getenv("MAIL_SENDER", "no-reply@staze.local")
