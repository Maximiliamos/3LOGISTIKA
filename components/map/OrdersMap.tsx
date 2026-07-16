"use client";

import { Navigation, Plus, Truck } from "lucide-react";

import type { Order } from "@/types/order";

export function OrdersMap({
  orders,
  selectedId,
  onSelect,
}: {
  orders: Order[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="map-panel">
      <div className="map-grid" />
      <div className="road road-one" /><div className="road road-two" /><div className="road road-three" />
      <div className="map-label label-moscow">МОСКВА</div>
      <div className="map-label label-yaroslavl">ЯРОСЛАВЛЬ</div>
      <div className="map-label label-vladimir">ВЛАДИМИР</div>
      <div className="map-label label-tver">ТВЕРЬ</div>
      <div className="map-route" />
      <div className="truck-pin"><Truck size={17} /></div>
      {orders.slice(0, 4).map((order, index) => (
        <button key={order.id} className={`price-pin pin-${index + 1} ${selectedId === order.id ? "active" : ""}`} onClick={() => onSelect(order.id)}>
          {Math.round(order.price / 1000)} тыс.
        </button>
      ))}
      <div className="map-controls"><button><Plus size={17} /></button><button>−</button><button><Navigation size={17} /></button></div>
      <div className="map-legend"><span><i className="best" />API-заказы</span></div>
    </div>
  );
}
