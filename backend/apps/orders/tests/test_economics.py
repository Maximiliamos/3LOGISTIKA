from types import SimpleNamespace

from apps.orders.services.economics import calculate_economics, haversine_km


def test_calculate_economics():
    order = SimpleNamespace(
        distance_km=200,
        price=40000,
        origin_lat=55.75,
        origin_lon=37.61,
    )
    vehicle = SimpleNamespace(
        current_lat=55.75,
        current_lon=37.61,
        fuel_consumption_l100=14,
        fuel_price_rub=65,
        maintenance_cost_per_km=12,
    )
    result = calculate_economics(order, vehicle)
    assert result.route_km == 200
    assert result.deadhead_km == 0
    assert result.total_cost > 0
    assert 0 < result.profit < 40000


def test_haversine_returns_zero_without_coordinates():
    assert haversine_km(None, None, 55.75, 37.61) == 0
