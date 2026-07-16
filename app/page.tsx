"use client";

import {
  ChevronDown,
  ListFilter,
  Map,
  RefreshCw,
  Route,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  Hero,
  MobileNav,
  Sidebar,
  StatStrip,
  Topbar,
} from "@/components/layout/AppChrome";
import { OrdersMap } from "@/components/map/OrdersMap";
import { CreateOrderModal } from "@/components/modals/CreateOrderModal";
import { OrderCard } from "@/components/orders/OrderCard";
import { OrderDetail } from "@/components/orders/OrderDetail";
import { useOrders } from "@/hooks/use-orders";
import { bookOrder, formatMoney, toggleSavedOrder } from "@/lib/api";

export default function Home() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [mode, setMode] = useState<"recommended" | "return">("recommended");
  const [sort, setSort] = useState<"profit" | "distance">("profit");
  const [page, setPage] = useState(1);
  const [showDetail, setShowDetail] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [booking, setBooking] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { orders, count, loading, error, reload } = useOrders({
    vehicleId: 1,
    mode,
    sort,
    page,
    pageSize: 10,
  });

  useEffect(() => {
    setPage(1);
  }, [mode, sort]);

  useEffect(() => {
    if (orders.length && !orders.some((order) => order.id === selectedId)) {
      setSelectedId(orders[0].id);
    }
  }, [orders, selectedId]);

  useEffect(() => {
    if (window.innerWidth > 820) setShowDetail(true);
  }, []);

  const selectedOrder =
    orders.find((order) => order.id === selectedId) ?? orders[0] ?? null;
  const potentialIncome = useMemo(
    () => orders.slice(0, 3).reduce((sum, order) => sum + order.profit, 0),
    [orders],
  );
  const averageDeadhead = orders.length
    ? Math.round(orders.reduce((sum, order) => sum + order.deadhead, 0) / orders.length)
    : 0;

  function selectOrder(id: number) {
    setSelectedId(id);
    setActionError(null);
    setShowDetail(true);
  }

  async function saveOrder(id: number) {
    try {
      await toggleSavedOrder(id);
      reload();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Не удалось сохранить.");
    }
  }

  async function handleBooking() {
    if (!selectedOrder) return;
    setBooking(true);
    setActionError(null);
    try {
      await bookOrder(selectedOrder.id, 1);
      setShowDetail(false);
      reload();
    } catch (caught) {
      setActionError(caught instanceof Error ? caught.message : "Не удалось забронировать.");
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Topbar onCreate={() => setShowCreate(true)} />
        <div className="content">
          <Hero
            count={count}
            bestProfit={formatMoney(orders[0]?.profit ?? 0)}
            onAi={() => setShowCreate(true)}
          />
          <StatStrip
            potentialIncome={formatMoney(potentialIncome)}
            averageDeadhead={averageDeadhead}
          />
          <section className="workspace">
            <div className="workspace-header">
              <div><h2>Подходящие заказы</h2><span>{count} из базы данных</span></div>
              <div className="view-switcher">
                <button className="active"><ListFilter size={16} />Список</button>
                <button><Map size={16} />Карта</button>
              </div>
            </div>
            <div className="mode-tabs">
              <button className={mode === "recommended" ? "active" : ""} onClick={() => setMode("recommended")}>
                <Sparkles size={16} />Рекомендуем
              </button>
              <button className={mode === "return" ? "active" : ""} onClick={() => setMode("return")}>
                <Route size={16} />Обратный груз
              </button>
              <div />
              <button className="filter-button"><SlidersHorizontal size={16} />Фильтры</button>
            </div>
            <div className="results-toolbar">
              <p>Для <strong>ГАЗель Next</strong> · до 2,7 т · фургон</p>
              <button onClick={() => setSort(sort === "profit" ? "distance" : "profit")}>
                Сначала: {sort === "profit" ? "выгодные" : "ближайшие"} <ChevronDown size={15} />
              </button>
            </div>
            {loading && <div className="state-card">Загружаем заказы из API…</div>}
            {error && (
              <div className="state-card error">
                <span>{error}</span>
                <button onClick={reload}><RefreshCw size={15} />Повторить</button>
              </div>
            )}
            {!loading && !error && orders.length === 0 && (
              <div className="state-card">Подходящих открытых заказов пока нет.</div>
            )}
            {!error && orders.length > 0 && (
              <div className="results-layout">
                <div className="orders-list">
                  {orders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      selected={selectedId === order.id}
                      onSelect={() => selectOrder(order.id)}
                      onSave={() => void saveOrder(order.id)}
                    />
                  ))}
                  {page * 10 < count && (
                    <button className="load-more" onClick={() => setPage((value) => value + 1)}>
                      Следующая страница <ChevronDown size={17} />
                    </button>
                  )}
                </div>
                <OrdersMap orders={orders} selectedId={selectedId} onSelect={selectOrder} />
              </div>
            )}
          </section>
        </div>
      </main>
      {showDetail && selectedOrder && (
        <OrderDetail
          order={selectedOrder}
          onClose={() => setShowDetail(false)}
          onBook={() => void handleBooking()}
          booking={booking}
          error={actionError}
        />
      )}
      {showCreate && <CreateOrderModal onClose={() => setShowCreate(false)} />}
      <MobileNav onCreate={() => setShowCreate(true)} />
    </div>
  );
}
