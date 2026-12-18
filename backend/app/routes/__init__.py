"""API route blueprints package for FindMyPart."""

from app.routes.auth import auth_bp
from app.routes.health import health_bp
from app.routes.parts import parts_bp
from app.routes.users import users_bp

__all__ = ["auth_bp", "health_bp", "parts_bp", "users_bp"]
