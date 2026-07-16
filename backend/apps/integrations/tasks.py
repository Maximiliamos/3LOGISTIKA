from celery import shared_task


@shared_task(autoretry_for=(Exception,), retry_backoff=True, max_retries=5)
def import_source_orders(source_name: str) -> dict:
    return {"source": source_name, "status": "not_configured"}
