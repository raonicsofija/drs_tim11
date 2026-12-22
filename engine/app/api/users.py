from flask import Blueprint, jsonify, request

from ..extensions import db, socketio
from ..models import Gender, Role, RoleRequest, RoleRequestStatus, User
from ..schemas.users import ProfileSchema
from ..security import auth_required, current_user
from ..services import trail_service
from ..sockets import ADMINS_ROOM

bp = Blueprint("users", __name__)


@bp.get("/me")
@auth_required()
def get_profile():
    return jsonify(current_user().to_dict())


@bp.put("/me")
@auth_required()
def update_profile():
    user = current_user()
    data = ProfileSchema().load(request.get_json(silent=True) or {})

    email = data["email"].strip().lower()
    if email != user.email:
        taken = db.session.scalar(db.select(User.id).filter_by(email=email))
        if taken is not None:
            return jsonify(message="Korisnik sa tim imejlom vec postoji."), 409
        user.email = email

    if data.get("new_password"):
        if not user.check_password(data["current_password"]):
            return jsonify(message="Trenutna lozinka nije ispravna."), 400
        user.set_password(data["new_password"])

    user.first_name = data["first_name"].strip()
    user.last_name = data["last_name"].strip()
    user.birth_date = data["birth_date"]
    user.gender = Gender(data["gender"])
    user.country = data["country"].strip()
    user.street = data["street"].strip()
    user.street_number = data["street_number"].strip()
    user.profile_image_url = data["profile_image_url"]
    db.session.commit()
    return jsonify(user.to_dict())


@bp.get("/me/role-request")
@auth_required()
def my_role_request():
    req = db.session.scalar(
        db.select(RoleRequest)
        .filter_by(user_id=current_user().id)
        .order_by(RoleRequest.created_at.desc())
        .limit(1)
    )
    return jsonify(req.to_dict() if req else None)


@bp.post("/me/role-request")
@auth_required("hiker")
def request_author_role():
    user = current_user()
    pending = db.session.scalar(
        db.select(RoleRequest.id).filter_by(user_id=user.id, status=RoleRequestStatus.PENDING)
    )
    if pending is not None:
        return jsonify(message="Vec imate zahtev koji ceka odluku."), 409

    req = RoleRequest(user_id=user.id)
    db.session.add(req)
    db.session.commit()

    socketio.emit("role_request:new", req.to_dict(), to=ADMINS_ROOM)
    return jsonify(req.to_dict()), 201


@bp.get("/me/favorites")
@auth_required()
def my_favorites():
    page = max(request.args.get("page", 1, type=int), 1)
    result = trail_service.list_trails(
        {"favorites_of": current_user().id}, page=page, page_size=12, sort="newest"
    )
    return jsonify(result)


@bp.get("/me/trails")
@auth_required(Role.AUTHOR.value)
def my_trails():
    page = max(request.args.get("page", 1, type=int), 1)
    result = trail_service.list_trails(
        {"author_id": current_user().id}, page=page, page_size=12, sort="newest"
    )
    return jsonify(result)
