import re
from datetime import datetime, time, timedelta
from typing import Any

from django.utils import timezone

from apps.orders.models import BodyType

BODY_TYPE_WORDS = {
    BodyType.REFRIGERATOR: ["рефрижератор", "реф", "холодильник"],
    BodyType.ISOTHERMAL: ["изотерм", "изотерма"],
    BodyType.TENT: ["тент", "тентованная", "тентованный"],
    BodyType.FLATBED: ["бортовой", "борт", "открытый кузов"],
    BodyType.VAN: ["фургон", "цельнометаллический", "газель"],
}


def extract_weight_kg(text: str) -> int | None:
    match = re.search(
        r"(\d+(?:[.,]\d+)?)\s*(кг|килограмм\w*|т|тонн\w*)",
        text,
        flags=re.IGNORECASE,
    )
    if not match:
        return None
    value = float(match.group(1).replace(",", "."))
    return round(value * 1000) if match.group(2).lower().startswith("т") else round(value)


def extract_price(text: str) -> int | None:
    match = re.search(
        r"(\d+(?:[.,]\d+)?)\s*(тыс|тысяч\w*)", text, flags=re.IGNORECASE
    )
    if match:
        return round(float(match.group(1).replace(",", ".")) * 1000)
    match = re.search(
        r"(\d[\d\s]{2,})\s*(?:₽|руб(?:лей|ля|ль)?|р\b)",
        text,
        flags=re.IGNORECASE,
    )
    return int(re.sub(r"\s+", "", match.group(1))) if match else None


def extract_body_type(text: str) -> str:
    lowered = text.lower()
    for body_type, words in BODY_TYPE_WORDS.items():
        if any(word in lowered for word in words):
            return body_type
    return BodyType.ANY


def extract_loading_at(text: str) -> datetime | None:
    lowered = text.lower()
    current_date = timezone.localdate()
    if "послезавтра" in lowered:
        target_date = current_date + timedelta(days=2)
    elif "завтра" in lowered:
        target_date = current_date + timedelta(days=1)
    elif "сегодня" in lowered:
        target_date = current_date
    else:
        return None
    match = re.search(r"(?:в|к|на)\s*(\d{1,2})(?::(\d{2}))?", lowered)
    hour = min(int(match.group(1)), 23) if match else 9
    minute = min(int(match.group(2) or 0), 59) if match else 0
    return timezone.make_aware(
        datetime.combine(target_date, time(hour=hour, minute=minute)),
        timezone.get_current_timezone(),
    )


def extract_route(text: str) -> tuple[str | None, str | None]:
    match = re.search(
        r"(?:из|от)\s+([А-ЯЁA-Z][^,;.]+?)\s+(?:в|до)\s+"
        r"([А-ЯЁA-Z][^,;.]+?)(?=\s+(?:вес|груз|цена|оплата|нужен|нужна)\b|[,.;]|$)",
        text,
        flags=re.IGNORECASE,
    )
    if not match:
        return None, None
    return match.group(1).strip(), match.group(2).strip()


def parse_order_text(text: str) -> dict[str, Any]:
    clean_text = re.sub(r"\s+", " ", text).strip()
    origin, destination = extract_route(clean_text)
    weight_kg = extract_weight_kg(clean_text)
    price = extract_price(clean_text)
    loading_at = extract_loading_at(clean_text)
    found = [origin, destination, weight_kg, price, loading_at]
    return {
        "origin_city": origin,
        "destination_city": destination,
        "weight_kg": weight_kg,
        "price": price,
        "body_type": extract_body_type(clean_text),
        "loading_at": loading_at.isoformat() if loading_at else None,
        "confidence": round(sum(value is not None for value in found) / len(found) * 100),
        "original_text": clean_text,
    }
