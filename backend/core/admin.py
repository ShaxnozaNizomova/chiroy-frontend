from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .forms import UserAdminChangeForm, UserAdminCreationForm
from .models import Booking, Master, Photo, Review, Salon, Service, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    add_form = UserAdminCreationForm
    form = UserAdminChangeForm
    model = User
    list_display = ["email", "name", "role", "is_staff", "is_active"]
    list_filter = ["role", "is_staff", "is_active"]
    search_fields = ["email", "name"]
    ordering = ["email"]
    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("name", "role")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Important dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("name", "email", "role", "password1", "password2", "is_active", "is_staff"),
        }),
    )


class ServiceInline(admin.TabularInline):
    model = Service
    extra = 0


class MasterInline(admin.TabularInline):
    model = Master
    extra = 0


@admin.register(Salon)
class SalonAdmin(admin.ModelAdmin):
    list_display = ["name", "district", "owner", "address", "created_at"]
    search_fields = ["name", "district", "address", "description"]
    list_filter = ["district", "owner"]
    inlines = [ServiceInline, MasterInline]


@admin.register(Master)
class MasterAdmin(admin.ModelAdmin):
    list_display = ["user", "salon", "specialty", "rating_avg"]
    list_filter = ["salon", "salon__owner"]
    search_fields = ["user__name", "user__email", "specialty", "bio"]


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ["name", "salon", "price", "duration_minutes"]
    list_filter = ["salon", "salon__owner"]
    search_fields = ["name", "salon__name"]


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["client", "master", "service", "booking_time", "status"]
    list_filter = ["status", "master__salon", "master__salon__owner", "service"]
    search_fields = ["client__name", "client__email", "master__user__name", "service__name"]
    autocomplete_fields = ["client", "master", "service"]


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["booking", "rating", "created_at"]
    list_filter = ["rating"]
    search_fields = ["booking__client__name", "booking__master__user__name", "comment"]


@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ["target_type", "target_id", "caption", "created_at"]
    list_filter = ["target_type"]
    search_fields = ["caption", "image_url"]
