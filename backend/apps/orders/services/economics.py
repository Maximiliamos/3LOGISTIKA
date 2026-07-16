from dataclasses import asdict, dataclass
from math import asin, cos, radians, sin, sqrt

from apps.orders.models import CargoOrder, Vehicle


@dataclass(frozen=True)
class EconomicsResult:
    route_km: float
    deadhead_km: float
    total_km: float
    fuel_cost: int
    maintenance_cost: int
    tolls_cost: int
    commission_cost: int
    total_cost: int
    profit: int
    revenue_per_km: int
    profit_margin_percent: float

    def to_dict(self) -> dict:
        return asdict(self)


def haversine_km(lat1, lon1, lat2, lon2) -> float:
    if None in (lat1, lon1, lat2, lon2):
        return 0.0
    earth_radius_km = 6371.0
    lat1_rad, lon1_rad = radians(float(lat1)), radians(float(lon1))
    lat2_rad, lon2_rad = radians(float(lat2)), radians(float(lon2))
    delta_lat, delta_lon = lat2_rad - lat1_rad, lon2_rad - lon1_rad
    value = (
        sin(delta_lat / 2) ** 2
        + cos(lat1_rad) * cos(lat2_rad) * sin(delta_lon / 2) ** 2
    )
    return round(2 * earth_radius_km * asin(sqrt(value)), 1)


def calculate_economics(
    order: CargoOrder,
    vehicle: Vehicle,
    *,
    tolls_cost: float = 0,
    commission_percent: float = 0,
) -> EconomicsResult:
    deadhead_km = haversine_km(
        vehicle.current_lat,
        vehicle.current_lon,
        order.origin_lat,
        order.origin_lon,
    )
    route_km = float(order.distance_km)
    total_km = route_km + deadhead_km
    revenue = float(order.price)
    fuel_cost = (
        total_km
        / 100
        * float(vehicle.fuel_consumption_l100)
        * float(vehicle.fuel_price_rub)
    )
    maintenance_cost = total_km * float(vehicle.maintenance_cost_per_km)
    commission_cost = revenue * commission_percent / 100
    total_cost = fuel_cost + maintenance_cost + tolls_cost + commission_cost
    profit = revenue - total_cost
    revenue_per_km = revenue / route_km if route_km > 0 else 0
    profit_margin = profit / revenue * 100 if revenue > 0 else 0
    return EconomicsResult(
        route_km=round(route_km, 1),
        deadhead_km=round(deadhead_km, 1),
        total_km=round(total_km, 1),
        fuel_cost=round(fuel_cost),
        maintenance_cost=round(maintenance_cost),
        tolls_cost=round(tolls_cost),
        commission_cost=round(commission_cost),
        total_cost=round(total_cost),
        profit=round(profit),
        revenue_per_km=round(revenue_per_km),
        profit_margin_percent=round(profit_margin, 1),
    )
