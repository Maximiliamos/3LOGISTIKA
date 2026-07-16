from apps.integrations.base import OrderSourceAdapter
from apps.orders.models import CargoOrder


def import_orders(adapter: OrderSourceAdapter) -> dict[str, int]:
    created_count = updated_count = 0
    for external in adapter.fetch_orders():
        _, created = CargoOrder.objects.update_or_create(
            source=external.source,
            external_id=external.external_id,
            defaults={
                "source_url": external.source_url,
                "title": external.title,
                "description": external.description,
                "origin_region": external.origin_region,
                "origin_city": external.origin_city,
                "destination_region": external.destination_region,
                "destination_city": external.destination_city,
                "weight_kg": external.weight_kg,
                "body_type": external.body_type,
                "price": external.price,
                "loading_at": external.loading_at,
            },
        )
        created_count += int(created)
        updated_count += int(not created)
    return {"created": created_count, "updated": updated_count}
