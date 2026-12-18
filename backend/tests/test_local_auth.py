"""Backend tests for local SQLite user authentication, httpOnly session cookies, and RBAC."""

import os
import tempfile
import unittest

from app import create_app
from app.config import Config
from app.extensions import db
from app.services.part_id_service import seed_default_demo_user


class LocalAuthTestCase(unittest.TestCase):
    """Integration tests for local User ID / Password auth and httpOnly cookie sessions."""

    def setUp(self):
        self.db_fd, self.db_path = tempfile.mkstemp(suffix=".db")

        class TestConfig(Config):
            TESTING = True
            SECRET_KEY = "test-local-auth-secret-key-32bytes-long"
            SQLALCHEMY_DATABASE_URI = f"sqlite:///{self.db_path}"

        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        with self.app.app_context():
            db.create_all()
            seed_default_demo_user()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()
            db.engine.dispose()
        os.close(self.db_fd)
        os.unlink(self.db_path)

    def test_public_health_and_demo_admin_login(self):
        res_health = self.client.get("/api/health")
        self.assertEqual(res_health.status_code, 200)
        self.assertEqual(res_health.get_json()["database"], "connected")

        # Unauthenticated /api/auth/me -> 401
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

        # Wrong password -> 401
        res_bad = self.client.post(
            "/api/auth/login",
            json={"user_id": "admin", "password": "wrongpassword"},
        )
        self.assertEqual(res_bad.status_code, 401)

        # Seeded admin / password123 -> 200 + httpOnly cookie
        res_login = self.client.post(
            "/api/auth/login",
            json={"user_id": "admin", "password": "password123"},
        )
        self.assertEqual(res_login.status_code, 200)
        body = res_login.get_json()
        self.assertTrue(body["authenticated"])
        self.assertEqual(body["user"]["user_id"], "admin")
        self.assertNotIn("password_hash", body["user"])

        set_cookie_header = res_login.headers.get("Set-Cookie", "")
        self.assertIn("findmypart_session=", set_cookie_header)
        self.assertIn("HttpOnly", set_cookie_header)

        # /api/auth/me works via cookie
        res_me = self.client.get("/api/auth/me")
        self.assertEqual(res_me.status_code, 200)
        self.assertEqual(res_me.get_json()["user"]["user_id"], "admin")

        # /api/auth/logout clears cookie
        res_logout = self.client.post("/api/auth/logout")
        self.assertEqual(res_logout.status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)

    def test_register_profile_management_and_permissions(self):
        # Reject public admin registration
        res_admin = self.client.post(
            "/api/auth/register",
            json={
                "user_id": "rogue_admin",
                "password": "password123",
                "name": "Rogue",
                "role": "admin",
            },
        )
        self.assertEqual(res_admin.status_code, 400)

        # Register factory user
        res_reg = self.client.post(
            "/api/auth/register",
            json={
                "user_id": "factory_hingna",
                "password": "secret123",
                "name": "Varun Deshmukh",
                "role": "factory",
                "email": "varun@autoline.example",
                "phone_number": "+91 98220 00112",
                "business_name": "AutoLine Industries",
                "address": "Plot C-42, Hingna MIDC",
                "city": "Nagpur",
                "state": "Maharashtra",
                "industrial_area": "MIDC Hingna",
                "pincode": "440016",
                "can_buy": True,
                "can_sell": True,
            },
        )
        self.assertEqual(res_reg.status_code, 201)
        user_data = res_reg.get_json()["user"]
        self.assertEqual(user_data["user_id"], "factory_hingna")
        self.assertNotIn("password_hash", user_data)

        # Duplicate user_id -> 409
        res_dup = self.client.post(
            "/api/auth/register",
            json={
                "user_id": "factory_hingna",
                "password": "secret123",
                "name": "Duplicate",
                "role": "factory",
            },
        )
        self.assertEqual(res_dup.status_code, 409)

        # PATCH /api/users/me updates personal info & capabilities
        res_patch_user = self.client.patch(
            "/api/users/me",
            json={"name": "Varun D.", "can_sell": False},
        )
        self.assertEqual(res_patch_user.status_code, 200)
        self.assertFalse(res_patch_user.get_json()["user"]["can_sell"])

        # Factory with can_sell=False is denied /api/access/inventory (403)
        self.assertEqual(self.client.get("/api/access/inventory").status_code, 403)
        self.assertEqual(self.client.get("/api/access/find-part").status_code, 200)

        # GET & PATCH /api/business/profile
        res_bp = self.client.get("/api/business/profile")
        self.assertEqual(res_bp.status_code, 200)
        self.assertEqual(res_bp.get_json()["business_profile"]["city"], "Nagpur")

        res_bp_patch = self.client.patch(
            "/api/business/profile",
            json={"city": "Hingna, Nagpur", "gstin": "27AAACA1234A1Z5"},
        )
        self.assertEqual(res_bp_patch.status_code, 200)
        self.assertEqual(
            res_bp_patch.get_json()["business_profile"]["city"], "Hingna, Nagpur"
        )

        # Register dealer_supplier (default can_buy=False, can_sell=True)
        self.client.post("/api/auth/logout")
        res_dealer = self.client.post(
            "/api/auth/register",
            json={
                "user_id": "dealer_nagpur",
                "password": "secret123",
                "name": "Nagpur Industrial",
                "role": "dealer_supplier",
                "can_buy": False,
                "can_sell": True,
            },
        )
        self.assertEqual(res_dealer.status_code, 201)

        # Dealer can access inventory (200), denied find-part (403)
        self.assertEqual(self.client.get("/api/access/inventory").status_code, 200)
        self.assertEqual(self.client.get("/api/access/find-part").status_code, 403)


if __name__ == "__main__":
    unittest.main()
