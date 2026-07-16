from datetime import timedelta
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

import pytest
from django.contrib.auth import get_user_model
from django.db import close_old_connections, connection
from django.utils import timezone
from rest_framework.test import APIClient

from apps.orders.models import Booking, BodyType, CargoOrder, OrderStatus, Vehicle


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


def test_orders_api_returns_economics(user, vehicle, order):
    client = APIClient()
    client.force_authenticate(user=user)
    response = client.get(f"/api/v1/orders/?vehicle_id={vehicle.id}")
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


def test_user_cannot_update_or_delete_another_users_order(order):
    stranger = get_user_model().objects.create_user(
        username="stranger", password="secret"
    )
    client = APIClient()
    client.force_authenticate(user=stranger)

    update_response = client.patch(
        f"/api/v1/orders/{order.id}/",
        {"title": "Подменённый заказ"},
        format="json",
    )
    delete_response = client.delete(f"/api/v1/orders/{order.id}/")

    order.refresh_from_db()
    assert update_response.status_code == 404
    assert delete_response.status_code == 404
    assert order.title == "Тестовый груз"


def test_user_cannot_update_demo_or_another_users_vehicle(vehicle):
    vehicle.is_demo = True
    vehicle.save(update_fields=["is_demo"])
    stranger = get_user_model().objects.create_user(
        username="vehicle-stranger", password="secret"
    )
    client = APIClient()
    client.force_authenticate(user=stranger)

    response = client.patch(
        f"/api/v1/vehicles/{vehicle.id}/",
        {"capacity_kg": 99999},
        format="json",
    )

    vehicle.refresh_from_db()
    assert response.status_code == 404
    assert vehicle.capacity_kg == 2000


def test_booking_with_another_users_vehicle_is_not_allowed(vehicle, order):
    stranger = get_user_model().objects.create_user(
        username="booking-stranger", password="secret"
    )
    client = APIClient()
    client.force_authenticate(user=stranger)

    response = client.post(
        f"/api/v1/orders/{order.id}/book/",
        {"vehicle_id": vehicle.id},
        format="json",
    )

    assert response.status_code == 404
    assert not Booking.objects.filter(order=order).exists()


def test_invalid_vehicle_id_returns_400(db):
    response = APIClient().get("/api/v1/orders/?vehicle_id=abc")
    assert response.status_code == 400


def test_invalid_max_deadhead_returns_400(vehicle, order):
    response = APIClient().get(
        f"/api/v1/orders/?vehicle_id={vehicle.id}&max_deadhead_km=abc"
    )
    assert response.status_code == 400


@pytest.mark.django_db(transaction=True)
def test_two_parallel_bookings_create_only_one_booking():
    if connection.vendor != "postgresql":
        pytest.skip("Row-lock race test requires PostgreSQL")

    user = get_user_model().objects.create_user(
        username="race-carrier", password="secret"
    )
    vehicle = Vehicle.objects.create(
        owner=user,
        name="Race van",
        body_type=BodyType.VAN,
        capacity_kg=2000,
    )
    order = CargoOrder.objects.create(
        title="Race order",
        origin_region="Москва",
        origin_city="Москва",
        destination_region="Тверская область",
        destination_city="Тверь",
        distance_km=180,
        weight_kg=1000,
        body_type=BodyType.VAN,
        loading_at=timezone.now() + timedelta(days=1),
        price=30000,
    )
    barrier = Barrier(2)

    def request_booking() -> int:
        close_old_connections()
        client = APIClient()
        client.force_authenticate(user=user)
        barrier.wait(timeout=10)
        response = client.post(
            f"/api/v1/orders/{order.id}/book/",
            {"vehicle_id": vehicle.id},
            format="json",
        )
        close_old_connections()
        return response.status_code

    with ThreadPoolExecutor(max_workers=2) as pool:
        statuses = sorted(pool.map(lambda _: request_booking(), range(2)))

    assert statuses == [201, 400]
    assert Booking.objects.filter(order_id=order.id).count() == 1
