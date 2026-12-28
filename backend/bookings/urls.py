from django.urls import path
from . import views

urlpatterns = [
    path("health", views.health, name="health"),
    path("auth/admin-status", views.admin_status, name="admin-status"),
    path("auth/setup-admin", views.setup_admin, name="setup-admin"),
    path("auth/register", views.register_user, name="register"),
    path("auth/login", views.login_user, name="login"),
    path("auth/me", views.current_user, name="me"),
    path("services", views.services_list_create, name="services"),
    path("services/<int:service_id>", views.service_detail, name="service-detail"),
    path("bookings", views.bookings_list_create, name="bookings"),
    path("bookings/<int:booking_id>/status", views.booking_status_update, name="booking-status"),
    path("bookings/<int:booking_id>", views.booking_delete, name="booking-delete"),
    path("admin/stats", views.admin_stats, name="admin-stats"),
]
