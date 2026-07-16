from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.orders.views import CargoOrderViewSet, ParseOrderTextView, VehicleViewSet

router = DefaultRouter()
router.register("orders", CargoOrderViewSet, basename="order")
router.register("vehicles", VehicleViewSet, basename="vehicle")

urlpatterns = [
    path("", include(router.urls)),
    path("ai/parse-order/", ParseOrderTextView.as_view(), name="parse-order"),
]
