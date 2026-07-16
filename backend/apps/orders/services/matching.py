from dataclasses import asdict, dataclass

from apps.orders.models import BodyType, CargoOrder, Vehicle
from apps.orders.services.economics import calculate_economics


@dataclass(frozen=True)
class MatchResult:
    score: int
    suitable: bool
    reasons: list[str]

    def to_dict(self) -> dict:
        return asdict(self)


def calculate_match(order: CargoOrder, vehicle: Vehicle) -> MatchResult:
    reasons: list[str] = []
    score = 0.0
    body_matches = order.body_type in (BodyType.ANY, vehicle.body_type)
    capacity_matches = order.weight_kg <= vehicle.capacity_kg
    if body_matches:
        score += 20
        reasons.append("Подходящий тип кузова")
    else:
        reasons.append("Не подходит тип кузова")
    if capacity_matches:
        score += 20
        reasons.append("Вес находится в пределах грузоподъёмности")
    else:
        reasons.append("Превышена грузоподъёмность")
    economics = calculate_economics(order, vehicle)
    if economics.deadhead_km <= 10:
        score += 20
        reasons.append("Подача машины не более 10 км")
    elif economics.deadhead_km <= 30:
        score += 14
        reasons.append("Допустимое расстояние подачи")
    elif economics.deadhead_km <= 60:
        score += 7
        reasons.append("Большое расстояние подачи")
    else:
        reasons.append("Слишком большой холостой пробег")
    if economics.profit_margin_percent >= 40:
        score += 25
        reasons.append("Высокая прогнозируемая маржа")
    elif economics.profit_margin_percent >= 25:
        score += 18
        reasons.append("Хорошая прогнозируемая маржа")
    elif economics.profit_margin_percent >= 10:
        score += 10
        reasons.append("Низкая прогнозируемая маржа")
    else:
        reasons.append("Перевозка может быть невыгодной")
    rating = float(order.customer_rating)
    if rating >= 4.8:
        score += 10
        reasons.append("Высокий рейтинг заказчика")
    elif rating >= 4:
        score += 6
        reasons.append("Нормальный рейтинг заказчика")
    if order.has_return_load:
        score += 5
        reasons.append("Есть потенциальный обратный груз")
    suitable = body_matches and capacity_matches and economics.profit > 0
    return MatchResult(min(100, round(score)), suitable, reasons)
