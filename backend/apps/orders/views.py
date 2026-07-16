from django.db import transaction
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.filters import CargoOrderFilter
from apps.orders.models import Booking, CargoOrder, OrderStatus, SavedOrder, Vehicle
from apps.orders.serializers import CargoOrderSerializer, VehicleSerializer
from apps.orders.services.text_parser import parse_order_text


class VehicleViewSet(viewsets.ModelViewSet):
    serializer_class = VehicleSerializer

    def get_queryset(self):
        queryset = Vehicle.objects.all()

        if self.action in {"update", "partial_update", "destroy"}:
            if self.request.user.is_staff:
                return queryset
            return queryset.filter(owner=self.request.user)

        if self.request.user.is_authenticated:
            return queryset.filter(Q(owner=self.request.user) | Q(is_demo=True))
        return queryset.filter(is_demo=True)

    def get_permissions(self):
        return [AllowAny()] if self.action in {"list", "retrieve"} else [IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CargoOrderViewSet(viewsets.ModelViewSet):
    serializer_class = CargoOrderSerializer
    filterset_class = CargoOrderFilter
    queryset = CargoOrder.objects.select_related("created_by").all()

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.action in {"list", "retrieve", "save", "book"}:
            return queryset.filter(status=OrderStatus.OPEN)

        if self.action in {"update", "partial_update", "destroy"}:
            if self.request.user.is_staff:
                return queryset
            return queryset.filter(created_by=self.request.user)

        return queryset

    def get_permissions(self):
        return [AllowAny()] if self.action in {"list", "retrieve"} else [IsAuthenticated()]

    def get_vehicle(self):
        vehicle_id = self.request.query_params.get("vehicle_id")
        if not vehicle_id:
            return None

        queryset = Vehicle.objects.all()
        if self.request.user.is_authenticated:
            queryset = queryset.filter(
                Q(owner=self.request.user) | Q(is_demo=True)
            )
        else:
            queryset = queryset.filter(is_demo=True)

        try:
            return queryset.filter(pk=int(vehicle_id)).first()
        except (TypeError, ValueError) as exc:
            raise ValidationError(
                {"vehicle_id": "Некорректный идентификатор машины."}
            ) from exc

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context["vehicle"] = self.get_vehicle()
        if self.request.user.is_authenticated:
            context["saved_order_ids"] = set(
                SavedOrder.objects.filter(user=self.request.user).values_list(
                    "order_id", flat=True
                )
            )
        return context

    def perform_create(self, serializer):
        serializer.save(
            created_by=self.request.user,
            source="Прямой заказ",
            status=OrderStatus.OPEN,
        )

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())[:500]
        rows = list(self.get_serializer(queryset, many=True).data)
        mode = request.query_params.get("mode", "recommended")
        if mode == "return":
            rows = [row for row in rows if row["has_return_load"]]
        max_deadhead = request.query_params.get("max_deadhead_km")
        if max_deadhead:
            try:
                max_value = float(max_deadhead)
            except (TypeError, ValueError) as exc:
                raise ValidationError(
                    {"max_deadhead_km": "Значение должно быть числом."}
                ) from exc
            rows = [
                row
                for row in rows
                if row["deadhead_km"] is not None and row["deadhead_km"] <= max_value
            ]
        if request.query_params.get("suitable_only", "true").lower() == "true":
            rows = [
                row
                for row in rows
                if row["match_suitable"] is not False
            ]
        sort = request.query_params.get("sort", "profit")
        if sort == "distance":
            rows.sort(
                key=lambda row: (
                    row["deadhead_km"]
                    if row["deadhead_km"] is not None
                    else float("inf")
                )
            )
        else:
            rows.sort(
                key=lambda row: (
                    row["economics"]["profit"] if row["economics"] else -1
                ),
                reverse=True,
            )
        try:
            page = max(int(request.query_params.get("page", 1)), 1)
            page_size = min(max(int(request.query_params.get("page_size", 20)), 1), 50)
        except ValueError as exc:
            raise ValidationError("page и page_size должны быть числами.") from exc
        start = (page - 1) * page_size
        return Response(
            {
                "count": len(rows),
                "page": page,
                "page_size": page_size,
                "results": rows[start : start + page_size],
            }
        )

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def save(self, request, pk=None):
        order = self.get_object()
        saved_order, created = SavedOrder.objects.get_or_create(
            user=request.user, order=order
        )
        if not created:
            saved_order.delete()
        return Response({"saved": created})

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def book(self, request, pk=None):
        vehicle_id = request.data.get("vehicle_id")
        if not vehicle_id:
            raise ValidationError({"vehicle_id": "Необходимо выбрать машину."})
        vehicle = get_object_or_404(Vehicle, pk=vehicle_id, owner=request.user)
        with transaction.atomic():
            order = get_object_or_404(
                CargoOrder.objects.select_for_update(),
                pk=pk,
            )
            if order.status != OrderStatus.OPEN:
                raise ValidationError("Заказ уже забронирован или закрыт.")
            if order.weight_kg > vehicle.capacity_kg:
                raise ValidationError("Вес груза превышает грузоподъёмность машины.")
            if order.body_type not in ("any", vehicle.body_type):
                raise ValidationError("Тип кузова машины не подходит.")
            booking = Booking.objects.create(
                order=order,
                carrier=request.user,
                vehicle=vehicle,
                offered_price=order.price,
            )
            order.status = OrderStatus.RESERVED
            order.save(update_fields=["status", "updated_at"])
        return Response(
            {
                "booking_id": booking.id,
                "status": booking.status,
                "message": "Запрос на бронирование создан.",
            },
            status=status.HTTP_201_CREATED,
        )


class ParseOrderTextView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        text = str(request.data.get("text", "")).strip()
        if len(text) < 10:
            return Response(
                {"text": "Описание должно содержать не менее 10 символов."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(parse_order_text(text))
