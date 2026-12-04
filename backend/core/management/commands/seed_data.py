from datetime import datetime, time, timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone
from django.utils.text import slugify

from core.models import Booking, Master, Photo, Review, Salon, Service, User


SALON_PHOTOS = [
    "https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=1200&q=85",
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85",
]

MASTER_PHOTOS = {
    "nail": [
        "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=1200&q=85",
    ],
    "hair": [
        "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85",
    ],
    "makeup": [
        "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&w=1200&q=85",
    ],
    "beauty": [
        "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=85",
    ],
}


def master_photo_set(specialty):
    specialty = specialty.lower()
    category = (
        "nail" if "nail" in specialty else
        "hair" if "hair" in specialty or "color" in specialty else
        "makeup" if "makeup" in specialty else
        "beauty"
    )
    return MASTER_PHOTOS[category]


class Command(BaseCommand):
    help = "Seed Chiroy.uz demo data"

    def handle(self, *args, **options):
        admin, _ = User.objects.get_or_create(
            email="admin@chiroy.uz",
            defaults={"name": "Admin", "role": User.Roles.ADMIN, "is_staff": True, "is_superuser": True},
        )
        admin.name = "Admin"
        admin.role = User.Roles.ADMIN
        admin.is_staff = True
        admin.is_superuser = True
        admin.set_password("admin123")
        admin.save()

        client, _ = User.objects.get_or_create(
            email="client@chiroy.uz",
            defaults={"name": "Amina Client", "role": User.Roles.CLIENT},
        )
        client.name = "Amina Client"
        client.role = User.Roles.CLIENT
        client.set_password("client123")
        client.save()

        salon_data = [
            {
                "name": "Rose Glow Studio",
                "address": "12 Amir Temur Avenue, Tashkent",
                "district": "Yunusobod",
                "description": "A bright, minimal salon for nails, lashes, brows, and glowing skincare treatments.",
                "services": [
                    ("Classic manicure", 90000, 60),
                    ("Gel polish", 120000, 75),
                    ("Lash lift", 170000, 75),
                ],
                "masters": [
                    {"email": "mariam@chiroy.uz", "name": "Mariam", "specialty": "Nail artist", "bio": "Precise nail art and glossy finishes with clean, elegant shapes."},
                    {"email": "dilnoza@chiroy.uz", "name": "Dilnoza", "specialty": "Makeup artist", "bio": "Soft glam, event makeup, and skin-first looks that photograph beautifully."},
                ],
            },
            {
                "name": "Velvet Beauty House",
                "address": "45 Yunusobod Street, Tashkent",
                "district": "Yunusobod",
                "description": "A calm beauty house focused on hair styling, color, brows, and relaxing treatments.",
                "services": [
                    ("Hair cut and style", 140000, 90),
                    ("Brows shaping", 70000, 30),
                    ("Keratin treatment", 450000, 180),
                ],
                "masters": [
                    {"email": "zarina@chiroy.uz", "name": "Zarina", "specialty": "Hair stylist", "bio": "Smooth layers, healthy shine, and modern cuts tailored to face shape."},
                    {"email": "sandra@chiroy.uz", "name": "Sandra", "specialty": "Colorist", "bio": "Vivid and natural color techniques with gentle care."},
                ],
            },
            {
                "name": "Blossom Retreat",
                "address": "3 Bunyodkor Street, Tashkent",
                "district": "Chilonzor",
                "description": "Relaxing nails, waxing, and facial treatments in a cozy space.",
                "services": [
                    ("Manicure + polish", 85000, 55),
                    ("Facial glow", 180000, 70),
                ],
                "masters": [
                    {"email": "nilufar@chiroy.uz", "name": "Nilufar", "specialty": "Beautician", "bio": "Clean, relaxing treatments focused on skin health."},
                    {"email": "laylo@chiroy.uz", "name": "Laylo", "specialty": "Nail artist", "bio": "Creative manicure designs and detailed art."},
                ],
            },
            {
                "name": "Petal & Pearl",
                "address": "9 Navoi Avenue, Tashkent",
                "district": "Shaykhontohur",
                "description": "Modern salon for brows, lashes, nails and makeovers.",
                "services": [
                    ("Gel polish", 125000, 80),
                    ("Brow lamination", 90000, 45),
                ],
                "masters": [
                    {"email": "ozoda@chiroy.uz", "name": "Ozoda", "specialty": "Brow artist", "bio": "Sharp shaping and soft natural results."},
                    {"email": "malika@chiroy.uz", "name": "Malika", "specialty": "Nail artist", "bio": "Chic, minimalist nail styles and finishes."},
                ],
            },
            {
                "name": "Luxe Studio",
                "address": "101 Afrosiyob Street, Tashkent",
                "district": "Yakkasaroy",
                "description": "High-end treatments, bridal packages, and personalized service.",
                "services": [
                    ("Bridal makeup", 350000, 180),
                    ("Manicure deluxe", 150000, 80),
                ],
                "masters": [
                    {"email": "yasmin@chiroy.uz", "name": "Yasmin", "specialty": "Makeup artist", "bio": "Bridal and editorial makeup with a refined touch."},
                    {"email": "nargiza@chiroy.uz", "name": "Nargiza", "specialty": "Nail artist", "bio": "Detailed nail art and hand care services."},
                ],
            },
            {
                "name": "Cherry Blossom Bar",
                "address": "77 Amir Street, Tashkent",
                "district": "Mirobod",
                "description": "Friendly corner salon offering quick beauty fixes and outstanding polish work.",
                "services": [
                    ("Express manicure", 60000, 30),
                    ("Gel polish", 110000, 60),
                ],
                "masters": [
                    {"email": "dina@chiroy.uz", "name": "Dina", "specialty": "Nail technician", "bio": "Quick, precise, and long-lasting polish work."},
                    {"email": "samira@chiroy.uz", "name": "Samira", "specialty": "Beautician", "bio": "Versatile skills across nails and brows."},
                ],
            },
            {
                "name": "Orchid Lounge",
                "address": "18 Chilonzor Avenue, Tashkent",
                "district": "Chilonzor",
                "description": "Soft lighting, premium hair care, and tailored bridal styling.",
                "services": [
                    ("Hair cut and style", 150000, 90),
                    ("Bridal makeup", 370000, 180),
                ],
                "masters": [
                    {"email": "sabina@chiroy.uz", "name": "Sabina", "specialty": "Hair stylist", "bio": "Shape, shine, and movement for every hair type."},
                    {"email": "madina@chiroy.uz", "name": "Madina", "specialty": "Makeup artist", "bio": "Elegant looks for weddings and special events."},
                ],
            },
            {
                "name": "Pearl & Pine Studio",
                "address": "202 Mustaqillik Road, Tashkent",
                "district": "Mirzo Ulugbek",
                "description": "A polished studio for quick treatments, brows, and everyday beauty maintenance.",
                "services": [
                    ("Brows shaping", 75000, 30),
                    ("Facial glow", 190000, 70),
                    ("Classic manicure", 95000, 60),
                ],
                "masters": [
                    {"email": "shaxnoza@chiroy.uz", "name": "Shaxnoza", "specialty": "Beautician", "bio": "Relaxing skincare and gentle beauty routines."},
                    {"email": "farida@chiroy.uz", "name": "Farida", "specialty": "Brow artist", "bio": "Natural brows with precise shaping and tidy finishes."},
                ],
            },
        ]

        for salon_index, salon_payload in enumerate(salon_data, start=1):
            owner_email = salon_payload.get("owner_email") or f"{slugify(salon_payload['name'])}-{salon_index}@chiroy.uz"
            owner_name = salon_payload.get("owner_name") or f"{salon_payload['name']} Owner"
            owner_user, _ = User.objects.get_or_create(
                email=owner_email,
                defaults={"name": owner_name, "role": User.Roles.SALON_OWNER},
            )
            owner_user.name = owner_name
            owner_user.role = User.Roles.SALON_OWNER
            owner_user.set_password("owner123")
            owner_user.save()

            salon, _ = Salon.objects.update_or_create(
                name=salon_payload["name"],
                defaults={
                    "owner": owner_user,
                    "address": salon_payload["address"],
                    "district": salon_payload["district"],
                    "description": salon_payload["description"],
                },
            )

            for service_name, price, duration in salon_payload["services"]:
                Service.objects.update_or_create(
                    salon=salon,
                    name=service_name,
                    defaults={"price": price, "duration_minutes": duration},
                )

            salon_photo_urls = [
                SALON_PHOTOS[(salon_index - 1) % len(SALON_PHOTOS)],
                SALON_PHOTOS[salon_index % len(SALON_PHOTOS)],
            ]
            for index, image_url in enumerate(salon_photo_urls, start=1):
                photo, _ = Photo.objects.get_or_create(
                    target_type=Photo.TargetTypes.SALON,
                    target_id=salon.id,
                    caption=f"{salon.name} photo {index}",
                    defaults={"image_url": image_url},
                )
                if photo.image_url.startswith("data:"):
                    photo.image_url = image_url
                    photo.save(update_fields=["image_url"])

            for master_index, master_payload in enumerate(salon_payload["masters"], start=1):
                master_user, _ = User.objects.get_or_create(
                    email=master_payload["email"],
                    defaults={"name": master_payload["name"], "role": User.Roles.MASTER},
                )
                master_user.name = master_payload["name"]
                master_user.role = User.Roles.MASTER
                master_user.set_password("master123")
                master_user.save()

                master, _ = Master.objects.update_or_create(
                    user=master_user,
                    defaults={
                        "salon": salon,
                        "specialty": master_payload["specialty"],
                        "bio": master_payload["bio"],
                    },
                )
                # create a small portfolio tailored to a primary service
                services_qs = salon.services.all()
                primary_service = None
                for s in services_qs:
                    n = s.name.lower()
                    if "nail" in n or "manicure" in n or "gel" in n or "polish" in n:
                        primary_service = s
                        break
                if primary_service is None:
                    primary_service = services_qs.first()

                # create 2 portfolio images (service-specific)
                for img_index, image_url in enumerate(master_photo_set(master.specialty), start=1):
                    photo, _ = Photo.objects.get_or_create(
                        target_type=Photo.TargetTypes.MASTER_WORK,
                        target_id=master.id,
                        caption=f"{master.user.name} {primary_service.name} {img_index}",
                        defaults={"image_url": image_url},
                    )
                    if photo.image_url.startswith("data:"):
                        photo.image_url = image_url
                        photo.save(update_fields=["image_url"])

                # create a completed booking + review for each master (so masters have reviews)
                completed_date = timezone.localdate() - timedelta(days=(master_index + 1))
                completed_time = timezone.make_aware(datetime.combine(completed_date, time(12)))
                try:
                    booking, created = Booking.objects.get_or_create(
                        client=client,
                        master=master,
                        service=primary_service,
                        booking_time=completed_time,
                        defaults={"status": Booking.Status.COMPLETED, "notes": "Seeded completed booking"},
                    )
                except Exception:
                    # validation may prevent creation if conflicting; skip in that case
                    booking = None

                if booking:
                    booking.status = Booking.Status.COMPLETED
                    booking.save(update_fields=["status"])
                    rating = 5 if master_index % 2 == 0 else 4
                    Review.objects.update_or_create(
                        booking=booking,
                        defaults={"rating": rating, "comment": "Wonderful service and friendly staff."},
                    )

                # seed a pending booking for later display
                pending_date = timezone.localdate() + timedelta(days=1 + master_index % 3)
                pending_time = timezone.make_aware(datetime.combine(pending_date, time(14)))
                try:
                    Booking.objects.get_or_create(
                        client=client,
                        master=master,
                        service=primary_service,
                        booking_time=pending_time,
                        defaults={"status": Booking.Status.PENDING, "notes": "Seeded pending booking"},
                    )
                except Exception:
                    pass

        summary = {
            "salons": Salon.objects.count(),
            "masters": Master.objects.count(),
            "services": Service.objects.count(),
            "reviews": Review.objects.count(),
            "bookings": Booking.objects.count(),
        }

        self.stdout.write(
            self.style.SUCCESS(
                "Seed data created successfully. "
                f"Salons={summary['salons']}, Masters={summary['masters']}, "
                f"Services={summary['services']}, Reviews={summary['reviews']}, Bookings={summary['bookings']}"
            )
        )
