import type { ApiOrder, Order, ParsedOrder } from "@/types/order";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type OrderQuery = {
  vehicleId?: number;
  mode?: "recommended" | "return";
  sort?: "profit" | "distance";
  originRegion?: string;
  destinationRegion?: string;
  bodyType?: string;
  minPrice?: number;
  maxDeadheadKm?: number;
  page?: number;
  pageSize?: number;
};

const bodyNames: Record<string, string> = {
  any: "Любой",
  van: "Фургон",
  tent: "Тент",
  refrigerator: "Рефрижератор",
  isothermal: "Изотерм",
  flatbed: "Бортовой",
};

const paymentNames: Record<string, string> = {
  cash: "Наличные",
  cashless: "Безналичные",
  card: "Карта",
  negotiable: "По договорённости",
};

export const formatMoney = (value: number) =>
  `${new Intl.NumberFormat("ru-RU").format(value)} ₽`;

export function estimateDuration(distanceKm: number) {
  const minutes = Math.round((distanceKm / 65) * 60);
  return `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
}

function normalizeOrder(order: ApiOrder): Order {
  const price = Number(order.price);
  const normalizedSource = order.source.toLowerCase();
  const sourceTone = normalizedSource.includes("ati")
    ? "blue"
    : normalizedSource.includes("перевозка")
      ? "orange"
      : "green";
  return {
    id: order.id,
    source: order.source,
    sourceTone,
    title: order.title,
    from: [order.origin_city, order.origin_address].filter(Boolean).join(", "),
    to: order.destination_city,
    originLat: order.origin_lat,
    originLon: order.origin_lon,
    destinationLat: order.destination_lat,
    destinationLon: order.destination_lon,
    distance: order.distance_km,
    deadhead: order.deadhead_km ?? 0,
    cargo: order.description || order.title,
    weight:
      order.weight_kg >= 1000
        ? `${(order.weight_kg / 1000).toFixed(1).replace(".", ",")} т`
        : `${order.weight_kg} кг`,
    body: bodyNames[order.body_type] ?? order.body_type,
    loading: new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(order.loading_at)),
    unloading: order.unloading_at
      ? new Intl.DateTimeFormat("ru-RU", {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(order.unloading_at))
      : "По согласованию",
    price,
    profit: order.economics?.profit ?? 0,
    perKm:
      order.economics?.revenue_per_km ??
      Math.round(price / Math.max(order.distance_km, 1)),
    score: order.match_score ?? 0,
    reliability: `${Number(order.customer_rating).toFixed(1)} из 5`,
    customerName: order.customer_name || "Заказчик не указан",
    payment: paymentNames[order.payment_type] ?? order.payment_type,
    hasReturnLoad: order.has_return_load,
    tags: [
      ...order.match_reasons.slice(0, 2),
      ...(order.has_return_load ? ["Есть обратный груз"] : []),
    ],
    economics: order.economics,
    isSaved: order.is_saved,
  };
}

async function apiFetch(path: string, init?: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      data.detail ??
      data.non_field_errors?.[0] ??
      (typeof data === "string" ? data : null) ??
      "Сервер вернул ошибку.";
    throw new Error(message);
  }
  return data;
}

export async function getOrders(query: OrderQuery, signal?: AbortSignal) {
  const params = new URLSearchParams();
  const values: Record<string, string | number | undefined> = {
    vehicle_id: query.vehicleId,
    mode: query.mode,
    sort: query.sort,
    origin_region: query.originRegion,
    destination_region: query.destinationRegion,
    body_type: query.bodyType,
    min_price: query.minPrice,
    max_deadhead_km: query.maxDeadheadKm,
    page: query.page ?? 1,
    page_size: query.pageSize ?? 10,
  };
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const data = await apiFetch(`/api/v1/orders/?${params}`, { signal });
  return {
    count: data.count as number,
    orders: (data.results as ApiOrder[]).map(normalizeOrder),
  };
}

export async function parseOrderText(text: string): Promise<ParsedOrder> {
  return apiFetch("/api/v1/ai/parse-order/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
}

export async function getDemoAccessToken() {
  const cached = sessionStorage.getItem("demo-access-token");
  if (cached) return cached;
  const data = await apiFetch("/api/v1/auth/token/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "demo", password: "demo-password" }),
  });
  sessionStorage.setItem("demo-access-token", data.access);
  return data.access as string;
}

export async function bookOrder(orderId: number, vehicleId: number) {
  const token = await getDemoAccessToken();
  return apiFetch(`/api/v1/orders/${orderId}/book/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vehicle_id: vehicleId }),
  });
}

export async function toggleSavedOrder(orderId: number) {
  const token = await getDemoAccessToken();
  return apiFetch(`/api/v1/orders/${orderId}/save/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
}
