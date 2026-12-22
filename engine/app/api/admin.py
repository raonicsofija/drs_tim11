from flask import Blueprint, jsonify, request
from sqlalchemy import or_

from ..extensions import db, socketio
from ..models import Role, RoleRequest, RoleRequestStatus, User
from ..models.base import utcnow
from ..schemas.users import RoleDecisionSchema
from ..security import auth_required, current_user
from ..services.email_queue import enqueue_email
from ..sockets import ADMINS_ROOM, user_room

bp = Blueprint("admin", __name__)


@bp.get("/users")
@auth_required("admin")
def list_users():
    stmt = db.select(User).order_by(User.created_at.desc())
    if role := request.args.get("role"):
        if role not in {r.value for r in Role}:
            return jsonify(message="Nepoznata uloga."), 400
        stmt = stmt.where(User.role == Role(role))
    if q := request.args.get("q", "").strip():
        like = f"%{q}%"
        stmt = stmt.where(
            or_(User.first_name.ilike(like), User.last_name.ilike(like), User.email.ilike(like))
        )
    return jsonify([u.to_dict() for u in db.session.scalars(stmt)])


@bp.delete("/users/<int:user_id>")
@auth_required("admin")
def delete_user(user_id: int):
    user = db.session.get(User, user_id)
    if user is None:
        return jsonify(message="Korisnik ne postoji."), 404
    if user.id == current_user().id or user.role == Role.ADMIN:
        return jsonify(message="Administratorski nalog nije moguce obrisati."), 400
    db.session.delete(user)
    db.session.commit()
    return "", 204


@bp.get("/role-requests")
@auth_required("admin")
def list_role_requests():
    status = request.args.get("status", RoleRequestStatus.PENDING.value)
    if status not in {s.value for s in RoleRequestStatus}:
        return jsonify(message="Nepoznat status."), 400
    stmt = (
        db.select(RoleRequest)
        .where(RoleRequest.status == RoleRequestStatus(status))
        .order_by(RoleRequest.created_at.asc())
    )
    return jsonify([r.to_dict() for r in db.session.scalars(stmt)])


@bp.post("/role-requests/<int:request_id>/decision")
@auth_required("admin")
def decide_role_request(request_id: int):
    data = RoleDecisionSchema().load(request.get_json(silent=True) or {})
    req = db.session.get(RoleRequest, request_id)
    if req is None:
        return jsonify(message="Zahtev ne postoji."), 404
    if req.status != RoleRequestStatus.PENDING:
        return jsonify(message="O zahtevu je vec odluceno."), 409

    req.decided_at = utcnow()
    req.decided_by_id = current_user().id
    user = req.user
    if data["approved"]:
        req.status = RoleRequestStatus.APPROVED
        user.role = Role.AUTHOR
        subject = "Zahtev za ulogu autora je odobren"
        body = (
            f"Zdravo {user.first_name},\n\n"
            "vas zahtev za ulogu autora je odobren. Sada mozete da objavljujete planinarske staze."
        )
    else:
        req.status = RoleRequestStatus.REJECTED
        req.rejection_reason = data["reason"].strip()
        subject = "Zahtev za ulogu autora je odbijen"
        body = (
            f"Zdravo {user.first_name},\n\n"
            "vas zahtev za ulogu autora je odbijen.\n\n"
            f"Razlog: {req.rejection_reason}"
        )
    db.session.commit()

    enqueue_email(user.email, subject, body)
    payload = req.to_dict()
    socketio.emit("role_request:decided", payload, to=user_room(user.id))
    socketio.emit("role_request:updated", payload, to=ADMINS_ROOM)
    return jsonify(payload)
