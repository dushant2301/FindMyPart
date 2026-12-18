"""User database model for local FindMyPart authentication."""

from datetime import datetime, timezone

from werkzeug.security import check_password_hash, generate_password_hash

from app.extensions import db

ALLOWED_ACCOUNT_TYPES = ("factory", "dealer_supplier", "repair_shop", "supplier")


def utcnow() -> datetime:
    """Return current UTC timestamp."""
    return datetime.now(timezone.utc)


class User(db.Model):
    """Local FindMyPart B2B user account stored in SQLite."""

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(128), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False, default="factory")
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=True, index=True)
    phone_number = db.Column(db.String(30), nullable=False, default="")
    can_buy = db.Column(db.Boolean, nullable=False, default=True)
    can_sell = db.Column(db.Boolean, nullable=False, default=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    business_profile = db.relationship(
        "BusinessProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )

    def set_password(self, raw_password: str) -> None:
        """Hash and store a user password using Werkzeug scrypt/pbkdf2."""
        self.password_hash = generate_password_hash(raw_password)

    def check_password(self, raw_password: str) -> bool:
        """Verify a candidate password against the stored password hash."""
        if not self.password_hash or not raw_password:
            return False
        return check_password_hash(self.password_hash, raw_password)

    def to_dict(self) -> dict:
        """Serialize user and linked business profile safely (no password_hash)."""
        return {
            "id": self.id,
            "user_id": self.user_id,
            "role": self.role,
            "account_type": self.role,
            "name": self.name,
            "full_name": self.name,
            "email": self.email or "",
            "phone_number": self.phone_number,
            "can_buy": self.can_buy,
            "can_sell": self.can_sell,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
            "business_profile": self.business_profile.to_dict()
            if self.business_profile
            else None,
        }
