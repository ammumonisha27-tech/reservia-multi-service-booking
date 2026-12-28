from django.contrib.auth.models import User
from django.db import models


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ("customer", "Customer"),
        ("admin", "Admin"),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(max_length=24, blank=True, default="")
    role = models.CharField(max_length=16, choices=ROLE_CHOICES, default="customer")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.user.get_full_name() or self.user.email} ({self.role})"


class Service(models.Model):
    CATEGORY_CHOICES = [
        ("barber", "Barber Shop"),
        ("hotel", "Hotel"),
        ("hall", "Function Hall"),
    ]

    category = models.CharField(max_length=16, choices=CATEGORY_CHOICES, db_index=True)
    name = models.CharField(max_length=120)
    location = models.CharField(max_length=120)
    description = models.TextField(blank=True, default="")
    price = models.PositiveIntegerField()
    price_unit = models.CharField(max_length=24, default="session")
    capacity_label = models.CharField(max_length=48, default="45 min")
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=4.8)
    image_url = models.CharField(max_length=500, blank=True, default="")
    amenities = models.JSONField(default=list, blank=True)
    time_slots = models.JSONField(default=list, blank=True)
    is_available = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reservia_services"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.name} ({self.get_category_display()})"


class Booking(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    reference_code = models.CharField(max_length=24, unique=True, db_index=True)
    service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="bookings")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="bookings")
    customer_phone = models.CharField(max_length=24)
    booking_date = models.DateField(db_index=True)
    end_date = models.DateField(null=True, blank=True)
    time_slot = models.CharField(max_length=64)
    guests = models.PositiveIntegerField(default=1)
    total_price = models.PositiveIntegerField()
    notes = models.TextField(blank=True, default="")
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="pending", db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reservia_bookings"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.reference_code} - {self.service.name} ({self.status})"
