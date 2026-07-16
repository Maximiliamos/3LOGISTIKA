from dataclasses import dataclass
from datetime import datetime
from typing import Protocol


@dataclass(frozen=True)
class ExternalOrder:
    source: str
    external_id: str
    source_url: str
    title: str
    description: str
    origin_region: str
    origin_city: str
    destination_region: str
    destination_city: str
    weight_kg: int
    body_type: str
    price: float
    loading_at: datetime


class OrderSourceAdapter(Protocol):
    source_name: str

    def fetch_orders(self, *, since: datetime | None = None) -> list[ExternalOrder]: ...
