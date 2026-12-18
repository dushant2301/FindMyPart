"""Flask application factory for FindMyPart."""

from dotenv import load_dotenv
from flask import Flask

# Load environment variables before importing Config so os.getenv reads .env values.
load_dotenv()

from app.config import Config
from app.extensions import cors, db, migrate
from app.models import (  # noqa: F401
    BusinessProfile,
    Part,
    PartCategory,
    PartSequence,
    User,
)
from app.routes import auth_bp, health_bp, parts_bp, users_bp
from app.services.part_id_service import seed_default_demo_user


def create_app(config_class: type[Config] = Config) -> Flask:
    """Create and configure the Flask application instance."""
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
    )

    app.register_blueprint(health_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(parts_bp)

    if not app.config.get("TESTING"):
        with app.app_context():
            seed_default_demo_user()

    return app
