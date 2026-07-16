import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command

from apps.orders.models import CargoOrder, OrderStatus


@pytest.mark.django_db
def test_seed_demo_does_not_reset_password_or_reopen_order():
    call_command("seed_demo")
    user = get_user_model().objects.get(username="demo")
    user.set_password("custom-password")
    user.save(update_fields=["password"])

    order = CargoOrder.objects.get(external_id="demo-1")
    original_loading_at = order.loading_at
    order.status = OrderStatus.RESERVED
    order.save(update_fields=["status"])

    call_command("seed_demo")

    user.refresh_from_db()
    order.refresh_from_db()
    assert user.check_password("custom-password")
    assert order.status == OrderStatus.RESERVED
    assert order.loading_at == original_loading_at
