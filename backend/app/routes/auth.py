"""Local authentication endpoints (login, register, logout, session check) using httpOnly cookies."""

from flask import Blueprint, g, jsonify, make_response, request

from app.extensions import db
from app.models.business_profile import BusinessProfile
from app.models.user import User
from app.utils.auth import auth_required, clear_session_cookie, set_session_cookie
from app.utils.validators import (
    DEFAULT_BUSINESS_TYPES,
    build_user_permissions,
    normalize_email,
    resolve_capabilities,
    validate_account_type,
    validate_email_format,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def _error(message: str, status_code: int = 400, errors: dict | None = None):
    payload = {"status": "error", "message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status_code


def _serialize_user(user: User) -> dict:
    data = user.to_dict()
    data["permissions"] = build_user_permissions(user)
    return data


@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate user_id and password against SQLite and issue an httpOnly session cookie."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error("Request body must be valid JSON.", 400)

    user_id = (data.get("user_id") or data.get("username") or "").strip()
    password = data.get("password") or ""

    if not user_id or not password:
        return _error("User ID and password are required.", 400)

    user = User.query.filter_by(user_id=user_id).first()
    if not user or not user.check_password(password):
        return _error("Invalid User ID or password.", 401)

    if not user.is_active:
        return _error("User account is deactivated.", 403)

    response = make_response(
        jsonify(
            {
                "status": "success",
                "authenticated": True,
                "message": "Signed in successfully.",
                "user": _serialize_user(user),
            }
        ),
        200,
    )
    set_session_cookie(response, user)
    return response


@auth_bp.route("/register", methods=["POST"])
def register():
    """Register a new local B2B user in SQLite and issue an httpOnly session cookie."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error("Request body must be valid JSON.", 400)

    user_id = (data.get("user_id") or data.get("username") or "").strip()
    password = data.get("password") or ""
    name = (data.get("name") or data.get("full_name") or "").strip() or user_id
    raw_role = data.get("role") or data.get("account_type") or "factory"
    raw_email = normalize_email(data.get("email"))
    email = raw_email or None
    phone_number = (data.get("phone_number") or "").strip()

    field_errors = {}
    if not user_id or len(user_id) < 2:
        field_errors["user_id"] = "User ID must be at least 2 characters."
    if len(password) < 6:
        field_errors["password"] = "Password must be at least 6 characters."
    if email and not validate_email_format(email):
        field_errors["email"] = "Enter a valid email address."

    role = validate_account_type(raw_role)
    if not role:
        if (raw_role or "").strip().lower() in ("admin", "administrator", "superadmin"):
            field_errors["role"] = "Public administrator registration is not permitted."
        else:
            field_errors["role"] = (
                "Role must be one of: factory, dealer_supplier, supplier, repair_shop."
            )

    if field_errors:
        return _error("Validation failed.", 400, field_errors)

    if User.query.filter_by(user_id=user_id).first():
        return _error("A user with this User ID is already registered.", 409)

    if email and User.query.filter_by(email=email).first():
        return _error("An account with this email is already registered.", 409)

    can_buy, can_sell = resolve_capabilities(
        role, data.get("can_buy"), data.get("can_sell")
    )
    if not can_buy and not can_sell:
        return _error(
            "Select at least one business capability (can_buy or can_sell).",
            400,
        )

    user = User(
        user_id=user_id,
        role=role,
        name=name,
        email=email,
        phone_number=phone_number,
        can_buy=can_buy,
        can_sell=can_sell,
        is_active=True,
    )
    user.set_password(password)
    db.session.add(user)

    business_name = (data.get("business_name") or "").strip()
    if business_name:
        business_type = (data.get("business_type") or "").strip() or DEFAULT_BUSINESS_TYPES.get(
            role, "Factory / Manufacturer"
        )
        profile = BusinessProfile(
            user=user,
            business_name=business_name,
            business_type=business_type,
            address=(data.get("address") or "").strip() or "Not specified",
            city=(data.get("city") or "").strip() or "Nagpur",
            state=(data.get("state") or "").strip(),
            industrial_area=(data.get("industrial_area") or "").strip() or "MIDC",
            pincode=(data.get("pincode") or "").strip(),
            gstin=(data.get("gstin") or "").strip() or None,
            udyam_number=(data.get("udyam_number") or "").strip() or None,
        )
        db.session.add(profile)

    db.session.commit()

    response = make_response(
        jsonify(
            {
                "status": "success",
                "authenticated": True,
                "message": "Account registered successfully.",
                "user": _serialize_user(user),
            }
        ),
        201,
    )
    set_session_cookie(response, user)
    return response


@auth_bp.route("/logout", methods=["POST"])
def logout():
    """Clear the httpOnly session cookie."""
    response = make_response(
        jsonify(
            {
                "status": "success",
                "authenticated": False,
                "message": "Logged out successfully.",
            }
        ),
        200,
    )
    clear_session_cookie(response)
    return response


@auth_bp.route("/me", methods=["GET"])
@auth_required
def get_authenticated_user():
    """Return the currently authenticated user from the httpOnly session cookie."""
    return (
        jsonify(
            {
                "status": "success",
                "authenticated": True,
                "user": _serialize_user(g.current_user),
            }
        ),
        200,
    )
