"""Backend tests for PartCategory, PartSequence, Part ID generation, and duplicate prevention."""

import os
import tempfile
import unittest

from app import create_app
from app.config import Config
from app.extensions import db
from app.services.part_id_service import seed_initial_catalogue_data


class PartsCatalogueTestCase(unittest.TestCase):
    """Integration tests for spare-part catalogue and unique ID system with local auth."""

    def setUp(self):
        self.db_fd, self.db_path = tempfile.mkstemp(suffix=".db")

        class TestConfig(Config):
            TESTING = True
            SECRET_KEY = "test-parts-secret-key-at-least-32-bytes"
            SQLALCHEMY_DATABASE_URI = f"sqlite:///{self.db_path}"

        self.app = create_app(TestConfig)
        self.client = self.app.test_client()
        with self.app.app_context():
            db.create_all()
            seed_initial_catalogue_data()

    def tearDown(self):
        with self.app.app_context():
            db.session.remove()
            db.drop_all()
            db.engine.dispose()
        os.close(self.db_fd)
        os.unlink(self.db_path)

    def _register_and_login(self, user_id: str):
        self.client.post("/api/auth/logout")
        res = self.client.post(
            "/api/auth/register",
            json={
                "user_id": user_id,
                "password": "password123",
                "name": user_id,
                "role": "factory",
            },
        )
        self.assertEqual(res.status_code, 201)

    def test_categories_and_demo_parts_seeded(self):
        res_cats = self.client.get("/api/parts/categories")
        self.assertEqual(res_cats.status_code, 200)
        cats = res_cats.get_json()["categories"]
        self.assertEqual(len(cats), 12)
        codes = {c["category_code"] for c in cats}
        self.assertTrue({"BRG", "SEN", "VLV", "MTR", "BLT", "HYD", "PNE", "ELE", "MEC", "AUT", "FST", "OTH"}.issubset(codes))

        res_parts = self.client.get("/api/parts")
        self.assertEqual(res_parts.status_code, 200)
        data = res_parts.get_json()
        self.assertEqual(data["total"], 5)
        self.assertTrue(all(p["is_demo"] for p in data["parts"]))

    def test_part_registration_sequential_ids_and_auth_enforcement(self):
        # Unauthenticated POST must return 401
        res_unauth = self.client.post(
            "/api/parts",
            json={"part_name": "Ball Bearing 6206", "category_code": "BRG"},
        )
        self.assertEqual(res_unauth.status_code, 401)

        self._register_and_login("user_creator_a")

        # Register BRG #3 (after 2 seeded BRG demo entries)
        res_1 = self.client.post(
            "/api/parts",
            json={
                "part_name": "Deep Groove Ball Bearing 6206-2RS",
                "category_code": "BRG",
                "manufacturer": "SKF",
                "model_number": "6206-2RS",
                "manufacturer_part_number": "SKF-6206-2RS",
                "description": "Sealed deep groove bearing",
                "technical_specifications": "30mm x 62mm x 16mm",
            },
        )
        self.assertEqual(res_1.status_code, 201)
        body_1 = res_1.get_json()
        self.assertEqual(body_1["part_code"], "PL-BRG-00003")
        self.assertEqual(body_1["part"]["created_by_user_id"], "user_creator_a")

        # Different manufacturer / model gets a distinct ID (PL-BRG-00004)
        res_2 = self.client.post(
            "/api/parts",
            json={
                "part_name": "Deep Groove Ball Bearing 6206-2RS",
                "category_code": "BRG",
                "manufacturer": "FAG",
                "model_number": "6206-2RSR",
                "manufacturer_part_number": "SKF-6206-2RS",
            },
        )
        self.assertEqual(res_2.status_code, 201)
        self.assertEqual(res_2.get_json()["part_code"], "PL-BRG-00004")

        # Switch to user_other_b
        self._register_and_login("user_other_b")

        # Duplicate pending MPN from same manufacturer is rejected (409)
        res_dup_pending = self.client.post(
            "/api/parts",
            json={
                "part_name": "Deep Groove Ball Bearing 6206-2RS",
                "category_code": "BRG",
                "manufacturer": "SKF",
                "model_number": "6206-2RS",
                "manufacturer_part_number": "skf-6206-2rs",
            },
        )
        self.assertEqual(res_dup_pending.status_code, 409)
        self.assertEqual(res_dup_pending.get_json()["existing_part_code"], "PL-BRG-00003")

        # Non-creator cannot PATCH (403)
        res_forbidden_patch = self.client.patch(
            "/api/parts/PL-BRG-00003",
            json={"identification_status": "verified"},
        )
        self.assertEqual(res_forbidden_patch.status_code, 403)

        # Creator marks PL-BRG-00003 verified (200)
        self.client.post("/api/auth/login", json={"user_id": "user_creator_a", "password": "password123"})
        res_verify = self.client.patch(
            "/api/parts/PL-BRG-00003",
            json={"identification_status": "verified", "description": "Updated verified spec"},
        )
        self.assertEqual(res_verify.status_code, 200)
        self.assertEqual(res_verify.get_json()["part"]["identification_status"], "verified")

        # Same verified manufacturer + MPN reuses existing Part ID (200, reused=True)
        self.client.post("/api/auth/login", json={"user_id": "user_other_b", "password": "password123"})
        res_reuse = self.client.post(
            "/api/parts",
            json={
                "part_name": "Ball Bearing 6206",
                "category_code": "BRG",
                "manufacturer": "SKF",
                "model_number": "6206-2RS",
                "manufacturer_part_number": "SKF-6206-2RS",
            },
        )
        self.assertEqual(res_reuse.status_code, 200)
        self.assertTrue(res_reuse.get_json()["reused"])
        self.assertEqual(res_reuse.get_json()["part_code"], "PL-BRG-00003")

        # Insufficient info (no MPN) creates new pending_review entry instead of merging
        res_insufficient = self.client.post(
            "/api/parts",
            json={
                "part_name": "Ball Bearing 6206",
                "category_code": "BRG",
                "manufacturer": "SKF",
            },
        )
        self.assertEqual(res_insufficient.status_code, 201)
        self.assertEqual(res_insufficient.get_json()["part_code"], "PL-BRG-00005")
        self.assertEqual(res_insufficient.get_json()["part"]["identification_status"], "pending_review")

    def test_search_filter_details_and_health(self):
        res_id = self.client.get("/api/parts?q=PL-SEN-00001")
        self.assertEqual(res_id.status_code, 200)
        self.assertEqual(res_id.get_json()["total"], 1)
        self.assertEqual(res_id.get_json()["parts"][0]["part_name"], "Proximity Sensor")

        res_brg = self.client.get("/api/parts?category=BRG")
        self.assertEqual(res_brg.status_code, 200)
        self.assertEqual(res_brg.get_json()["total"], 2)

        res_detail = self.client.get("/api/parts/PL-MTR-00001")
        self.assertEqual(res_detail.status_code, 200)
        self.assertEqual(res_detail.get_json()["part"]["part_name"], "Industrial AC Motor")

        res_health = self.client.get("/api/health")
        self.assertEqual(res_health.status_code, 200)
        self.assertEqual(res_health.get_json()["database"], "connected")


if __name__ == "__main__":
    unittest.main()
