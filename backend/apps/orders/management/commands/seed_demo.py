from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.orders.models import BodyType, CargoOrder, OrderStatus, PaymentType, Vehicle


class Command(BaseCommand):
    help = "Создаёт демонстрационного пользователя, машину и заказы."

    def handle(self, *args, **options):
        user, _ = get_user_model().objects.get_or_create(username="demo")
        user.set_password("demo-password")
        user.save()
        Vehicle.objects.update_or_create(
            owner=user,
            name="ГАЗель Next",
            defaults={
                "registration_number": "А123ВС77",
                "body_type": BodyType.VAN,
                "capacity_kg": 2700,
                "fuel_consumption_l100": 14,
                "fuel_price_rub": 65,
                "maintenance_cost_per_km": 12,
                "current_lat": 55.7558,
                "current_lon": 37.6173,
                "is_demo": True,
            },
        )
        rows = [
            ("demo-1", "Бытовая техника на палетах", "Москва", "СВАО", 55.8642, 37.6208, "Ярославль", 57.6261, 39.8845, 268, 1800, BodyType.VAN, 41000, "ООО «Меридиан»", 4.9, True),
            ("demo-2", "Стройматериалы", "Люберцы", "", 55.6765, 37.8981, "Владимир", 56.1291, 40.4070, 195, 2400, BodyType.TENT, 31500, "ООО «СтройПоставка»", 4.8, False),
            ("demo-3", "Мебель в упаковке", "Химки", "", 55.8941, 37.4439, "Тверь", 56.8587, 35.9176, 184, 1200, BodyType.VAN, 28000, "ИП Соколов", 4.6, True),
            ("demo-4", "Продукты питания", "Домодедово", "", 55.4312, 37.5447, "Коломна", 55.0952, 38.7658, 132, 2100, BodyType.REFRIGERATOR, 23500, "ООО «ФудЛайн»", 4.9, False),
        ]
        for index, row in enumerate(rows):
            external_id, title, origin, address, lat, lon, destination, dlat, dlon, distance, weight, body, price, customer, rating, return_load = row
            CargoOrder.objects.update_or_create(
                source="Прямой заказ",
                external_id=external_id,
                defaults={
                    "title": title,
                    "description": title,
                    "origin_region": "Москва",
                    "origin_city": origin,
                    "origin_address": address,
                    "origin_lat": lat,
                    "origin_lon": lon,
                    "destination_region": destination,
                    "destination_city": destination,
                    "destination_lat": dlat,
                    "destination_lon": dlon,
                    "distance_km": distance,
                    "weight_kg": weight,
                    "body_type": body,
                    "loading_at": timezone.now() + timedelta(hours=3 + index * 5),
                    "price": price,
                    "payment_type": PaymentType.CASHLESS,
                    "customer_name": customer,
                    "customer_rating": rating,
                    "has_return_load": return_load,
                    "status": OrderStatus.OPEN,
                },
            )
        self.stdout.write(self.style.SUCCESS("Демонстрационные данные созданы."))
