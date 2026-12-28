import secrets
from datetime import date
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Q, Sum
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .authentication import issue_jwt_token
from .models import Booking, Service, UserProfile
from .permissions import IsAdminRole, get_user_role
from .serializers import BookingSerializer, ServiceSerializer, serialize_user


def _generate_ref(category: str) -> str:
    prefix = {"barber": "BRB", "hotel": "HTL", "hall": "HLL"}.get(category, "RSV")
    return f"RSV-{prefix}-{secrets.randbelow(8999) + 1000}{secrets.token_hex(1).upper()}"


@api_view(["GET"])
def health(_request):
    return Response({"status": "ok"})


@api_view(["GET"])
def admin_status(_request):
    has_admin = User.objects.filter(
        Q(is_superuser=True) | Q(profile__role="admin")
    ).exists()
    return Response({"hasAdmin": has_admin, "envAdminConfigured": False})


@api_view(["POST"])
def setup_admin(request):
    if User.objects.filter(Q(is_superuser=True) | Q(profile__role="admin")).exists():
        return Response(
            {"error": "An administrator account has already been set up."},
            status=status.HTTP_409_CONFLICT,
        )
    name = str(request.data.get("name", "")).strip()
    email = str(request.data.get("email", "")).strip().lower()
    phone = str(request.data.get("phone", "")).strip()
    password = str(request.data.get("password", ""))
    if len(name) < 2 or not email or len(password) < 8:
        return Response(
            {"error": "Provide name, valid email, and password (8+ characters)."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(email=email).exists():
        return Response({"error": "Email already registered."}, status=status.HTTP_409_CONFLICT)

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name,
        is_staff=True,
    )
    UserProfile.objects.create(user=user, phone=phone[:24], role="admin")
    token = issue_jwt_token(user, "admin")
    return Response({"token": token, "user": serialize_user(user)}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def register_user(request):
    name = str(request.data.get("name", "")).strip()
    email = str(request.data.get("email", "")).strip().lower()
    phone = str(request.data.get("phone", "")).strip()
    password = str(request.data.get("password", ""))

    if len(name) < 2 or "@" not in email or len(password) < 6:
        return Response(
            {"error": "Provide a valid name, email, and password (6+ characters)."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(email=email).exists():
        return Response(
            {"error": "An account with this email already exists."},
            status=status.HTTP_409_CONFLICT,
        )

    user = User.objects.create_user(
        username=email, email=email, password=password, first_name=name
    )
    UserProfile.objects.create(user=user, phone=phone[:24], role="customer")
    token = issue_jwt_token(user, "customer")
    return Response({"token": token, "user": serialize_user(user)}, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def login_user(request):
    email = str(request.data.get("email", "")).strip().lower()
    password = str(request.data.get("password", ""))
    user = authenticate(username=email, password=password)
    if user is None:
        return Response(
            {"error": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED
        )
    role = get_user_role(user)
    token = issue_jwt_token(user, role)
    return Response({"token": token, "user": serialize_user(user)})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response(serialize_user(request.user))


@api_view(["GET", "POST"])
def services_list_create(request):
    if request.method == "GET":
        qs = Service.objects.all()
        if request.query_params.get("includeUnavailable") != "true":
            qs = qs.filter(is_available=True)
        category = request.query_params.get("category", "").strip()
        if category in ("barber", "hotel", "hall"):
            qs = qs.filter(category=category)
        q = request.query_params.get("q", "").strip()
        if q:
            qs = qs.filter(
                Q(name__icontains=q) | Q(location__icontains=q) | Q(description__icontains=q)
            )
        return Response({"services": ServiceSerializer(qs, many=True).data})

    # POST requires admin role
    if get_user_role(request.user) != "admin":
        return Response({"error": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

    serializer = ServiceSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    service = serializer.save()
    return Response({"service": ServiceSerializer(service).data}, status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
def service_detail(request, service_id: int):
    try:
        service = Service.objects.get(id=service_id)
    except Service.DoesNotExist:
        return Response({"error": "Service not found."}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        return Response({"service": ServiceSerializer(service).data})

    if get_user_role(request.user) != "admin":
        return Response({"error": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "PUT":
        serializer = ServiceSerializer(service, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        updated = serializer.save()
        return Response({"service": ServiceSerializer(updated).data})

    service.delete()
    return Response({"deleted": True})


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def bookings_list_create(request):
    user = request.user
    is_admin = get_user_role(user) == "admin"

    if request.method == "GET":
        scope = request.query_params.get("scope", "default")
        qs = Booking.objects.select_related("service", "user")
        if not is_admin or scope == "mine":
            qs = qs.filter(user=user)
        return Response({"bookings": BookingSerializer(qs, many=True).data})

    service_id = request.data.get("serviceId")
    booking_date_raw = str(request.data.get("bookingDate", "")).strip()
    end_date_raw = str(request.data.get("endDate", "")).strip()
    time_slot = str(request.data.get("timeSlot", "")).strip()
    customer_phone = str(request.data.get("customerPhone", "")).strip()
    notes = str(request.data.get("notes", "")).strip()[:400]

    try:
        guests = int(request.data.get("guests", 1))
        booking_date = date.fromisoformat(booking_date_raw)
        end_date = date.fromisoformat(end_date_raw) if end_date_raw else None
    except (ValueError, TypeError):
        return Response(
            {"error": "Invalid date or guest count."}, status=status.HTTP_400_BAD_REQUEST
        )

    if not time_slot or len(customer_phone) < 7 or guests < 1 or guests > 2000:
        return Response(
            {"error": "Please fill in valid slot, phone number, and guest count."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        service = Service.objects.get(id=int(service_id), is_available=True)
    except (Service.DoesNotExist, ValueError, TypeError):
        return Response(
            {"error": "Selected service is unavailable."}, status=status.HTTP_404_NOT_FOUND
        )

    if service.category == "hotel" and end_date and end_date > booking_date:
        nights = (end_date - booking_date).days
        total_price = service.price * nights
    elif service.category == "barber":
        total_price = service.price * min(guests, 10)
    else:
        total_price = service.price
        end_date = None

    booking = Booking.objects.create(
        reference_code=_generate_ref(service.category),
        service=service,
        user=user,
        customer_phone=customer_phone[:24],
        booking_date=booking_date,
        end_date=end_date,
        time_slot=time_slot[:64],
        guests=guests,
        total_price=total_price,
        notes=notes,
        status="pending",
    )
    return Response({"booking": BookingSerializer(booking).data}, status=status.HTTP_201_CREATED)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def booking_status_update(request, booking_id: int):
    try:
        booking = Booking.objects.select_related("service", "user").get(id=booking_id)
    except Booking.DoesNotExist:
        return Response({"error": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)

    next_status = str(request.data.get("status", "")).strip()
    if next_status not in ("pending", "confirmed", "completed", "cancelled"):
        return Response({"error": "Invalid booking status."}, status=status.HTTP_400_BAD_REQUEST)

    is_admin = get_user_role(request.user) == "admin"
    is_owner = booking.user_id == request.user.id
    if not is_admin and (not is_owner or next_status != "cancelled"):
        return Response(
            {"error": "You do not have permission to update this booking."},
            status=status.HTTP_403_FORBIDDEN,
        )

    booking.status = next_status
    booking.save(update_fields=["status", "updated_at"])
    return Response({"booking": BookingSerializer(booking).data})


@api_view(["DELETE"])
@permission_classes([IsAuthenticated, IsAdminRole])
def booking_delete(_request, booking_id: int):
    deleted_count, _ = Booking.objects.filter(id=booking_id).delete()
    if not deleted_count:
        return Response({"error": "Booking not found."}, status=status.HTTP_404_NOT_FOUND)
    return Response({"deleted": True})


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdminRole])
def admin_stats(_request):
    revenue = (
        Booking.objects.filter(status__in=["confirmed", "completed"]).aggregate(
            total=Sum("total_price")
        )["total"]
        or 0
    )
    return Response(
        {
            "totalServices": Service.objects.count(),
            "activeServices": Service.objects.filter(is_available=True).count(),
            "totalBookings": Booking.objects.count(),
            "pendingBookings": Booking.objects.filter(status="pending").count(),
            "confirmedBookings": Booking.objects.filter(status="confirmed").count(),
            "cancelledBookings": Booking.objects.filter(status="cancelled").count(),
            "totalRevenue": revenue,
            "totalUsers": User.objects.count(),
            "categoryBreakdown": {
                "barber": Service.objects.filter(category="barber").count(),
                "hotel": Service.objects.filter(category="hotel").count(),
                "hall": Service.objects.filter(category="hall").count(),
            },
        }
    )
