from urllib.parse import urlparse
from rest_framework import serializers
from .models import Booking, Service, UserProfile
from .permissions import get_user_role


def validate_safe_image_url(value: str) -> str:
    trimmed = (value or "").strip()
    if not trimmed:
        return ""
    if trimmed.startswith("/src/assets/"):
        return trimmed
    parsed = urlparse(trimmed)
    if parsed.scheme in ("http", "https") and parsed.netloc:
        return trimmed
    raise serializers.ValidationError("Image URL must use http(s) or a local asset path.")


def serialize_user(user) -> dict:
    profile = getattr(user, "profile", None)
    return {
        "id": str(user.id),
        "name": user.get_full_name() or user.username,
        "email": user.email,
        "phone": profile.phone if profile else "",
        "role": get_user_role(user),
        "createdAt": user.date_joined.isoformat(),
    }


class ServiceSerializer(serializers.ModelSerializer):
    priceUnit = serializers.CharField(source="price_unit", required=False, default="session")
    capacityLabel = serializers.CharField(source="capacity_label", required=False, default="45 min")
    imageUrl = serializers.CharField(
        source="image_url", required=False, allow_blank=True, validators=[validate_safe_image_url]
    )
    timeSlots = serializers.ListField(
        child=serializers.CharField(max_length=64), source="time_slots", required=False
    )
    isAvailable = serializers.BooleanField(source="is_available", required=False, default=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Service
        fields = [
            "id",
            "category",
            "name",
            "location",
            "description",
            "price",
            "priceUnit",
            "capacityLabel",
            "rating",
            "imageUrl",
            "amenities",
            "timeSlots",
            "isAvailable",
            "createdAt",
            "updatedAt",
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["id"] = str(instance.id)
        data["rating"] = float(instance.rating)
        return data


class BookingSerializer(serializers.ModelSerializer):
    referenceCode = serializers.CharField(source="reference_code", read_only=True)
    serviceId = serializers.CharField(source="service_id", read_only=True)
    serviceName = serializers.CharField(source="service.name", read_only=True)
    serviceCategory = serializers.CharField(source="service.category", read_only=True)
    serviceLocation = serializers.CharField(source="service.location", read_only=True)
    userId = serializers.CharField(source="user_id", read_only=True)
    customerName = serializers.SerializerMethodField()
    customerEmail = serializers.CharField(source="user.email", read_only=True)
    customerPhone = serializers.CharField(source="customer_phone", read_only=True)
    bookingDate = serializers.DateField(source="booking_date", read_only=True)
    endDate = serializers.DateField(source="end_date", read_only=True, allow_null=True)
    timeSlot = serializers.CharField(source="time_slot", read_only=True)
    totalPrice = serializers.IntegerField(source="total_price", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Booking
        fields = [
            "id",
            "referenceCode",
            "serviceId",
            "serviceName",
            "serviceCategory",
            "serviceLocation",
            "userId",
            "customerName",
            "customerEmail",
            "customerPhone",
            "bookingDate",
            "endDate",
            "timeSlot",
            "guests",
            "totalPrice",
            "notes",
            "status",
            "createdAt",
            "updatedAt",
        ]

    def get_customerName(self, obj) -> str:
        return obj.user.get_full_name() or obj.user.email

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["id"] = str(instance.id)
        return data
