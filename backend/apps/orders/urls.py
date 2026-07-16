from django.urls import include, path, re_path
from rest_framework.routers import DefaultRouter

from apps.orders.views import CargoOrderViewSet, ParseOrderTextView, VehicleViewSet

router = DefaultRouter()
router.trailing_slash = "/?"
router.register("orders", CargoOrderViewSet, basename="order")
router.register("vehicles", VehicleViewSet, basename="vehicle")

urlpatterns = [
    path("", include(router.urls)),
    re_path(
        r"^ai/parse-order/?$",
        ParseOrderTextView.as_view(),
        name="parse-order",
    ),
]
