from django.contrib import admin

from apps.orders.models import Booking, CargoOrder, SavedOrder, Vehicle


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ("name", "registration_number", "owner", "body_type", "capacity_kg", "is_available")
    list_filter = ("body_type", "is_available", "is_demo")
    search_fields = ("name", "registration_number", "owner__username")


@admin.register(CargoOrder)
class CargoOrderAdmin(admin.ModelAdmin):
    list_display = ("title", "origin_city", "destination_city", "price", "loading_at", "status", "source")
    list_filter = ("status", "source", "body_type", "payment_type", "has_return_load")
    search_fields = ("title", "origin_city", "destination_city", "customer_name", "external_id")
    readonly_fields = ("created_at", "updated_at")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("order", "carrier", "vehicle", "status", "offered_price", "created_at")
    list_filter = ("status",)


admin.site.register(SavedOrder)
