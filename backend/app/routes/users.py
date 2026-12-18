"""User profile management and role-permission endpoints."""

from flask import Blueprint, g, jsonify, request

from app.extensions import db
from app.models.business_profile import BusinessProfile
from app.models.user import User
from app.utils.auth import auth_required, require_permissions
from app.utils.validators import (
    DEFAULT_BUSINESS_TYPES,
    build_user_permissions,
    normalize_email,
    validate_email_format,
)

users_bp = Blueprint("users", __name__, url_prefix="/api")


def _error(message: str, status_code: int = 400, errors: dict | None = None):
    payload = {"status": "error", "message": message}
    if errors:
        payload["errors"] = errors
    return jsonify(payload), status_code


def _serialize_user_with_permissions(user: User) -> dict:
    data = user.to_dict()
    data["permissions"] = build_user_permissions(user)
    return data


@users_bp.route("/users/me", methods=["GET"])
@auth_required
def get_my_user():
    """Retrieve the authenticated user's local profile."""
    return (
        jsonify(
            {
                "status": "success",
                "authenticated": True,
                "user_id": g.user_id,
                "user": _serialize_user_with_permissions(g.current_user),
            }
        ),
        200,
    )


@users_bp.route("/users/me", methods=["PATCH"])
@auth_required
def update_my_user():
    """Update authenticated user's personal info and buyer/seller capabilities."""
    user = g.current_user
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error("Request body must be valid JSON.", 400)

    if "user_id" in data or "role" in data or "account_type" in data or "is_active" in data:
        return _error("user_id, role, and is_active cannot be modified here.", 403)

    if "name" in data or "full_name" in data:
        new_name = (data.get("name") or data.get("full_name") or "").strip()
        if not new_name:
            return _error("Name cannot be empty.", 400)
        user.name = new_name

    if "email" in data:
        email = normalize_email(data.get("email"))
        if email:
            if not validate_email_format(email):
                return _error("A valid email address is required.", 400)
            existing = User.query.filter(User.email == email, User.id != user.id).first()
            if existing:
                return _error("Another account already uses this email.", 409)
            user.email = email
        else:
            user.email = None

    if "phone_number" in data:
        phone = (data.get("phone_number") or "").strip()
        if phone and len(phone) < 7:
            return _error("A valid phone number is required.", 400)
        user.phone_number = phone

    next_buy = user.can_buy if "can_buy" not in data else bool(data.get("can_buy"))
    next_sell = user.can_sell if "can_sell" not in data else bool(data.get("can_sell"))
    if not next_buy and not next_sell:
        return _error("At least one capability (can_buy or can_sell) must be enabled.", 400)

    user.can_buy = next_buy
    user.can_sell = next_sell
    db.session.commit()

    return (
        jsonify(
            {
                "status": "success",
                "message": "User profile updated successfully.",
                "user": _serialize_user_with_permissions(user),
            }
        ),
        200,
    )


@users_bp.route("/business/profile", methods=["GET"])
@auth_required
def get_business_profile():
    """Retrieve the authenticated user's BusinessProfile."""
    user = g.current_user
    if not user.business_profile:
        return _error("Business profile not found.", 404)

    return (
        jsonify(
            {
                "status": "success",
                "business_profile": user.business_profile.to_dict(),
                "role": user.role,
                "account_type": user.role,
                "can_buy": user.can_buy,
                "can_sell": user.can_sell,
            }
        ),
        200,
    )


@users_bp.route("/business/profile", methods=["PATCH"])
@auth_required
def update_business_profile():
    """Create or update the authenticated user's BusinessProfile fields."""
    user = g.current_user
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return _error("Request body must be valid JSON.", 400)

    profile = user.business_profile
    if not profile:
        business_name = (data.get("business_name") or "").strip()
        address = (data.get("address") or "").strip()
        city = (data.get("city") or "").strip()
        industrial_area = (data.get("industrial_area") or "").strip()
        if not business_name or not address or not city or not industrial_area:
            return _error(
                "Business name, address, city, and industrial area are required.", 400
            )
        profile = BusinessProfile(
            user=user,
            business_name=business_name,
            business_type=(data.get("business_type") or "").strip()
            or DEFAULT_BUSINESS_TYPES.get(user.role, "Factory / Manufacturer"),
            address=address,
            city=city,
            state=(data.get("state") or "").strip(),
            industrial_area=industrial_area,
            pincode=(data.get("pincode") or "").strip(),
            gstin=(data.get("gstin") or "").strip() or None,
            udyam_number=(data.get("udyam_number") or "").strip() or None,
        )
        db.session.add(profile)
    else:
        required_text = ("business_name", "address", "city", "industrial_area")
        optional_text = ("business_type", "state", "pincode")

        for field in required_text:
            if field in data:
                val = (data.get(field) or "").strip()
                if not val:
                    return _error(f"{field.replace('_', ' ').title()} cannot be empty.", 400)
                setattr(profile, field, val)

        for field in optional_text:
            if field in data:
                setattr(profile, field, (data.get(field) or "").strip())

        if "gstin" in data:
            profile.gstin = (data.get("gstin") or "").strip() or None
        if "udyam_number" in data:
            profile.udyam_number = (data.get("udyam_number") or "").strip() or None

    db.session.commit()

    return (
        jsonify(
            {
                "status": "success",
                "message": "Business profile updated successfully.",
                "business_profile": profile.to_dict(),
                "user": _serialize_user_with_permissions(user),
            }
        ),
        200,
    )


# Role- & capability-enforced backend permission endpoints
@users_bp.route("/access/find-part", methods=["GET"])
@require_permissions(
    account_types=("factory", "repair_shop", "dealer_supplier", "supplier"), require_buy=True
)
def check_find_part_access():
    """Verify user has buyer permission to access Find My Part."""
    return jsonify({"status": "success", "access": "find-part", "user_id": g.user_id}), 200


@users_bp.route("/access/suppliers", methods=["GET"])
@require_permissions(
    account_types=("factory", "repair_shop", "dealer_supplier", "supplier"), require_buy=True
)
def check_suppliers_access():
    """Verify user has buyer permission to discover Nearby Suppliers."""
    return jsonify({"status": "success", "access": "suppliers", "user_id": g.user_id}), 200


@users_bp.route("/access/inventory", methods=["GET"])
@require_permissions(require_sell=True)
def check_inventory_access():
    """Verify user has seller capability (can_sell=True) to manage inventory."""
    return jsonify({"status": "success", "access": "inventory", "user_id": g.user_id}), 200


@users_bp.route("/access/requests", methods=["GET"])
@require_permissions(account_types=("factory", "dealer_supplier", "supplier", "repair_shop"))
def check_requests_access():
    """Verify user is a registered B2B account to view requests/enquiries."""
    return jsonify({"status": "success", "access": "requests", "user_id": g.user_id}), 200
