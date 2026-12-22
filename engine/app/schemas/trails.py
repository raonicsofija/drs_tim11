from marshmallow import Schema, fields, validate

from ..models import Difficulty
from .common import image_url_field

TRAIL_TYPES = ["circular", "one_way", "summit", "ridge", "river", "other"]


class TrailSchema(Schema):
    name = fields.String(required=True, validate=validate.Length(3, 200))
    mountain_range = fields.String(
        required=True, data_key="mountainRange", validate=validate.Length(2, 100)
    )
    trail_type = fields.String(
        required=True, data_key="trailType", validate=validate.OneOf(TRAIL_TYPES)
    )
    length_km = fields.Float(
        required=True, data_key="lengthKm", validate=validate.Range(min=0.1, max=500)
    )
    elevation_gain_m = fields.Integer(
        required=True, data_key="elevationGainM", validate=validate.Range(min=0, max=10000)
    )
    highest_point_m = fields.Integer(
        required=True, data_key="highestPointM", validate=validate.Range(min=0, max=9000)
    )
    peak_lat = fields.Float(required=True, data_key="peakLat", validate=validate.Range(-90, 90))
    peak_lon = fields.Float(required=True, data_key="peakLon", validate=validate.Range(-180, 180))
    recommended_season = fields.String(
        required=True, data_key="recommendedSeason", validate=validate.Length(1, 50)
    )
    recommended_start_time = fields.String(
        required=True, data_key="recommendedStartTime", validate=validate.Length(1, 50)
    )
    estimated_duration_min = fields.Integer(
        required=True, data_key="estimatedDurationMin", validate=validate.Range(min=1, max=10000)
    )
    difficulty = fields.String(
        required=True, validate=validate.OneOf([d.value for d in Difficulty])
    )
    recommended_group_size = fields.Integer(
        required=True, data_key="recommendedGroupSize", validate=validate.Range(min=1, max=100)
    )
    equipment = fields.String(required=True, validate=validate.Length(1, 2000))
    steps = fields.List(
        fields.String(validate=validate.Length(1, 2000)),
        required=True,
        validate=validate.Length(min=1, max=50, error="Unesite od 1 do 50 deonica."),
    )
    image_url = image_url_field()

    is_marked = fields.Boolean(load_default=False, data_key="isMarked")
    has_water_source = fields.Boolean(load_default=False, data_key="hasWaterSource")
    has_mountain_hut = fields.Boolean(load_default=False, data_key="hasMountainHut")
    kid_friendly = fields.Boolean(load_default=False, data_key="kidFriendly")
    pets_allowed = fields.Boolean(load_default=False, data_key="petsAllowed")


class RatingSchema(Schema):
    value = fields.Integer(required=True, validate=validate.Range(min=1, max=5))


class CommentSchema(Schema):
    title = fields.String(required=True, validate=validate.Length(1, 200))
    text = fields.String(required=True, validate=validate.Length(1, 5000))
    image_url = image_url_field()
