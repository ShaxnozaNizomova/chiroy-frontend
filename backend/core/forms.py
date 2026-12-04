import os
import uuid

from django import forms
from django.contrib.auth import authenticate
from django.core.files.storage import default_storage
from django.utils.text import slugify

from .models import Booking, Master, Photo, Review, Salon, Service, User


class MultipleFileInput(forms.ClearableFileInput):
    allow_multiple_selected = True


class MultipleFileField(forms.FileField):
    def clean(self, data, initial=None):
        if not data:
            return []
        if not isinstance(data, (list, tuple)):
            data = [data]
        cleaned = []
        for item in data:
            cleaned.append(super().clean(item, initial))
        return cleaned


class LoginForm(forms.Form):
    email = forms.EmailField(widget=forms.EmailInput(attrs={"placeholder": "Email address"}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={"placeholder": "Password"}))

    def __init__(self, *args, **kwargs):
        # accept request to pass through to authenticate
        self.request = kwargs.pop("request", None)
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned = super().clean()
        email = cleaned.get("email")
        password = cleaned.get("password")
        if email and password:
            if self.request is not None:
                self.user = authenticate(self.request, username=email, password=password)
            else:
                # fallback if no request provided
                self.user = authenticate(username=email, password=password)
            if self.user is None:
                raise forms.ValidationError("Invalid email or password.")
        return cleaned

class RegisterForm(forms.Form):
    role = forms.ChoiceField(
        choices=[
            (User.Roles.CLIENT, "Client"),
            (User.Roles.MASTER, "Master"),
            (User.Roles.SALON_OWNER, "Salon owner"),
        ],
        initial=User.Roles.CLIENT,
        label="Account type",
    )
    name = forms.CharField(max_length=120)
    email = forms.EmailField()
    password1 = forms.CharField(label="Password", widget=forms.PasswordInput)
    password2 = forms.CharField(label="Confirm password", widget=forms.PasswordInput)
    salon_name = forms.CharField(max_length=180, required=False)
    salon_address = forms.CharField(max_length=255, required=False)
    salon_district = forms.CharField(max_length=80, required=False)
    salon_description = forms.CharField(widget=forms.Textarea(attrs={"rows": 4}), required=False)
    salon_photos = MultipleFileField(widget=MultipleFileInput(), required=False)
    salon = forms.ModelChoiceField(queryset=Salon.objects.select_related("owner").all(), required=False)
    specialty = forms.CharField(max_length=180, required=False)
    bio = forms.CharField(widget=forms.Textarea(attrs={"rows": 4}), required=False)
    portfolio_photos = MultipleFileField(widget=MultipleFileInput(), required=False)

    def __init__(self, *args, **kwargs):
        self.request = kwargs.pop("request", None)
        super().__init__(*args, **kwargs)
        self.fields["salon"].queryset = Salon.objects.select_related("owner").order_by("name")

    def clean_email(self):
        email = self.cleaned_data["email"].lower().strip()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("A user with this email already exists.")
        return email

    def clean(self):
        cleaned = super().clean()
        password1 = cleaned.get("password1")
        password2 = cleaned.get("password2")
        if password1 and password2 and password1 != password2:
            self.add_error("password2", "Passwords do not match.")
        role = cleaned.get("role")
        salon = cleaned.get("salon")

        if role == User.Roles.SALON_OWNER:
            for field_name in ["salon_name", "salon_address", "salon_description"]:
                if not cleaned.get(field_name):
                    self.add_error(field_name, "This field is required for salon owner registration.")

        if role == User.Roles.MASTER:
            if not salon:
                self.add_error("salon", "Choose a salon to attach your master profile to.")
            if not cleaned.get("specialty"):
                self.add_error("specialty", "Specialty is required for master registration.")

        return cleaned

    def _store_photo(self, uploaded_file, prefix):
        if not self.request:
            raise RuntimeError("RegisterForm requires a request to store uploaded photos.")
        extension = os.path.splitext(uploaded_file.name)[1].lower() or ".jpg"
        safe_prefix = slugify(prefix) or "upload"
        storage_path = default_storage.save(f"reg_uploads/{safe_prefix}-{uuid.uuid4().hex}{extension}", uploaded_file)
        return self.request.build_absolute_uri(default_storage.url(storage_path))

    def save(self, commit=True):
        user = User(email=self.cleaned_data["email"], name=self.cleaned_data["name"], role=self.cleaned_data["role"])
        user.set_password(self.cleaned_data["password1"])
        if user.role == User.Roles.ADMIN:
            user.is_staff = True
        if commit:
            user.save()

        role = user.role
        if role == User.Roles.SALON_OWNER:
            salon = Salon.objects.create(
                owner=user,
                name=self.cleaned_data["salon_name"],
                address=self.cleaned_data["salon_address"],
                district=self.cleaned_data.get("salon_district", ""),
                description=self.cleaned_data["salon_description"],
            )
            for index, uploaded_file in enumerate(self.cleaned_data.get("salon_photos", []), start=1):
                Photo.objects.create(
                    target_type=Photo.TargetTypes.SALON,
                    target_id=salon.id,
                    image_url=self._store_photo(uploaded_file, f"{salon.name}-photo-{index}"),
                    caption=f"{salon.name} photo {index}",
                )
            self.created_salon = salon
        elif role == User.Roles.MASTER:
            salon = self.cleaned_data["salon"]
            master = Master.objects.create(
                user=user,
                salon=salon,
                specialty=self.cleaned_data["specialty"],
                bio=self.cleaned_data.get("bio", ""),
            )
            for index, uploaded_file in enumerate(self.cleaned_data.get("portfolio_photos", []), start=1):
                Photo.objects.create(
                    target_type=Photo.TargetTypes.MASTER_WORK,
                    target_id=master.id,
                    image_url=self._store_photo(uploaded_file, f"{user.name}-portfolio-{index}"),
                    caption=f"{user.name} portfolio {index}",
                )
            self.created_master = master

        self.created_user = user
        return user


class BookingForm(forms.ModelForm):
    booking_time = forms.DateTimeField(widget=forms.DateTimeInput(attrs={"type": "datetime-local"}))

    class Meta:
        model = Booking
        fields = ["service", "booking_time", "notes"]
        widgets = {
            "notes": forms.Textarea(attrs={"rows": 4, "placeholder": "Optional notes for the master"}),
        }

    def __init__(self, *args, **kwargs):
        self.master = kwargs.pop("master", None)
        super().__init__(*args, **kwargs)
        if self.master is not None:
            self.fields["service"].queryset = self.master.salon.services.all()
        self.fields["service"].empty_label = "Choose a service"

    def clean(self):
        cleaned = super().clean()
        service = cleaned.get("service")
        if self.master and service and service.salon_id != self.master.salon_id:
            raise forms.ValidationError("Selected service does not belong to this master's salon.")
        return cleaned


class ReviewForm(forms.ModelForm):
    class Meta:
        model = Review
        fields = ["rating", "comment"]
        widgets = {
            "comment": forms.Textarea(attrs={"rows": 4, "placeholder": "Share your experience"}),
        }


class UserAdminCreationForm(forms.ModelForm):
    password1 = forms.CharField(label="Password", widget=forms.PasswordInput)
    password2 = forms.CharField(label="Confirm password", widget=forms.PasswordInput)

    class Meta:
        model = User
        fields = ["name", "email", "role", "is_staff", "is_active"]

    def clean(self):
        cleaned = super().clean()
        if cleaned.get("password1") != cleaned.get("password2"):
            raise forms.ValidationError("Passwords do not match.")
        return cleaned

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()
        return user


class UserAdminChangeForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ["name", "email", "role", "is_staff", "is_active", "groups", "user_permissions"]
