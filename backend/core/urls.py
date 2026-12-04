from django.urls import path

from .views import (
    BookingActionView,
    BookingCreateView,
    CustomLoginView,
    DashboardView,
    HomeView,
    LogoutView,
    MasterDetailView,
    MasterListView,
    RegisterView,
    ReviewCreateView,
    SalonDetailView,
    SalonListView,
)

urlpatterns = [
    path("", HomeView.as_view(), name="home"),
    path("salons/", SalonListView.as_view(), name="salon_list"),
    path("salons/<int:pk>/", SalonDetailView.as_view(), name="salon_detail"),
    path("masters/", MasterListView.as_view(), name="master_list"),
    path("masters/<int:pk>/", MasterDetailView.as_view(), name="master_detail"),
    path("book/<int:master_id>/", BookingCreateView.as_view(), name="booking_create"),
    path("bookings/<int:pk>/<str:action>/", BookingActionView.as_view(), name="booking_action"),
    path("bookings/<int:booking_id>/review/", ReviewCreateView.as_view(), name="review_create"),
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", CustomLoginView.as_view(), name="login"),
    path("logout/", LogoutView.as_view(), name="logout"),
]
