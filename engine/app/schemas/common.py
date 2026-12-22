from marshmallow import fields, validate

# Slika je ili fajl otpremljen na Engine (/uploads/...) ili spoljni http(s) URL (npr. Cloudinary)
IMAGE_URL_RE = r"^(/uploads/[A-Za-z0-9_.-]+|https?://\S+)$"


def image_url_field(data_key: str = "imageUrl") -> fields.String:
    return fields.String(
        load_default=None,
        allow_none=True,
        data_key=data_key,
        validate=[
            validate.Length(max=500),
            validate.Regexp(IMAGE_URL_RE, error="Neispravan URL slike."),
        ],
    )
