from django.db.models import Avg, Count
from rest_framework import serializers

from .models import Booking, Master, Photo, Review, Salon, Service, User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "name", "email", "role"]


class SalonSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source="owner.name", read_only=True)
    rating_avg = serializers.SerializerMethodField()
    reviews_count = serializers.SerializerMethodField()

    def get_rating_avg(self, obj):
        average = Review.objects.filter(booking__master__salon=obj).aggregate(value=Avg("rating"))["value"]
        return round(float(average), 2) if average is not None else 0

    def get_reviews_count(self, obj):
        return Review.objects.filter(booking__master__salon=obj).aggregate(value=Count("id"))["value"]

    class Meta:
        model = Salon
        fields = [
            "id", "owner", "owner_name", "name", "address", "district",
            "description", "rating_avg", "reviews_count",
        ]


class ServiceSerializer(serializers.ModelSerializer):
    salon_name = serializers.CharField(source="salon.name", read_only=True)

    class Meta:
        model = Service
        fields = ["id", "salon", "salon_name", "name", "price", "duration_minutes"]


class MasterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="user.name", read_only=True)
    salon_name = serializers.CharField(source="salon.name", read_only=True)
    salon_district = serializers.CharField(source="salon.district", read_only=True)
    salon_owner_name = serializers.CharField(source="salon.owner.name", read_only=True)

    class Meta:
        model = Master
        fields = [
            "id", "name", "salon", "salon_name", "salon_district",
            "salon_owner_name", "specialty", "bio", "rating_avg",
        ]


class BookingSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    master_name = serializers.CharField(source="master.user.name", read_only=True)
    master_salon_name = serializers.CharField(source="master.salon.name", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    review = serializers.SerializerMethodField()

    def get_review(self, obj):
        review = getattr(obj, "review", None)
        return review.id if review else None

    class Meta:
        model = Booking
        fields = [
            "id",
            "client",
            "client_name",
            "master",
            "master_name",
            "master_salon_name",
            "service",
            "service_name",
            "booking_time",
            "status",
            "notes",
            "review",
        ]


class PhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Photo
        fields = ["id", "target_type", "target_id", "image_url", "caption"]


class ReviewSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="booking.client.name", read_only=True)
    master_name = serializers.CharField(source="booking.master.user.name", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "booking", "client_name", "master_name", "rating", "comment", "created_at"]
