from django.contrib import admin
from .models import Booking, Service, UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "role", "phone", "created_at")
    list_filter = ("role",)
    search_fields = ("user__email", "user__first_name", "phone")


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "location", "price", "price_unit", "is_available")
    list_filter = ("category", "is_available")
    search_fields = ("name", "location")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("reference_code", "service", "user", "booking_date", "total_price", "status")
    list_filter = ("status", "booking_date", "service__category")
    search_fields = ("reference_code", "user__email", "customer_phone")
