import json
from datetime import datetime, time, timedelta

from django.test import Client, TestCase, override_settings
from django.utils import timezone

from .models import Master, Salon, Service, User


class BookingApiRequestTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.owner = self.create_user("owner@example.com", User.Roles.SALON_OWNER)
        self.client_user = self.create_user("client@example.com", User.Roles.CLIENT)
        self.master_user = self.create_user("master@example.com", User.Roles.MASTER)
        self.salon = Salon.objects.create(
            owner=self.owner,
            name="Test Salon",
            address="Tashkent",
            description="Test salon",
        )
        self.master = Master.objects.create(
            user=self.master_user,
            salon=self.salon,
            specialty="Hair stylist",
        )
        self.service = Service.objects.create(
            salon=self.salon,
            name="Hair styling",
            price=100000,
            duration_minutes=30,
        )

    @staticmethod
    def create_user(email, role):
        user = User(email=email, name=email.split("@")[0], role=role)
        user.set_password("Test-password-123")
        user.save()
        return user

    def csrf_headers(self):
        origin = "http://127.0.0.1:5173"
        response = self.client.get("/api/csrf/", HTTP_ORIGIN=origin)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)
        return {
            "HTTP_X_CSRFTOKEN": response.json()["csrfToken"],
            "HTTP_ORIGIN": origin,
        }

    def test_bootstrap_returns_csrf_token_for_cross_origin_frontend(self):
        origin = "https://chiroy-frontend.vercel.app"
        with override_settings(
            CORS_ALLOWED_ORIGINS=[origin],
            CSRF_TRUSTED_ORIGINS=[origin],
        ):
            response = self.client.get("/api/bootstrap/", HTTP_ORIGIN=origin)
            self.assertEqual(response.status_code, 200)
            self.assertTrue(response.json()["csrfToken"])
            self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)
            self.assertIn("csrftoken", response.cookies)

            post_response = self.client.post(
                "/api/auth/login/",
                {"email": "client@example.com", "password": "wrong"},
                HTTP_ORIGIN=origin,
                HTTP_X_CSRFTOKEN=response.json()["csrfToken"],
            )
        self.assertNotEqual(post_response.status_code, 403, post_response.content)

    def booking_datetime(self, hour):
        day = timezone.localdate() + timedelta(days=2)
        while day.weekday() == 6:
            day += timedelta(days=1)
        value = timezone.make_aware(
            datetime.combine(day, time(hour)),
            timezone.get_current_timezone(),
        )
        return value.strftime("%Y-%m-%dT%H:%M")

    def test_registration_accepts_form_data_and_checks_password_confirmation(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "role": User.Roles.CLIENT,
                "name": "New Client",
                "email": "new-client@example.com",
                "password1": "Test-password-123",
                "password2": "Test-password-123",
            },
            **self.csrf_headers(),
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["user"]["is_authenticated"])

        mismatch_response = self.client.post(
            "/api/auth/register/",
            json.dumps({
                "role": User.Roles.CLIENT,
                "name": "Another Client",
                "email": "another-client@example.com",
                "password1": "Test-password-123",
                "password2": "different-password",
            }),
            content_type="application/json",
            **self.csrf_headers(),
        )
        self.assertEqual(mismatch_response.status_code, 400)
        self.assertIn("password2", mismatch_response.json()["errors"])

    def test_login_accepts_form_data_and_json(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": self.client_user.email, "password": "Test-password-123"},
            **self.csrf_headers(),
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["user"]["is_authenticated"])

        self.client.logout()
        json_response = self.client.post(
            "/api/auth/login/",
            json.dumps({"email": self.client_user.email, "password": "Test-password-123"}),
            content_type="application/json",
            **self.csrf_headers(),
        )
        self.assertEqual(json_response.status_code, 200)
        self.assertTrue(json_response.json()["user"]["is_authenticated"])

    def test_booking_accepts_form_data_and_json(self):
        self.client.force_login(self.client_user, backend="core.backends.EmailBackend")
        csrf = self.csrf_headers()
        form_response = self.client.post(
            "/api/bookings/",
            {
                "master_id": str(self.master.id),
                "service": str(self.service.id),
                "booking_time": self.booking_datetime(10),
            },
            **csrf,
        )
        self.assertEqual(form_response.status_code, 200, form_response.content)

        json_response = self.client.post(
            "/api/bookings/",
            json.dumps({
                "master_id": self.master.id,
                "service": self.service.id,
                "booking_time": self.booking_datetime(11),
            }),
            content_type="application/json",
            **csrf,
        )
        self.assertEqual(json_response.status_code, 200, json_response.content)
        self.assertEqual(json_response.json()["booking"]["status"], "pending")

    def test_master_booking_attempt_returns_actionable_json_error(self):
        self.client.force_login(self.master_user, backend="core.backends.EmailBackend")
        response = self.client.post(
            "/api/bookings/",
            {
                "master_id": str(self.master.id),
                "service": str(self.service.id),
                "booking_time": self.booking_datetime(10),
            },
            **self.csrf_headers(),
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["detail"], "Only clients can create bookings.")

    def test_csrf_rejections_use_json_errors(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "client@example.com", "password": "wrong"},
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "csrf_failed")
