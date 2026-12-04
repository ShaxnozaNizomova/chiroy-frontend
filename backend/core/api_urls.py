from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .api_views import (
    BookingActionAPIView,
    BookingCreateAPIView,
    BootstrapView,
    CsrfView,
    DashboardView,
    LogoutAPIView,
    LoginAPIView,
    MasterAvailabilityAPIView,
    MasterDetailAPIView,
    RegisterAPIView,
    ReviewCreateAPIView,
    SalonDetailAPIView,
)
from .views import BookingViewSet, MasterViewSet, PhotoViewSet, ReviewViewSet, SalonViewSet, ServiceViewSet


router = DefaultRouter()
router.register(r"salons", SalonViewSet, basename="salon")
router.register(r"masters", MasterViewSet, basename="master")
router.register(r"services", ServiceViewSet, basename="service")
router.register(r"bookings", BookingViewSet, basename="booking")
router.register(r"reviews", ReviewViewSet, basename="review")
router.register(r"photos", PhotoViewSet, basename="photo")

urlpatterns = [
    path("csrf/", CsrfView.as_view(), name="api_csrf"),
    path("bootstrap/", BootstrapView.as_view(), name="api_bootstrap"),
    path("dashboard/", DashboardView.as_view(), name="api_dashboard"),
    path("login/", LoginAPIView.as_view(), name="api_login_legacy"),
    path("register/", RegisterAPIView.as_view(), name="api_register_legacy"),
    path("logout/", LogoutAPIView.as_view(), name="api_logout_legacy"),
    path("auth/login/", LoginAPIView.as_view(), name="api_login"),
    path("auth/register/", RegisterAPIView.as_view(), name="api_register"),
    path("auth/logout/", LogoutAPIView.as_view(), name="api_logout"),
    path("salons/<int:pk>/", SalonDetailAPIView.as_view(), name="api_salon_detail"),
    path("masters/<int:pk>/", MasterDetailAPIView.as_view(), name="api_master_detail"),
    path("masters/<int:pk>/availability/", MasterAvailabilityAPIView.as_view(), name="api_master_availability"),
    path("bookings/", BookingCreateAPIView.as_view(), name="api_booking_create"),
    path("bookings/<int:pk>/action/", BookingActionAPIView.as_view(), name="api_booking_action"),
    path("reviews/", ReviewCreateAPIView.as_view(), name="api_review_create"),
    path("", include(router.urls)),
]
