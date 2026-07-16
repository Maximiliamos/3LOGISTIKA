from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.orders.models import BodyType, CargoOrder, OrderStatus, Vehicle


@pytest.fixture
def user(db):
    return get_user_model().objects.create_user(username="carrier", password="secret")


@pytest.fixture
def vehicle(user):
    return Vehicle.objects.create(
        owner=user,
        name="ГАЗель",
        body_type=BodyType.VAN,
        capacity_kg=2000,
        current_lat=55.75,
        current_lon=37.61,
    )


@pytest.fixture
def order(db):
    return CargoOrder.objects.create(
        title="Тестовый груз",
        origin_region="Москва",
        origin_city="Москва",
        origin_lat=55.76,
        origin_lon=37.62,
        destination_region="Ярославская область",
        destination_city="Ярославль",
        distance_km=270,
        weight_kg=1500,
        body_type=BodyType.VAN,
        loading_at=timezone.now() + timedelta(days=1),
        price=40000,
    )


def test_orders_api_returns_economics(vehicle, order):
    response = APIClient().get(f"/api/v1/orders/?vehicle_id={vehicle.id}")
    assert response.status_code == 200
    assert response.data["count"] == 1
    assert response.data["results"][0]["economics"]["profit"] > 0


def test_order_cannot_be_booked_twice(user, vehicle, order):
    client = APIClient()
    client.force_authenticate(user=user)
    first = client.post(
        f"/api/v1/orders/{order.id}/book/", {"vehicle_id": vehicle.id}, format="json"
    )
    second = client.post(
        f"/api/v1/orders/{order.id}/book/", {"vehicle_id": vehicle.id}, format="json"
    )
    order.refresh_from_db()
    assert first.status_code == 201
    assert second.status_code == 400
    assert order.status == OrderStatus.RESERVED
