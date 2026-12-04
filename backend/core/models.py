from datetime import timedelta
from decimal import Decimal

from django.contrib.auth.base_user import BaseUserManager
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Avg, Q
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, name, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        if not name:
            raise ValueError("Name is required")
        email = self.normalize_email(email)
        user = self.model(email=email, name=name, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, name="Admin", password=None, **extra_fields):
        extra_fields.setdefault("role", User.Roles.ADMIN)
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        return self.create_user(email=email, name=name, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    class Roles(models.TextChoices):
        ADMIN = "admin", "Admin"
        SALON_OWNER = "salon_owner", "Salon owner"
        MASTER = "master", "Master"
        CLIENT = "client", "Client"

    name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.CLIENT)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["name"]

    def save(self, *args, **kwargs):
        if self.role == self.Roles.ADMIN:
            self.is_staff = True
        super().save(*args, **kwargs)

    @property
    def owned_salon(self):
        return self.owned_salons.first()

    @property
    def is_salon_owner_role(self):
        return self.role == self.Roles.SALON_OWNER

    def __str__(self):
        return f"{self.name} ({self.email})"


class Salon(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="owned_salons", null=True, blank=True)
    name = models.CharField(max_length=180)
    address = models.CharField(max_length=255)
    district = models.CharField(max_length=80, blank=True, default="")
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    def clean(self):
        if not self.owner_id:
            raise ValidationError({"owner": "Salon owner is required."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    @classmethod
    def visible_to(cls, user):
        queryset = cls.objects.select_related("owner")
        if not user or not user.is_authenticated:
            return queryset
        if user.is_superuser or user.role == User.Roles.ADMIN:
            return queryset
        if user.role == User.Roles.SALON_OWNER:
            return queryset.filter(owner=user)
        if user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            return queryset.filter(pk=user.master_profile.salon_id)
        if user.role == User.Roles.MASTER:
            return queryset.none()
        return queryset

    @property
    def photos(self):
        return Photo.objects.filter(target_type=Photo.TargetTypes.SALON, target_id=self.id)


class Master(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="master_profile")
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name="masters")
    specialty = models.CharField(max_length=180)
    bio = models.TextField(blank=True)
    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal("0.00"))
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["user__name"]

    def __str__(self):
        return f"{self.user.name} - {self.specialty}"

    @classmethod
    def visible_to(cls, user):
        queryset = cls.objects.select_related("user", "salon", "salon__owner")
        if not user or not user.is_authenticated:
            return queryset
        if user.is_superuser or user.role == User.Roles.ADMIN:
            return queryset
        if user.role == User.Roles.SALON_OWNER:
            return queryset.filter(salon__owner=user)
        if user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            return queryset.filter(pk=user.master_profile.pk)
        if user.role == User.Roles.MASTER:
            return queryset.none()
        return queryset

    @property
    def reviews(self):
        return Review.objects.filter(booking__master=self).select_related("booking__client")

    @property
    def photos(self):
        return Photo.objects.filter(target_type=Photo.TargetTypes.MASTER_WORK, target_id=self.id)

    def recalculate_rating(self):
        average = self.reviews.aggregate(avg=Avg("rating")).get("avg") or 0
        self.rating_avg = Decimal(str(round(float(average), 2)))
        self.save(update_fields=["rating_avg"])


class Service(models.Model):
    salon = models.ForeignKey(Salon, on_delete=models.CASCADE, related_name="services")
    name = models.CharField(max_length=160)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    duration_minutes = models.PositiveIntegerField(default=60)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} - {self.salon.name}"

    @classmethod
    def visible_to(cls, user):
        queryset = cls.objects.select_related("salon", "salon__owner")
        if not user or not user.is_authenticated:
            return queryset
        if user.is_superuser or user.role == User.Roles.ADMIN:
            return queryset
        if user.role == User.Roles.SALON_OWNER:
            return queryset.filter(salon__owner=user)
        if user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            return queryset.filter(salon=user.master_profile.salon)
        if user.role == User.Roles.MASTER:
            return queryset.none()
        return queryset


class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"
        COMPLETED = "completed", "Completed"
        CANCELLED = "cancelled", "Cancelled"

    client = models.ForeignKey(User, on_delete=models.CASCADE, related_name="client_bookings")
    master = models.ForeignKey(Master, on_delete=models.CASCADE, related_name="bookings")
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="bookings")
    booking_time = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-booking_time"]
        constraints = [
            models.CheckConstraint(check=Q(booking_time__isnull=False), name="booking_time_required"),
        ]

    def __str__(self):
        return f"{self.client.name} with {self.master.user.name} at {self.booking_time}"

    @classmethod
    def visible_to(cls, user):
        queryset = cls.objects.select_related("client", "master__user", "master__salon__owner", "service")
        if not user or not user.is_authenticated:
            return queryset.none()
        if user.is_superuser or user.role == User.Roles.ADMIN:
            return queryset
        if user.role == User.Roles.SALON_OWNER:
            return queryset.filter(master__salon__owner=user)
        if user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            return queryset.filter(master=user.master_profile)
        if user.role == User.Roles.MASTER:
            return queryset.none()
        return queryset.filter(client=user)

    def clean(self):
        errors = {}
        if self.service_id and self.master_id:
            # only validate cross-entity constraints if master is present
            try:
                if self.service.salon_id != self.master.salon_id:
                    errors["service"] = "Selected service must belong to the same salon as the master."
            except Exception:
                pass
        if self.status in {self.Status.PENDING, self.Status.ACCEPTED} and self.booking_time and self.booking_time < timezone.now() - timedelta(minutes=1):
            errors["booking_time"] = "Booking time must be in the future for pending or accepted bookings."
        if self.status in {self.Status.PENDING, self.Status.ACCEPTED, self.Status.COMPLETED} and self.booking_time and self.master_id and self.service_id:
            conflicts = Booking.objects.filter(
                master_id=self.master_id,
                status__in=[self.Status.PENDING, self.Status.ACCEPTED, self.Status.COMPLETED],
            )
            if self.pk:
                conflicts = conflicts.exclude(pk=self.pk)
            new_end = self.booking_time + timedelta(minutes=self.service.duration_minutes)
            for existing in conflicts.select_related("service"):
                existing_end = existing.booking_time + timedelta(minutes=existing.service.duration_minutes)
                if self.booking_time < existing_end and existing.booking_time < new_end:
                    errors["booking_time"] = "This master already has a booking during that time."
                    break
        if errors:
            raise ValidationError(errors)

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)


class Photo(models.Model):
    class TargetTypes(models.TextChoices):
        SALON = "salon", "Salon"
        MASTER_WORK = "master_work", "Master Work"

    target_type = models.CharField(max_length=20, choices=TargetTypes.choices)
    target_id = models.PositiveIntegerField()
    image_url = models.URLField(max_length=5000)
    caption = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.target_type} photo #{self.target_id}"


class Review(models.Model):
    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name="review")
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Review {self.rating}/5 for booking #{self.booking_id}"

    def clean(self):
        if self.booking_id and self.booking.status != Booking.Status.COMPLETED:
            raise ValidationError({"booking": "You can only review a completed booking."})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)
