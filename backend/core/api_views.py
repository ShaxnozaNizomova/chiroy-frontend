import json
from datetime import datetime, time, timedelta

from django.core.exceptions import ValidationError
from django.db.models import Q
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from django.views import View
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.utils.decorators import method_decorator
from rest_framework.authtoken.models import Token

from .forms import BookingForm, LoginForm, RegisterForm, ReviewForm
from .models import Booking, Master, Photo, Review, Salon, Service, User
from .serializers import BookingSerializer, MasterSerializer, PhotoSerializer, ReviewSerializer, SalonSerializer, ServiceSerializer


def _json_error(message, status=400, errors=None):
    payload = {"detail": message}
    if errors:
        payload["errors"] = errors
    return JsonResponse(payload, status=status)


def _request_data(request):
    if request.content_type != "application/json":
        return request.POST, None
    try:
        payload = json.loads(request.body or b"{}")
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None, "Request body must contain valid JSON."
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."
    return payload, None


def _form_errors(form):
    errors = {
        field: [str(error) for error in field_errors]
        for field, field_errors in form.errors.items()
        if field != "__all__"
    }
    non_field_errors = [str(error) for error in form.non_field_errors()]
    if non_field_errors:
        errors["non_field_errors"] = non_field_errors
    return errors


def csrf_failure(request, reason=""):
    if request.path.startswith("/api/"):
        return JsonResponse({
            "detail": "CSRF verification failed. Refresh the page and check the frontend origin configuration.",
            "code": "csrf_failed",
        }, status=403)
    from django.views.csrf import csrf_failure as default_csrf_failure

    return default_csrf_failure(request, reason=reason)


def _user_payload(user):
    if not user.is_authenticated:
        return {"is_authenticated": False}
    return {
        "is_authenticated": True,
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "is_superuser": user.is_superuser,
    }


def _visible_review_queryset(user):
    if not user.is_authenticated:
        return Review.objects.none()
    visible_bookings = Booking.visible_to(user)
    return Review.objects.filter(booking__in=visible_bookings).select_related("booking__client", "booking__master__user")


def _master_schedule(master, start_date=None, days=7, service=None):
    start_date = start_date or timezone.localdate()
    days = max(1, min(days, 14))
    duration = service.duration_minutes if service else 30
    start_time = time(10)
    closing_time = time(19)
    schedule = []
    range_start = timezone.make_aware(
        datetime.combine(start_date, time.min),
        timezone.get_current_timezone(),
    )
    range_end = range_start + timedelta(days=days)
    bookings_by_date = {}
    bookings = Booking.objects.filter(
        master=master,
        booking_time__gte=range_start,
        booking_time__lt=range_end,
        status__in=[Booking.Status.PENDING, Booking.Status.ACCEPTED, Booking.Status.COMPLETED],
    ).select_related("service")
    for booking in bookings:
        local_start = timezone.localtime(booking.booking_time)
        bookings_by_date.setdefault(local_start.date(), []).append(
            (
                booking.booking_time,
                booking.booking_time + timedelta(minutes=booking.service.duration_minutes),
            )
        )

    for day_offset in range(days):
        current_date = start_date + timedelta(days=day_offset)
        occupied = bookings_by_date.get(current_date, [])
        is_working_day = current_date.weekday() != 6
        if not is_working_day:
            schedule.append({
                "date": current_date.isoformat(),
                "weekday": current_date.weekday(),
                "working_hours": "Closed",
                "slots": [],
            })
            continue
        cursor = timezone.make_aware(
            datetime.combine(current_date, start_time),
            timezone.get_current_timezone(),
        )
        closing = timezone.make_aware(
            datetime.combine(current_date, closing_time),
            timezone.get_current_timezone(),
        )
        slots = []
        while cursor + timedelta(minutes=duration) <= closing:
            slot_end = cursor + timedelta(minutes=duration)
            is_booked = any(
                cursor < occupied_end and occupied_start < slot_end
                for occupied_start, occupied_end in occupied
            )
            status = "booked" if is_booked else (
                "unavailable" if cursor <= timezone.now() else "available"
            )
            local_cursor = timezone.localtime(cursor)
            slots.append({
                "value": local_cursor.strftime("%Y-%m-%dT%H:%M"),
                "label": local_cursor.strftime("%H:%M"),
                "status": status,
            })
            cursor += timedelta(minutes=30)

        schedule.append({
            "date": current_date.isoformat(),
            "weekday": current_date.weekday(),
            "working_hours": f"{start_time.strftime('%H:%M')}–{closing_time.strftime('%H:%M')}",
            "slots": slots,
        })
    return schedule


def _schedule_service(master):
    return master.salon.services.order_by("duration_minutes", "id").first()


def _master_schedule_payload(master):
    service = _schedule_service(master)
    return {
        "service_id": service.id if service else None,
        "schedule": _master_schedule(master, service=service),
    }


@method_decorator(csrf_exempt, name="dispatch")
class CsrfView(View):
    def get(self, request):
        return JsonResponse({"csrfToken": get_token(request)})


@method_decorator(csrf_exempt, name="dispatch")
class BootstrapView(View):
    def get(self, request):
        user = request.user
        salons = Salon.visible_to(user).prefetch_related("services", "masters__user", "owner")
        masters = Master.visible_to(user).prefetch_related("salon__services")
        services = Service.visible_to(user).select_related("salon")
        master_schedules = {
            str(master.id): _master_schedule_payload(master)
            for master in masters
        }
        bookings = Booking.visible_to(user)
        reviews = _visible_review_queryset(user)

        payload = {
            "user": _user_payload(user),
            "salonsCount": salons.count(),
            "mastersCount": masters.count(),
            "servicesCount": services.count(),
            "bookingsCount": bookings.count(),
            "reviewsCount": reviews.count(),
            "featuredMasters": MasterSerializer(masters.order_by("-rating_avg")[:4], many=True).data,
            "availableServices": list(services.values_list("name", flat=True).distinct().order_by("name")),
            "latestReviews": ReviewSerializer(reviews[:10], many=True).data,
            "salons": SalonSerializer(salons, many=True).data,
            "masters": MasterSerializer(masters, many=True).data,
            "services": ServiceSerializer(services, many=True).data,
            "bookings": BookingSerializer(bookings, many=True).data,
            "photos": PhotoSerializer(Photo.objects.all(), many=True).data,
            "masterSchedules": master_schedules,
            "districts": list(
                salons.exclude(district="")
                .values_list("district", flat=True)
                .distinct()
                .order_by("district")
            ),
        }
        return JsonResponse(payload)


@method_decorator(csrf_exempt, name="dispatch")
class DashboardView(View):
    def get(self, request):
        if not request.user.is_authenticated:
            return _json_error("Authentication required.", status=401)

        user = request.user
        visible_salons = Salon.visible_to(user)
        visible_masters = Master.visible_to(user)
        visible_services = Service.visible_to(user)
        visible_bookings = Booking.visible_to(user)
        visible_reviews = _visible_review_queryset(user)

        payload = {
            "user": _user_payload(user),
            "role": user.role,
            "salonsCount": visible_salons.count(),
            "mastersCount": visible_masters.count(),
            "servicesCount": visible_services.count(),
            "bookingsCount": visible_bookings.count(),
            "reviewsCount": visible_reviews.count(),
            "salons": SalonSerializer(visible_salons, many=True).data,
            "masters": MasterSerializer(visible_masters, many=True).data,
            "services": ServiceSerializer(visible_services, many=True).data,
            "bookings": BookingSerializer(visible_bookings, many=True).data,
            "reviews": ReviewSerializer(visible_reviews, many=True).data,
        }

        if user.role == User.Roles.SALON_OWNER:
            salon = user.owned_salon
            payload["ownedSalon"] = SalonSerializer(salon).data if salon else None
            payload["ownedServices"] = ServiceSerializer(salon.services.all(), many=True).data if salon else []
            payload["ownedMasters"] = MasterSerializer(salon.masters.select_related("user"), many=True).data if salon else []
            payload["ownedBookings"] = BookingSerializer(
                visible_bookings.filter(master__salon=salon).select_related("client", "master__user", "service"),
                many=True,
            ).data if salon else []
            payload["ownedPhotos"] = PhotoSerializer(salon.photos, many=True).data if salon else []
        elif user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            master = user.master_profile
            payload["masterProfile"] = MasterSerializer(master).data
            payload["pendingBookings"] = BookingSerializer(
                visible_bookings.filter(status=Booking.Status.PENDING).select_related("client", "master__user", "service"),
                many=True,
            ).data
            payload["confirmedBookings"] = BookingSerializer(
                visible_bookings.filter(status__in=[Booking.Status.ACCEPTED, Booking.Status.COMPLETED]).select_related("client", "master__user", "service"),
                many=True,
            ).data
        elif user.role == User.Roles.CLIENT:
            payload["clientBookings"] = BookingSerializer(
                visible_bookings.select_related("master__user", "service", "master__salon"),
                many=True,
            ).data
            payload["reviewableBookings"] = BookingSerializer(
                visible_bookings.filter(status=Booking.Status.COMPLETED).select_related("master__user", "service"),
                many=True,
            ).data
        else:
            payload["latestBookings"] = BookingSerializer(
                visible_bookings.select_related("client", "master__user", "service")[:10],
                many=True,
            ).data
            payload["latestReviews"] = ReviewSerializer(visible_reviews[:10], many=True).data

        return JsonResponse(payload)


@method_decorator(csrf_exempt, name="dispatch")
class LoginAPIView(View):
    def post(self, request):
        data, error = _request_data(request)
        if error:
            return _json_error(error)
        form = LoginForm(data, request=request)
        if not form.is_valid():
            return _json_error("Invalid login details.", errors=_form_errors(form))
        token, _ = Token.objects.get_or_create(user=form.user)
        return JsonResponse({
            "detail": "You are now signed in.",
            "user": _user_payload(form.user),
            "token": token.key,
        })


@method_decorator(csrf_exempt, name="dispatch")
class RegisterAPIView(View):
    def post(self, request):
        data, error = _request_data(request)
        if error:
            return _json_error(error)
        form = RegisterForm(data, request.FILES, request=request)
        if not form.is_valid():
            return _json_error("Registration failed.", errors=_form_errors(form))

        try:
            user = form.save()
        except ValidationError as validation_error:
            errors = getattr(validation_error, "message_dict", None)
            if errors is None:
                errors = {"non_field_errors": validation_error.messages}
            return _json_error("Registration could not be completed.", errors=errors)
        token, _ = Token.objects.get_or_create(user=user)
        payload = {
            "detail": "Welcome to Chiroy.uz",
            "user": _user_payload(user),
            "token": token.key,
        }
        if hasattr(form, "created_salon"):
            payload["createdSalon"] = SalonSerializer(form.created_salon).data
        if hasattr(form, "created_master"):
            payload["createdMaster"] = MasterSerializer(form.created_master).data
        return JsonResponse(payload)


@method_decorator(csrf_exempt, name="dispatch")
class LogoutAPIView(View):
    def post(self, request):
        if request.user.is_authenticated:
            Token.objects.filter(user=request.user).delete()
        return JsonResponse({"detail": "You have been signed out."})


@method_decorator(csrf_exempt, name="dispatch")
class BookingCreateAPIView(View):
    def post(self, request):
        data, error = _request_data(request)
        if error:
            return _json_error(error)
        if not request.user.is_authenticated:
            return _json_error("You are not registered. Please register to book.", status=401)
        if request.user.role != User.Roles.CLIENT and not request.user.is_superuser:
            return _json_error("Only clients can create bookings.", status=403)

        master_id = data.get("master_id")
        if not str(master_id or "").isdigit():
            return _json_error("Choose a valid master.", errors={"master_id": ["This field is required."]})
        master = get_object_or_404(Master.objects.select_related("user", "salon"), pk=master_id)
        form = BookingForm(data, master=master)
        if not form.is_valid():
            return _json_error("Booking could not be created.", errors=_form_errors(form))

        booking = form.save(commit=False)
        booking.client = request.user
        booking.master = master
        booking.status = Booking.Status.PENDING
        try:
            booking.save()
        except ValidationError as validation_error:
            errors = getattr(validation_error, "message_dict", None)
            if errors is None:
                errors = {"non_field_errors": validation_error.messages}
            return _json_error("Booking could not be created.", errors=errors)
        return JsonResponse({"detail": "Your appointment has been booked.", "booking": BookingSerializer(booking).data})


@method_decorator(csrf_exempt, name="dispatch")
class BookingActionAPIView(View):
    def post(self, request, pk):
        data, error = _request_data(request)
        if error:
            return _json_error(error)
        if not request.user.is_authenticated:
            return _json_error("Authentication required.", status=401)
        booking = get_object_or_404(Booking.visible_to(request.user), pk=pk)
        action = data.get("action", "")
        is_master = hasattr(request.user, "master_profile") and request.user.master_profile == booking.master
        is_salon_owner = booking.master.salon.owner_id == request.user.id
        is_client = booking.client_id == request.user.id
        if not (is_master or is_salon_owner or is_client or request.user.is_superuser):
            return _json_error("You can only manage your own bookings.", status=403)

        if action == "cancel" and is_client and booking.status in {Booking.Status.PENDING, Booking.Status.ACCEPTED}:
            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status", "updated_at"])
            message = "Booking cancelled."
        elif action == "cancel" and (is_master or is_salon_owner or request.user.is_superuser) and booking.status in {Booking.Status.PENDING, Booking.Status.ACCEPTED}:
            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status", "updated_at"])
            message = "Booking cancelled."
        elif action == "reschedule" and is_client and booking.status in {Booking.Status.PENDING, Booking.Status.ACCEPTED}:
            try:
                new_time = datetime.fromisoformat(data.get("booking_time", ""))
                if timezone.is_naive(new_time):
                    new_time = timezone.make_aware(new_time, timezone.get_current_timezone())
                booking.booking_time = new_time
                booking.save(update_fields=["booking_time", "updated_at"])
            except (TypeError, ValueError):
                return _json_error("Choose a valid date and time.")
            except ValidationError as error:
                return _json_error("That time is unavailable.", errors=error.message_dict)
            message = "Booking rescheduled."
        elif action == "accept" and (is_master or is_salon_owner or request.user.is_superuser) and booking.status == Booking.Status.PENDING:
            booking.status = Booking.Status.ACCEPTED
            booking.save(update_fields=["status", "updated_at"])
            message = "Booking accepted."
        elif action == "reject" and (is_master or is_salon_owner or request.user.is_superuser) and booking.status == Booking.Status.PENDING:
            booking.status = Booking.Status.REJECTED
            booking.save(update_fields=["status", "updated_at"])
            message = "Booking rejected."
        elif action == "complete" and (is_master or is_salon_owner or request.user.is_superuser) and booking.status == Booking.Status.ACCEPTED:
            booking.status = Booking.Status.COMPLETED
            booking.save(update_fields=["status", "updated_at"])
            message = "Booking marked as completed."
        else:
            return _json_error("That status change is not allowed.", status=400)

        return JsonResponse({"detail": message, "booking": BookingSerializer(booking).data})


@method_decorator(csrf_exempt, name="dispatch")
class MasterAvailabilityAPIView(View):
    def get(self, request, pk):
        master = get_object_or_404(Master.objects.select_related("salon"), pk=pk)
        date_value = request.GET.get("date", "")
        start_date_value = request.GET.get("start_date", "")
        service_id = request.GET.get("service_id", "")
        try:
            service = master.salon.services.get(pk=service_id)
            selected_date = datetime.strptime(
                date_value or start_date_value or timezone.localdate().isoformat(),
                "%Y-%m-%d",
            ).date()
            days = 1 if date_value else int(request.GET.get("days", 7))
        except (TypeError, ValueError, Service.DoesNotExist):
            return _json_error("Choose a valid date and service.")

        schedule = _master_schedule(
            master,
            start_date=selected_date,
            days=days,
            service=service,
        )
        available_slots = [
            slot
            for day in schedule
            for slot in day["slots"]
            if slot["status"] == "available"
        ]
        return JsonResponse({
            "date": date_value or None,
            "service_id": service.id,
            "schedule": schedule,
            "slots": available_slots,
        })


@method_decorator(csrf_exempt, name="dispatch")
class ReviewCreateAPIView(View):
    def post(self, request):
        data, error = _request_data(request)
        if error:
            return _json_error(error)
        if not request.user.is_authenticated:
            return _json_error("Authentication required.", status=401)

        booking_id = data.get("booking_id")
        if not str(booking_id or "").isdigit():
            return _json_error("Choose a valid booking.", errors={"booking_id": ["This field is required."]})
        booking = get_object_or_404(Booking.visible_to(request.user), pk=booking_id)
        if request.user != booking.client and not request.user.is_superuser:
            return _json_error("You can only review your own booking.", status=403)
        if booking.status != Booking.Status.COMPLETED:
            return _json_error("Only completed bookings can be reviewed.", status=403)
        if hasattr(booking, "review"):
            return _json_error("This booking already has a review.", status=409)

        form = ReviewForm(data)
        if not form.is_valid():
            return _json_error("Review could not be saved.", errors=_form_errors(form))

        review = form.save(commit=False)
        review.booking = booking
        review.save()
        return JsonResponse({"detail": "Thank you for your review.", "review": ReviewSerializer(review).data})


@method_decorator(csrf_exempt, name="dispatch")
class SalonDetailAPIView(View):
    def get(self, request, pk):
        salon = get_object_or_404(Salon.visible_to(request.user).prefetch_related("services", "masters__user", "owner"), pk=pk)
        photos = Photo.objects.filter(target_type=Photo.TargetTypes.SALON, target_id=salon.id)
        masters = salon.masters.select_related("user", "salon").prefetch_related("salon__services")
        master_photos = Photo.objects.filter(
            target_type=Photo.TargetTypes.MASTER_WORK,
            target_id__in=masters.values_list("id", flat=True),
        )
        return JsonResponse({
            "salon": SalonSerializer(salon).data,
            "services": ServiceSerializer(salon.services.all(), many=True).data,
            "masters": MasterSerializer(masters, many=True).data,
            "masterSchedules": {
                str(master.id): _master_schedule_payload(master)
                for master in masters
            },
            "masterPhotos": PhotoSerializer(master_photos, many=True).data,
            "photos": PhotoSerializer(photos, many=True).data,
        })


@method_decorator(csrf_exempt, name="dispatch")
class MasterDetailAPIView(View):
    def get(self, request, pk):
        master = get_object_or_404(Master.visible_to(request.user).select_related("user", "salon"), pk=pk)
        photos = Photo.objects.filter(target_type=Photo.TargetTypes.MASTER_WORK, target_id=master.id)
        reviews = master.reviews.select_related("booking__client")
        schedule_service = _schedule_service(master)
        return JsonResponse({
            "master": MasterSerializer(master).data,
            "services": ServiceSerializer(master.salon.services.all(), many=True).data,
            "schedule": _master_schedule(master, service=schedule_service),
            "scheduleServiceId": schedule_service.id if schedule_service else None,
            "photos": PhotoSerializer(photos, many=True).data,
            "reviews": ReviewSerializer(reviews, many=True).data,
        })