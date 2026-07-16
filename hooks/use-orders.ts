"use client";

import { useCallback, useEffect, useState } from "react";

import { getOrders, type OrderQuery } from "@/lib/api";
import type { Order } from "@/types/order";

export function useOrders(query: OrderQuery) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await getOrders(query, controller.signal);
        setOrders(result.orders);
        setCount(result.count);
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(
          caught instanceof Error ? caught.message : "Не удалось загрузить заказы.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [
    query.vehicleId,
    query.mode,
    query.sort,
    query.originRegion,
    query.destinationRegion,
    query.bodyType,
    query.minPrice,
    query.maxDeadheadKm,
    query.page,
    query.pageSize,
    reloadKey,
  ]);

  return { orders, count, loading, error, reload };
}
