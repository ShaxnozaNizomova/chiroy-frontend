from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.mixins import LoginRequiredMixin
from django.db.models import Q
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse, reverse_lazy
from django.views import View
from django.views.generic import CreateView, DetailView, FormView, ListView, TemplateView

from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .forms import BookingForm, LoginForm, RegisterForm, ReviewForm
from .models import Booking, Master, Photo, Review, Salon, Service, User
from .serializers import BookingSerializer, MasterSerializer, PhotoSerializer, ReviewSerializer, SalonSerializer, ServiceSerializer


class HomeView(ListView):
    model = Salon
    template_name = "home.html"
    context_object_name = "salons"

    def get_queryset(self):
        queryset = Salon.visible_to(self.request.user).prefetch_related("services", "masters__user", "owner")
        search = self.request.GET.get("q", "").strip()
        service_name = self.request.GET.get("service", "").strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(address__icontains=search)
                | Q(description__icontains=search)
                | Q(services__name__icontains=search)
            )
        if service_name:
            queryset = queryset.filter(services__name__icontains=service_name)
        return queryset.distinct()

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["featured_masters"] = Master.visible_to(self.request.user).order_by("-rating_avg")[:4]
        context["service_filter"] = self.request.GET.get("service", "")
        context["query"] = self.request.GET.get("q", "")
        context["available_services"] = (
            Service.visible_to(self.request.user).values_list("name", flat=True).distinct().order_by("name")
        )
        return context


class SalonListView(ListView):
    model = Salon
    template_name = "salons_list.html"
    context_object_name = "salons"

    def get_queryset(self):
        queryset = Salon.visible_to(self.request.user).prefetch_related("services", "masters__user", "owner")
        search = self.request.GET.get("q", "").strip()
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(address__icontains=search)
                | Q(description__icontains=search)
                | Q(services__name__icontains=search)
            )
        return queryset.distinct()


class MasterListView(ListView):
    model = Master
    template_name = "masters_list.html"
    context_object_name = "masters"

    def get_queryset(self):
        queryset = Master.visible_to(self.request.user).prefetch_related("salon__services")
        search = self.request.GET.get("q", "").strip()
        if search:
            queryset = queryset.filter(
                Q(user__name__icontains=search)
                | Q(specialty__icontains=search)
                | Q(salon__name__icontains=search)
            )
        return queryset


class SalonDetailView(DetailView):
    model = Salon
    template_name = "salon_detail.html"
    context_object_name = "salon"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        salon = self.object
        context["services"] = salon.services.all()
        context["masters"] = salon.masters.select_related("user")
        context["photos"] = Photo.objects.filter(target_type=Photo.TargetTypes.SALON, target_id=salon.id)
        context["owner"] = salon.owner
        return context


class MasterDetailView(DetailView):
    model = Master
    template_name = "master_detail.html"
    context_object_name = "master"

    def get_queryset(self):
        return Master.visible_to(self.request.user)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        master = self.object
        context["services"] = master.salon.services.all()
        context["photos"] = Photo.objects.filter(target_type=Photo.TargetTypes.MASTER_WORK, target_id=master.id)
        context["reviews"] = master.reviews.select_related("booking__client")
        context["can_book"] = True
        return context


class RegisterView(FormView):
    template_name = "registration/register.html"
    form_class = RegisterForm
    success_url = reverse_lazy("dashboard")

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect("dashboard")
        return super().dispatch(request, *args, **kwargs)

    def form_valid(self, form):
        raw_password = form.cleaned_data.get("password1")
        user = form.save()
        authenticated = authenticate(self.request, username=user.email, password=raw_password)
        if authenticated is None:
            from django.conf import settings

            user.backend = settings.AUTHENTICATION_BACKENDS[0]
            login(self.request, user)
        else:
            login(self.request, authenticated)
        messages.success(self.request, "Welcome to Chiroy.uz")
        if user.role == User.Roles.SALON_OWNER and getattr(form, "created_salon", None):
            return redirect("dashboard")
        if user.role == User.Roles.MASTER and getattr(form, "created_master", None):
            return redirect("dashboard")
        return super().form_valid(form)

    def get_form_kwargs(self):
        kwargs = super().get_form_kwargs()
        kwargs.update({"request": self.request})
        return kwargs


class CustomLoginView(FormView):
    template_name = "registration/login.html"
    form_class = LoginForm
    success_url = reverse_lazy("dashboard")

    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            return redirect("dashboard")
        return super().dispatch(request, *args, **kwargs)

    def form_valid(self, form):
        # form.user was created using authenticate in LoginForm.clean and will have backend
        login(self.request, form.user)
        messages.success(self.request, "You are now signed in.")
        return super().form_valid(form)

    def get_form_kwargs(self):
        kwargs = super().get_form_kwargs()
        kwargs.update({"request": self.request})
        return kwargs


class LogoutView(View):
    def post(self, request):
        logout(request)
        messages.info(request, "You have been signed out.")
        return redirect("home")

    def get(self, request):
        return self.post(request)


class BookingCreateView(LoginRequiredMixin, CreateView):
    model = Booking
    form_class = BookingForm
    template_name = "booking_form.html"
    success_url = reverse_lazy("dashboard")

    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            messages.error(request, "You are not registered. Please register to book.")
            return redirect(f"{reverse('register')}?next={request.path}")
        if request.user.role != User.Roles.CLIENT and not request.user.is_superuser:
            return HttpResponseForbidden("Only clients can create bookings.")
        return super().dispatch(request, *args, **kwargs)

    def get_master(self):
        return get_object_or_404(Master.objects.select_related("user", "salon"), pk=self.kwargs["master_id"])

    def get_form_kwargs(self):
        kwargs = super().get_form_kwargs()
        kwargs["master"] = self.get_master()
        return kwargs

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["master"] = self.get_master()
        return context

    def form_valid(self, form):
        booking = form.save(commit=False)
        booking.client = self.request.user
        booking.master = self.get_master()
        booking.status = Booking.Status.PENDING
        booking.save()
        messages.success(self.request, "Your appointment has been booked.")
        return super().form_valid(form)


class DashboardView(LoginRequiredMixin, TemplateView):
    template_name = "dashboard.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        user = self.request.user
        context["role"] = user.role
        visible_salons = Salon.visible_to(user)
        visible_masters = Master.visible_to(user)
        visible_services = Service.visible_to(user)
        visible_bookings = Booking.visible_to(user)
        visible_reviews = Review.objects.filter(booking__in=visible_bookings).select_related("booking__client", "booking__master__user")
        context["salons_count"] = visible_salons.count()
        context["masters_count"] = visible_masters.count()
        context["services_count"] = visible_services.count()
        context["bookings_count"] = visible_bookings.count()
        context["reviews_count"] = visible_reviews.count()

        if user.role == User.Roles.SALON_OWNER:
            salon = user.owned_salon
            context["owned_salon"] = salon
            if salon:
                context["owned_services"] = salon.services.all()
                context["owned_masters"] = salon.masters.select_related("user")
                context["owned_bookings"] = Booking.visible_to(user).filter(master__salon=salon).select_related("client", "master__user", "service")
                context["owned_photos"] = salon.photos
        elif user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            master = user.master_profile
            context["master_profile"] = master
            context["pending_bookings"] = Booking.visible_to(user).filter(status=Booking.Status.PENDING)
            context["confirmed_bookings"] = Booking.visible_to(user).filter(status__in=[Booking.Status.ACCEPTED, Booking.Status.COMPLETED])
        elif user.role == User.Roles.CLIENT:
            context["client_bookings"] = visible_bookings.select_related("master__user", "service", "master__salon")
            context["reviewable_bookings"] = visible_bookings.filter(status=Booking.Status.COMPLETED).select_related("review", "master__user", "service")
        else:
            context["latest_bookings"] = visible_bookings.select_related("client", "master__user", "service")[:10]
            context["latest_reviews"] = visible_reviews[:10]
        if user.is_superuser or user.role == User.Roles.ADMIN:
            context["admin_url"] = reverse("admin:index")
        return context


class BookingActionView(LoginRequiredMixin, View):
    def post(self, request, pk, action):
        booking = get_object_or_404(Booking.visible_to(request.user), pk=pk)
        is_owner = hasattr(request.user, "master_profile") and request.user.master_profile == booking.master
        if request.user.role != User.Roles.MASTER and not request.user.is_superuser:
            return HttpResponseForbidden("Only masters can update booking status.")
        if not is_owner and not request.user.is_superuser:
            return HttpResponseForbidden("You can only manage your own bookings.")

        if action == "accept" and booking.status == Booking.Status.PENDING:
            booking.status = Booking.Status.ACCEPTED
            booking.save(update_fields=["status", "updated_at"])
            messages.success(request, "Booking accepted.")
        elif action == "reject" and booking.status == Booking.Status.PENDING:
            booking.status = Booking.Status.REJECTED
            booking.save(update_fields=["status", "updated_at"])
            messages.info(request, "Booking rejected.")
        elif action == "complete" and booking.status == Booking.Status.ACCEPTED:
            booking.status = Booking.Status.COMPLETED
            booking.save(update_fields=["status", "updated_at"])
            messages.success(request, "Booking marked as completed.")
        else:
            messages.warning(request, "That status change is not allowed.")
        return redirect("dashboard")


class ReviewCreateView(LoginRequiredMixin, FormView):
    template_name = "reviews/review_form.html"
    form_class = ReviewForm
    success_url = reverse_lazy("dashboard")

    def dispatch(self, request, *args, **kwargs):
        self.booking = get_object_or_404(Booking.visible_to(request.user), pk=kwargs["booking_id"])
        if request.user != self.booking.client and not request.user.is_superuser:
            return HttpResponseForbidden("You can only review your own booking.")
        if self.booking.status != Booking.Status.COMPLETED:
            return HttpResponseForbidden("Only completed bookings can be reviewed.")
        if hasattr(self.booking, "review"):
            messages.info(request, "This booking already has a review.")
            return redirect("dashboard")
        return super().dispatch(request, *args, **kwargs)

    def form_valid(self, form):
        review = form.save(commit=False)
        review.booking = self.booking
        review.save()
        messages.success(self.request, "Thank you for your review.")
        return super().form_valid(form)

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["booking"] = self.booking
        return context


class SalonViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SalonSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Salon.visible_to(self.request.user)


class MasterViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = MasterSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Master.visible_to(self.request.user)


class ServiceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Service.visible_to(self.request.user)


class BookingViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Booking.visible_to(self.request.user)


class ReviewViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Review.objects.select_related("booking__client", "booking__master__user")


class PhotoViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PhotoSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Photo.objects.all()
        if user.is_superuser or user.role == User.Roles.ADMIN:
            return Photo.objects.all()
        if user.role == User.Roles.SALON_OWNER:
            salon = user.owned_salon
            if not salon:
                return Photo.objects.none()
            return Photo.objects.filter(target_type=Photo.TargetTypes.SALON, target_id=salon.id) | Photo.objects.filter(target_type=Photo.TargetTypes.MASTER_WORK, target_id__in=salon.masters.values_list("id", flat=True))
        if user.role == User.Roles.MASTER and hasattr(user, "master_profile"):
            master = user.master_profile
            return Photo.objects.filter(target_type=Photo.TargetTypes.SALON, target_id=master.salon_id) | Photo.objects.filter(target_type=Photo.TargetTypes.MASTER_WORK, target_id=master.id)
        return Photo.objects.all()
