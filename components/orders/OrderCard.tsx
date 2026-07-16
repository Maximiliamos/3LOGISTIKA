"use client";

import {
  Bookmark,
  CalendarDays,
  ChevronRight,
  Package,
  Route,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";

import { estimateDuration, formatMoney } from "@/lib/api";
import type { Order } from "@/types/order";

export function OrderCard({
  order,
  selected,
  onSelect,
  onSave,
}: {
  order: Order;
  selected: boolean;
  onSelect: () => void;
  onSave: () => void;
}) {
  return (
    <article className={`order-card ${selected ? "selected" : ""}`} onClick={onSelect}>
      <div className="card-top">
        <span className={`source ${order.sourceTone}`}>{order.source}</span>
        <span className="match-score"><Zap size={13} fill="currentColor" />{order.score}% подходит</span>
        <button className={`save-button ${order.isSaved ? "saved" : ""}`} onClick={(event) => { event.stopPropagation(); onSave(); }}>
          <Bookmark size={18} fill={order.isSaved ? "currentColor" : "none"} />
        </button>
      </div>
      <h3>{order.title}</h3>
      <div className="route-line">
        <div className="route-dots"><i /><span /><b /></div>
        <div className="route-cities">
          <div><strong>{order.from}</strong><span>подача {order.deadhead} км</span></div>
          <div><strong>{order.to}</strong><span>{order.distance} км · ~{estimateDuration(order.distance)}</span></div>
        </div>
      </div>
      <div className="cargo-meta">
        <span><Package size={15} />{order.weight}</span>
        <span><Truck size={15} />{order.body}</span>
        <span><CalendarDays size={15} />{order.loading}</span>
        {order.hasReturnLoad && <span><Route size={15} />Обратный груз</span>}
      </div>
      <div className="card-bottom">
        <div className="price-block"><small>Ставка</small><strong>{formatMoney(order.price)}</strong><span>{order.perKm} ₽/км</span></div>
        <div className="profit-block"><small><Sparkles size={12} />Чистыми</small><strong>≈ {formatMoney(order.profit)}</strong></div>
        <button className="details-button">Подробнее <ChevronRight size={16} /></button>
      </div>
    </article>
  );
}
