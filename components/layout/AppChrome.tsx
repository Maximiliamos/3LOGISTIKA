"use client";

import {
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CircleUserRound,
  Clock3,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Navigation,
  Plus,
  Route,
  Search,
  Settings,
  Sparkles,
  Truck,
  WalletCards,
} from "lucide-react";

export function Sidebar() {
  const items = [
    [LayoutDashboard, "Обзор"],
    [Search, "Поиск грузов"],
    [Route, "Мои рейсы"],
    [Truck, "Автопарк"],
    [MessageCircle, "Сообщения"],
    [BriefcaseBusiness, "Документы"],
  ] as const;
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark"><Navigation size={20} /></div>
        <div><strong>логистика</strong><span>AI</span></div>
      </div>
      <nav className="side-nav">
        <p className="nav-label">Рабочее пространство</p>
        {items.map(([Icon, label]) => (
          <button className={`nav-item ${label === "Поиск грузов" ? "active" : ""}`} key={label}>
            <Icon size={19} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <div className="pro-card">
        <div className="pro-icon"><Sparkles size={17} /></div>
        <strong>AI-диспетчер</strong>
        <p>Теперь рекомендации рассчитываются по данным вашей машины.</p>
        <button>Тариф Pro</button>
      </div>
      <button className="nav-item"><Settings size={19} /><span>Настройки</span></button>
      <div className="profile-mini">
        <div className="avatar">МК</div>
        <div><strong>Максим К.</strong><span>ИП · Перевозчик</span></div>
      </div>
    </aside>
  );
}

export function Topbar({ onCreate }: { onCreate: () => void }) {
  return (
    <header className="topbar">
      <button className="mobile-menu"><Menu size={22} /></button>
      <div className="vehicle-select">
        <div className="vehicle-icon"><Truck size={20} /></div>
        <div><span>Активная машина</span><strong>ГАЗель Next · А123ВС 77</strong></div>
      </div>
      <div className="vehicle-status"><i />Свободна сейчас</div>
      <div className="topbar-spacer" />
      <button className="icon-button"><Bell size={20} /><b /></button>
      <button className="create-button" onClick={onCreate}><Plus size={18} />Создать заявку</button>
    </header>
  );
}

export function Hero({
  count,
  bestProfit,
  onAi,
}: {
  count: number;
  bestProfit: string;
  onAi: () => void;
}) {
  return (
    <section className="hero">
      <div>
        <div className="eyebrow"><Sparkles size={14} />Рекомендации рассчитаны сервером</div>
        <h1>Доброе утро, Максим.<br /><span>Куда едем сегодня?</span></h1>
        <p>Нашли <strong>{count} подходящих заказов</strong>. Лучший принесёт примерно <strong>{bestProfit} чистыми.</strong></p>
      </div>
      <button className="ai-input" onClick={onAi}>
        <span className="ai-orb"><Sparkles size={19} /></span>
        <span><small>Можно просто написать</small>«Найди груз до Ярославля на завтра»</span>
        <Navigation size={18} />
      </button>
    </section>
  );
}

export function StatStrip({
  potentialIncome,
  averageDeadhead,
}: {
  potentialIncome: string;
  averageDeadhead: number;
}) {
  const stats = [
    [WalletCards, "Потенциальный доход", potentialIncome, "по текущей выдаче"],
    [Route, "Средний холостой пробег", `${averageDeadhead} км`, "рассчитан от машины"],
    [Clock3, "Данные", "PostgreSQL API", "переживают перезапуск"],
  ] as const;
  return (
    <div className="stat-strip">
      {stats.map(([Icon, label, value, note]) => (
        <div className="stat" key={label}>
          <span className="stat-icon"><Icon size={19} /></span>
          <div><small>{label}</small><strong>{value}</strong><em>{note}</em></div>
        </div>
      ))}
    </div>
  );
}

export function MobileNav({ onCreate }: { onCreate: () => void }) {
  return (
    <nav className="mobile-nav">
      <button className="active"><Search size={20} /><span>Поиск</span></button>
      <button><Route size={20} /><span>Рейсы</span></button>
      <button className="mobile-create" onClick={onCreate}><Plus size={22} /></button>
      <button><Bookmark size={20} /><span>Сохранённые</span></button>
      <button><CircleUserRound size={20} /><span>Профиль</span></button>
    </nav>
  );
}
