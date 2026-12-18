"""Local httpOnly session-cookie authentication and role-based permission decorators."""

from functools import wraps
import time

from flask import current_app, g, jsonify, request
import jwt

from app.extensions import db
from app.models.user import User


def create_session_token(user: User) -> str:
    """Create a signed HS256 JWT session token for an authenticated user."""
    now = int(time.time())
    max_age = int(current_app.config.get("SESSION_MAX_AGE_SECONDS", 7 * 24 * 3600))
    payload = {
        "sub": str(user.id),
        "user_id": user.user_id,
        "role": user.role,
        "iat": now,
        "exp": now + max_age,
    }
    return jwt.encode(payload, current_app.config["SECRET_KEY"], algorithm="HS256")


def set_session_cookie(response, user: User) -> None:
    """Attach the signed session JWT as an httpOnly cookie."""
    token = create_session_token(user)
    response.set_cookie(
        current_app.config.get("SESSION_COOKIE_NAME", "findmypart_session"),
        value=token,
        max_age=int(current_app.config.get("SESSION_MAX_AGE_SECONDS", 7 * 24 * 3600)),
        httponly=True,
        secure=bool(current_app.config.get("SESSION_COOKIE_SECURE", False)),
        samesite=current_app.config.get("SESSION_COOKIE_SAMESITE", "Lax"),
        path="/",
    )


def clear_session_cookie(response) -> None:
    """Clear the httpOnly session cookie."""
    response.delete_cookie(
        current_app.config.get("SESSION_COOKIE_NAME", "findmypart_session"),
        samesite=current_app.config.get("SESSION_COOKIE_SAMESITE", "Lax"),
        path="/",
    )


def _extract_session_token() -> str | None:
    cookie_name = current_app.config.get("SESSION_COOKIE_NAME", "findmypart_session")
    cookie_token = request.cookies.get(cookie_name)
    if cookie_token and cookie_token.strip():
        return cookie_token.strip()

    auth_header = request.headers.get("Authorization", "")
    if auth_header:
        parts = auth_header.split(" ", 1)
        if len(parts) == 2 and parts[0].lower() == "bearer" and parts[1].strip():
            return parts[1].strip()
    return None


def verify_session_request():
    """Verify the local session cookie (or Bearer fallback) and return (user, error_response)."""
    token = _extract_session_token()
    if not token:
        return None, (
            jsonify(
                {
                    "status": "error",
                    "message": "Authentication required. Please sign in.",
                }
            ),
            401,
        )

    try:
        payload = jwt.decode(
            token,
            current_app.config["SECRET_KEY"],
            algorithms=["HS256"],
        )
    except jwt.ExpiredSignatureError:
        return None, (
            jsonify(
                {
                    "status": "error",
                    "message": "Your session has expired. Please sign in again.",
                }
            ),
            401,
        )
    except jwt.InvalidTokenError:
        return None, (
            jsonify(
                {
                    "status": "error",
                    "message": "Invalid session token. Please sign in again.",
                }
            ),
            401,
        )

    sub = payload.get("sub")
    user = None
    if sub and str(sub).isdigit():
        user = db.session.get(User, int(sub))
    elif payload.get("user_id"):
        user = User.query.filter_by(user_id=payload["user_id"]).first()

    if not user:
        return None, (
            jsonify({"status": "error", "message": "User account not found."}),
            401,
        )

    if not user.is_active:
        return None, (
            jsonify({"status": "error", "message": "User account is deactivated."}),
            403,
        )

    return user, None


def auth_required(fn):
    """Protect a Flask route using local httpOnly session-cookie verification."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        user, error_response = verify_session_request()
        if error_response:
            return error_response

        g.current_user = user
        g.user_id = user.user_id
        return fn(*args, **kwargs)

    return wrapper


def require_permissions(
    account_types: tuple[str, ...] | None = None,
    require_buy: bool = False,
    require_sell: bool = False,
):
    """Enforce authentication, role, and buyer/seller capability rules."""

    def decorator(fn):
        @wraps(fn)
        @auth_required
        def wrapper(*args, **kwargs):
            user = g.current_user
            if account_types and user.role != "admin" and user.role not in account_types:
                return (
                    jsonify(
                        {
                            "status": "error",
                            "message": "Forbidden: account role does not have access to this resource.",
                        }
                    ),
                    403,
                )

            if require_buy and not user.can_buy:
                return (
                    jsonify(
                        {
                            "status": "error",
                            "message": "Forbidden: buyer capability (can_buy) is required.",
                        }
                    ),
                    403,
                )

            if require_sell and not user.can_sell:
                return (
                    jsonify(
                        {
                            "status": "error",
                            "message": "Forbidden: seller capability (can_sell) is required.",
                        }
                    ),
                    403,
                )

            return fn(*args, **kwargs)

        return wrapper

    return decorator
