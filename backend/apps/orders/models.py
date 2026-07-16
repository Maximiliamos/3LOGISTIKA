from django.conf import settings
from django.db import models
from django.db.models import Q


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создано")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Изменено")

    class Meta:
        abstract = True


class BodyType(models.TextChoices):
    ANY = "any", "Любой"
    VAN = "van", "Фургон"
    TENT = "tent", "Тент"
    REFRIGERATOR = "refrigerator", "Рефрижератор"
    ISOTHERMAL = "isothermal", "Изотерм"
    FLATBED = "flatbed", "Бортовой"


class OrderStatus(models.TextChoices):
    DRAFT = "draft", "Черновик"
    OPEN = "open", "Опубликован"
    RESERVED = "reserved", "Забронирован"
    IN_PROGRESS = "in_progress", "В пути"
    COMPLETED = "completed", "Завершён"
    CANCELLED = "cancelled", "Отменён"


class PaymentType(models.TextChoices):
    CASH = "cash", "Наличные"
    CASHLESS = "cashless", "Безналичные"
    CARD = "card", "Карта"
    NEGOTIABLE = "negotiable", "По договорённости"


class Vehicle(TimeStampedModel):
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="vehicles"
    )
    name = models.CharField(max_length=120, verbose_name="Название машины")
    registration_number = models.CharField(
        max_length=20, blank=True, verbose_name="Государственный номер"
    )
    body_type = models.CharField(
        max_length=32, choices=BodyType.choices, default=BodyType.VAN
    )
    capacity_kg = models.PositiveIntegerField(
        default=1500, verbose_name="Грузоподъёмность, кг"
    )
    cargo_length_m = models.DecimalField(max_digits=5, decimal_places=2, default="3.00")
    cargo_width_m = models.DecimalField(max_digits=5, decimal_places=2, default="2.00")
    cargo_height_m = models.DecimalField(max_digits=5, decimal_places=2, default="2.00")
    fuel_consumption_l100 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default="14.00",
        verbose_name="Расход топлива, л/100 км",
    )
    fuel_price_rub = models.DecimalField(
        max_digits=7, decimal_places=2, default="65.00", verbose_name="Цена топлива"
    )
    maintenance_cost_per_km = models.DecimalField(
        max_digits=7,
        decimal_places=2,
        default="12.00",
        verbose_name="Амортизация на километр",
    )
    current_lat = models.FloatField(null=True, blank=True)
    current_lon = models.FloatField(null=True, blank=True)
    is_available = models.BooleanField(default=True)
    is_demo = models.BooleanField(default=False)

    def __str__(self) -> str:
        return self.name


class CargoOrder(TimeStampedModel):
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="created_cargo_orders",
        null=True,
        blank=True,
    )
    source = models.CharField(max_length=100, default="Прямой заказ")
    external_id = models.CharField(max_length=255, blank=True)
    source_url = models.URLField(blank=True)
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    origin_region = models.CharField(max_length=150)
    origin_city = models.CharField(max_length=150)
    origin_address = models.CharField(max_length=500, blank=True)
    origin_lat = models.FloatField(null=True, blank=True)
    origin_lon = models.FloatField(null=True, blank=True)
    destination_region = models.CharField(max_length=150)
    destination_city = models.CharField(max_length=150)
    destination_address = models.CharField(max_length=500, blank=True)
    destination_lat = models.FloatField(null=True, blank=True)
    destination_lon = models.FloatField(null=True, blank=True)
    distance_km = models.PositiveIntegerField(default=0)
    weight_kg = models.PositiveIntegerField()
    volume_m3 = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    body_type = models.CharField(
        max_length=32, choices=BodyType.choices, default=BodyType.ANY
    )
    loading_at = models.DateTimeField()
    unloading_at = models.DateTimeField(null=True, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    payment_type = models.CharField(
        max_length=32, choices=PaymentType.choices, default=PaymentType.NEGOTIABLE
    )
    customer_name = models.CharField(max_length=255, blank=True)
    customer_rating = models.DecimalField(max_digits=3, decimal_places=2, default="5.00")
    status = models.CharField(
        max_length=32, choices=OrderStatus.choices, default=OrderStatus.OPEN
    )
    has_return_load = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "loading_at"]),
            models.Index(fields=["origin_region", "destination_region"]),
            models.Index(fields=["body_type"]),
            models.Index(fields=["price"]),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=["source", "external_id"],
                condition=~Q(external_id=""),
                name="unique_external_order_per_source",
            )
        ]

    def __str__(self) -> str:
        return f"{self.origin_city} → {self.destination_city}"


class SavedOrder(TimeStampedModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_orders"
    )
    order = models.ForeignKey(
        CargoOrder, on_delete=models.CASCADE, related_name="saved_by"
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "order"], name="unique_saved_order"
            )
        ]


class BookingStatus(models.TextChoices):
    REQUESTED = "requested", "Запрошено"
    CONFIRMED = "confirmed", "Подтверждено"
    REJECTED = "rejected", "Отклонено"
    CANCELLED = "cancelled", "Отменено"


class Booking(TimeStampedModel):
    order = models.OneToOneField(
        CargoOrder, on_delete=models.CASCADE, related_name="booking"
    )
    carrier = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookings"
    )
    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name="bookings"
    )
    status = models.CharField(
        max_length=32, choices=BookingStatus.choices, default=BookingStatus.REQUESTED
    )
    offered_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )

    def __str__(self) -> str:
        return f"Бронирование заказа {self.order_id}"
