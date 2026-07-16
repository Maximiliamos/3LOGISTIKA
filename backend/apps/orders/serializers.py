from rest_framework import serializers

from apps.orders.models import Booking, CargoOrder, Vehicle
from apps.orders.services.economics import calculate_economics
from apps.orders.services.matching import calculate_match


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = [
            "id",
            "name",
            "registration_number",
            "body_type",
            "capacity_kg",
            "cargo_length_m",
            "cargo_width_m",
            "cargo_height_m",
            "fuel_consumption_l100",
            "fuel_price_rub",
            "maintenance_cost_per_km",
            "current_lat",
            "current_lon",
            "is_available",
            "is_demo",
        ]
        read_only_fields = ["id", "is_demo"]


class CargoOrderSerializer(serializers.ModelSerializer):
    deadhead_km = serializers.SerializerMethodField()
    economics = serializers.SerializerMethodField()
    match_score = serializers.SerializerMethodField()
    match_suitable = serializers.SerializerMethodField()
    match_reasons = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = CargoOrder
        fields = [
            "id",
            "source",
            "external_id",
            "source_url",
            "title",
            "description",
            "origin_region",
            "origin_city",
            "origin_address",
            "origin_lat",
            "origin_lon",
            "destination_region",
            "destination_city",
            "destination_address",
            "destination_lat",
            "destination_lon",
            "distance_km",
            "weight_kg",
            "volume_m3",
            "body_type",
            "loading_at",
            "unloading_at",
            "price",
            "payment_type",
            "customer_name",
            "customer_rating",
            "status",
            "has_return_load",
            "deadhead_km",
            "economics",
            "match_score",
            "match_suitable",
            "match_reasons",
            "is_saved",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "source",
            "status",
            "deadhead_km",
            "economics",
            "match_score",
            "match_suitable",
            "match_reasons",
            "is_saved",
            "created_at",
            "updated_at",
        ]

    def _get_metrics(self, obj: CargoOrder) -> dict | None:
        vehicle = self.context.get("vehicle")
        if vehicle is None:
            return None
        cache = self.context.setdefault("_metrics_cache", {})
        if obj.pk not in cache:
            cache[obj.pk] = {
                "economics": calculate_economics(obj, vehicle).to_dict(),
                "match": calculate_match(obj, vehicle).to_dict(),
            }
        return cache[obj.pk]

    def get_deadhead_km(self, obj):
        metrics = self._get_metrics(obj)
        return metrics["economics"]["deadhead_km"] if metrics else None

    def get_economics(self, obj):
        metrics = self._get_metrics(obj)
        return metrics["economics"] if metrics else None

    def get_match_score(self, obj):
        metrics = self._get_metrics(obj)
        return metrics["match"]["score"] if metrics else None

    def get_match_suitable(self, obj):
        metrics = self._get_metrics(obj)
        return metrics["match"]["suitable"] if metrics else None

    def get_match_reasons(self, obj):
        metrics = self._get_metrics(obj)
        return metrics["match"]["reasons"] if metrics else []

    def get_is_saved(self, obj):
        return obj.pk in self.context.get("saved_order_ids", set())


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            "id",
            "order",
            "carrier",
            "vehicle",
            "status",
            "offered_price",
            "created_at",
        ]
        read_only_fields = ["id", "carrier", "status", "created_at"]
