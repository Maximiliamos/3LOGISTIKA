"use client";

import {
  Check,
  Fuel,
  MapPin,
  MessageCircle,
  Navigation,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  X,
  Zap,
} from "lucide-react";

import { formatMoney } from "@/lib/api";
import type { Order } from "@/types/order";

export function OrderDetail({
  order,
  onClose,
  onBook,
  booking,
  error,
}: {
  order: Order;
  onClose: () => void;
  onBook: () => void;
  booking: boolean;
  error: string | null;
}) {
  const economics = order.economics;
  return (
    <aside className="detail-panel">
      <button className="detail-close" onClick={onClose}><X size={19} /></button>
      <div className="detail-heading">
        <span className={`source ${order.sourceTone}`}>{order.source}</span>
        <span className="match-score"><Zap size={13} fill="currentColor" />{order.score}% подходит</span>
        <h2>{order.from.split(",")[0]} → {order.to}</h2>
        <p>{order.title}</p>
      </div>
      <div className="detail-route">
        <div><MapPin size={17} /><span><small>Загрузка</small><strong>{order.from}</strong><em>{order.loading}</em></span></div>
        <div className="route-connector"><span>{order.distance} км</span></div>
        <div><Navigation size={17} /><span><small>Выгрузка</small><strong>{order.to}</strong><em>{order.unloading}</em></span></div>
      </div>
      <div className="profit-calculation">
        <div className="calc-title"><span><Sparkles size={16} />Расчёт AI</span><small>для ГАЗель Next</small></div>
        <div className="calc-row"><span>Ставка заказчика</span><strong>{formatMoney(order.price)}</strong></div>
        <div className="calc-row muted"><span><Fuel size={14} />Топливо</span><strong>− {formatMoney(economics?.fuel_cost ?? 0)}</strong></div>
        <div className="calc-row muted"><span><Route size={14} />Амортизация</span><strong>− {formatMoney(economics?.maintenance_cost ?? 0)}</strong></div>
        <div className="calc-total"><span>Останется чистыми</span><strong>≈ {formatMoney(order.profit)}</strong></div>
      </div>
      <div className="customer-card">
        <div className="customer-avatar">{order.customerName.slice(0, 1)}</div>
        <div><small>Заказчик</small><strong>{order.customerName}</strong><span><Star size={13} fill="currentColor" /> {order.reliability}</span></div>
        <ShieldCheck size={20} />
      </div>
      <div className="detail-tags">
        {order.tags.map((tag) => <span key={tag}><Check size={13} />{tag}</span>)}
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="detail-actions">
        <button className="message-button"><MessageCircle size={17} />Написать</button>
        <button className="book-button" disabled={booking} onClick={onBook}>
          {booking ? <Sparkles size={18} /> : <Zap size={18} />}
          {booking ? "Бронируем…" : `Взять за ${formatMoney(order.price)}`}
        </button>
      </div>
    </aside>
  );
}
