import json
from datetime import datetime, time, timedelta

from django.test import Client, TestCase, override_settings
from django.utils import timezone
from rest_framework.authtoken.models import Token

from .models import Master, Salon, Service, User


class BookingApiTokenAuthenticationTests(TestCase):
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

    def token_headers(self, user=None):
        token, _ = Token.objects.get_or_create(user=user or self.client_user)
        return {"HTTP_AUTHORIZATION": f"Token {token.key}"}

    def test_bootstrap_recognizes_cross_origin_token_authentication(self):
        origin = "https://chiroy-frontend.vercel.app"
        with override_settings(
            CORS_ALLOWED_ORIGINS=[origin],
            CSRF_TRUSTED_ORIGINS=[origin],
        ):
            response = self.client.get(
                "/api/bootstrap/",
                HTTP_ORIGIN=origin,
                **self.token_headers(),
            )
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()["user"]["id"], self.client_user.id)
            self.assertTrue(response.json()["user"]["is_authenticated"])
            self.assertNotIn("csrfToken", response.json())
            self.assertEqual(response.headers["Access-Control-Allow-Origin"], origin)

            dashboard = self.client.get(
                "/api/dashboard/",
                HTTP_ORIGIN=origin,
                **self.token_headers(),
            )
            self.assertEqual(dashboard.status_code, 200)
            self.assertEqual(dashboard.json()["user"]["id"], self.client_user.id)

    def test_invalid_token_is_rejected(self):
        response = self.client.get(
            "/api/bootstrap/",
            HTTP_AUTHORIZATION="Token invalid",
        )
        self.assertEqual(response.status_code, 401)
        self.assertIn("WWW-Authenticate", response)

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
            "/api/register/",
            {
                "role": User.Roles.CLIENT,
                "name": "New Client",
                "email": "new-client@example.com",
                "password1": "Test-password-123",
                "password2": "Test-password-123",
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["user"]["is_authenticated"])
        self.assertTrue(response.json()["token"])
        self.assertTrue(Token.objects.filter(user__email="new-client@example.com").exists())

        mismatch_response = self.client.post(
            "/api/register/",
            json.dumps({
                "role": User.Roles.CLIENT,
                "name": "Another Client",
                "email": "another-client@example.com",
                "password1": "Test-password-123",
                "password2": "different-password",
            }),
            content_type="application/json",
        )
        self.assertEqual(mismatch_response.status_code, 400)
        self.assertIn("password2", mismatch_response.json()["errors"])

    def test_login_accepts_form_data_and_json(self):
        response = self.client.post(
            "/api/login/",
            {"email": self.client_user.email, "password": "Test-password-123"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["user"]["is_authenticated"])
        self.assertTrue(response.json()["token"])

        json_response = self.client.post(
            "/api/auth/login/",
            json.dumps({"email": self.client_user.email, "password": "Test-password-123"            }),
            content_type="application/json",
        )
        self.assertEqual(json_response.status_code, 200)
        self.assertTrue(json_response.json()["user"]["is_authenticated"])
        self.assertEqual(json_response.json()["token"], response.json()["token"])

    def test_booking_accepts_form_data_and_json(self):
        form_response = self.client.post(
            "/api/bookings/",
            {
                "master_id": str(self.master.id),
                "service": str(self.service.id),
                "booking_time": self.booking_datetime(10),
            },
            **self.token_headers(),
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
            **self.token_headers(),
        )
        self.assertEqual(json_response.status_code, 200, json_response.content)
        self.assertEqual(json_response.json()["booking"]["status"], "pending")

    def test_master_booking_attempt_returns_actionable_json_error(self):
        response = self.client.post(
            "/api/bookings/",
            {
                "master_id": str(self.master.id),
                "service": str(self.service.id),
                "booking_time": self.booking_datetime(10),
            },
            **self.token_headers(self.master_user),
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["detail"], "Only clients can create bookings.")

    def test_login_and_api_mutations_do_not_require_csrf_cookie(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "client@example.com", "password": "wrong"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertNotEqual(response.json().get("code"), "csrf_failed")

    def test_logout_deletes_token(self):
        token, _ = Token.objects.get_or_create(user=self.client_user)
        response = self.client.post(
            "/api/logout/",
            HTTP_AUTHORIZATION=f"Token {token.key}",
        )
        self.assertEqual(response.status_code, 200)
        self.assertFalse(Token.objects.filter(user=self.client_user).exists())
