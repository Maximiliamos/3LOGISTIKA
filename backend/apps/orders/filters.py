import django_filters

from apps.orders.models import CargoOrder


class CargoOrderFilter(django_filters.FilterSet):
    origin_region = django_filters.CharFilter(lookup_expr="icontains")
    destination_region = django_filters.CharFilter(lookup_expr="icontains")
    origin_city = django_filters.CharFilter(lookup_expr="icontains")
    destination_city = django_filters.CharFilter(lookup_expr="icontains")
    min_price = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    max_weight_kg = django_filters.NumberFilter(
        field_name="weight_kg", lookup_expr="lte"
    )
    loading_from = django_filters.IsoDateTimeFilter(
        field_name="loading_at", lookup_expr="gte"
    )
    loading_to = django_filters.IsoDateTimeFilter(
        field_name="loading_at", lookup_expr="lte"
    )

    class Meta:
        model = CargoOrder
        fields = [
            "origin_region",
            "destination_region",
            "origin_city",
            "destination_city",
            "body_type",
            "payment_type",
            "has_return_load",
        ]
