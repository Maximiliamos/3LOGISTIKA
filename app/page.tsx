"use client";

import {
  ArrowDown,
  ArrowRight,
  Bell,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Clock3,
  Fuel,
  LayoutDashboard,
  ListFilter,
  Map,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  Package,
  Plus,
  Route,
  Search,
  Send,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  WalletCards,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Order = {
  id: number;
  source: string;
  sourceTone: "green" | "blue" | "orange";
  title: string;
  from: string;
  to: string;
  distance: number;
  deadhead: number;
  cargo: string;
  weight: string;
  body: string;
  loading: string;
  price: number;
  profit: number;
  perKm: number;
  score: number;
  reliability: string;
  payment: string;
  tags: string[];
  coordinates: [number, number];
};

const orders: Order[] = [
  {
    id: 1,
    source: "Прямой заказ",
    sourceTone: "green",
    title: "Бытовая техника на палетах",
    from: "Москва, СВАО",
    to: "Ярославль",
    distance: 268,
    deadhead: 8,
    cargo: "Техника",
    weight: "1,8 т",
    body: "Фургон",
    loading: "Сегодня, 14:00–16:00",
    price: 41000,
    profit: 27680,
    perKm: 153,
    score: 96,
    reliability: "Проверен",
    payment: "Безнал, 3 дня",
    tags: ["Лучший выбор", "Без НДС"],
    coordinates: [58, 31],
  },
  {
    id: 2,
    source: "ATI.SU",
    sourceTone: "blue",
    title: "Стройматериалы",
    from: "Москва, Люберцы",
    to: "Владимир",
    distance: 195,
    deadhead: 17,
    cargo: "Сухие смеси",
    weight: "2,4 т",
    body: "Тент",
    loading: "Сегодня, до 18:00",
    price: 31500,
    profit: 20240,
    perKm: 162,
    score: 91,
    reliability: "4,9 из 5",
    payment: "Наличные",
    tags: ["Быстрая оплата"],
    coordinates: [45, 50],
  },
  {
    id: 3,
    source: "Перевозка 24",
    sourceTone: "orange",
    title: "Мебель в упаковке",
    from: "Москва, Химки",
    to: "Тверь",
    distance: 184,
    deadhead: 22,
    cargo: "Мебель",
    weight: "1,2 т",
    body: "Фургон",
    loading: "Завтра, 08:00",
    price: 28000,
    profit: 17700,
    perKm: 152,
    score: 87,
    reliability: "Новый клиент",
    payment: "Безнал, 5 дней",
    tags: ["Есть обратный груз"],
    coordinates: [37, 25],
  },
  {
    id: 4,
    source: "Прямой заказ",
    sourceTone: "green",
    title: "Продукты питания",
    from: "Москва, Домодедово",
    to: "Коломна",
    distance: 132,
    deadhead: 31,
    cargo: "Продукты",
    weight: "2,1 т",
    body: "Рефрижератор",
    loading: "Завтра, 06:30",
    price: 23500,
    profit: 13950,
    perKm: 178,
    score: 82,
    reliability: "Проверен",
    payment: "Безнал, 3 дня",
    tags: ["Температура +4°C"],
    coordinates: [67, 56],
  },
];

const formatMoney = (value: number) =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₽";

function Sidebar() {
  const items = [
    [LayoutDashboard, "Обзор"],
    [Search, "Поиск грузов"],
    [Route, "Мои рейсы", "3"],
    [Truck, "Автопарк"],
    [MessageCircle, "Сообщения", "2"],
    [BriefcaseBusiness, "Документы"],
  ] as const;

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Navigation size={20} strokeWidth={2.7} />
        </div>
        <div>
          <strong>логистика</strong>
          <span>AI</span>
        </div>
      </div>

      <nav className="side-nav">
        <p className="nav-label">Рабочее пространство</p>
        {items.map(([Icon, label, badge]) => (
          <button
            className={`nav-item ${label === "Поиск грузов" ? "active" : ""}`}
            key={label}
          >
            <Icon size={19} />
            <span>{label}</span>
            {badge && <em>{badge}</em>}
          </button>
        ))}
      </nav>

      <div className="sidebar-spacer" />
      <div className="pro-card">
        <div className="pro-icon">
          <Sparkles size={17} />
        </div>
        <strong>AI-диспетчер</strong>
        <p>Экономит до 4 часов на поиске груза каждый день.</p>
        <button>Тариф Pro</button>
      </div>
      <button className="nav-item">
        <Settings size={19} />
        <span>Настройки</span>
      </button>
      <div className="profile-mini">
        <div className="avatar">МК</div>
        <div>
          <strong>Максим К.</strong>
          <span>ИП · Перевозчик</span>
        </div>
        <ChevronRight size={16} />
      </div>
    </aside>
  );
}

function Topbar({ onCreate }: { onCreate: () => void }) {
  return (
    <header className="topbar">
      <button className="mobile-menu" aria-label="Открыть меню">
        <Menu size={22} />
      </button>
      <div className="vehicle-select">
        <div className="vehicle-icon">
          <Truck size={20} />
        </div>
        <div>
          <span>Активная машина</span>
          <strong>ГАЗель Next · А123ВС 77</strong>
        </div>
        <ChevronDown size={17} />
      </div>
      <div className="vehicle-status">
        <i />
        Свободна сейчас
      </div>
      <div className="topbar-spacer" />
      <button className="icon-button" aria-label="Уведомления">
        <Bell size={20} />
        <b />
      </button>
      <button className="create-button" onClick={onCreate}>
        <Plus size={18} />
        Создать заявку
      </button>
    </header>
  );
}

function Hero({ onAi }: { onAi: () => void }) {
  return (
    <section className="hero">
      <div>
        <div className="eyebrow">
          <Sparkles size={14} />
          AI-рекомендации обновлены 2 минуты назад
        </div>
        <h1>
          Доброе утро, Максим.
          <br />
          <span>Куда едем сегодня?</span>
        </h1>
        <p>
          Нашли <strong>12 подходящих заказов</strong> для вашей машины.
          Лучший принесёт примерно <strong>27 680 ₽ чистыми.</strong>
        </p>
      </div>
      <button className="ai-input" onClick={onAi}>
        <span className="ai-orb">
          <Sparkles size={19} />
        </span>
        <span>
          <small>Можно просто написать</small>
          «Найди груз до Ярославля на сегодня»
        </span>
        <Send size={18} />
      </button>
    </section>
  );
}

function StatStrip() {
  const stats = [
    {
      icon: WalletCards,
      label: "Потенциальный доход",
      value: "86 400 ₽",
      note: "по 3 лучшим заказам",
    },
    {
      icon: Route,
      label: "Средний холостой пробег",
      value: "14 км",
      note: "на 8 км меньше среднего",
    },
    {
      icon: Clock3,
      label: "Время на поиск",
      value: "12 мин",
      note: "сэкономлено 2 ч 40 мин",
    },
  ];

  return (
    <div className="stat-strip">
      {stats.map(({ icon: Icon, label, value, note }) => (
        <div className="stat" key={label}>
          <span className="stat-icon">
            <Icon size={19} />
          </span>
          <div>
            <small>{label}</small>
            <strong>{value}</strong>
            <em>{note}</em>
          </div>
        </div>
      ))}
    </div>
  );
}

function MapPanel({
  selected,
  onSelect,
}: {
  selected: number;
  onSelect: (id: number) => void;
}) {
  return (
    <div className="map-panel">
      <div className="map-grid" />
      <div className="road road-one" />
      <div className="road road-two" />
      <div className="road road-three" />
      <div className="map-label label-moscow">МОСКВА</div>
      <div className="map-label label-yaroslavl">ЯРОСЛАВЛЬ</div>
      <div className="map-label label-vladimir">ВЛАДИМИР</div>
      <div className="map-label label-tver">ТВЕРЬ</div>
      <div className="map-route" />
      <div className="truck-pin">
        <Truck size={17} />
      </div>
      {orders.map((order, index) => (
        <button
          key={order.id}
          className={`price-pin pin-${index + 1} ${
            selected === order.id ? "active" : ""
          }`}
          onClick={() => onSelect(order.id)}
        >
          {Math.round(order.price / 1000)} тыс.
        </button>
      ))}
      <div className="map-controls">
        <button>
          <Plus size={17} />
        </button>
        <button>−</button>
        <button>
          <Navigation size={17} />
        </button>
      </div>
      <div className="map-legend">
        <span>
          <i className="best" /> Выгодные
        </span>
        <span>
          <i /> Остальные
        </span>
      </div>
    </div>
  );
}

function OrderCard({
  order,
  selected,
  saved,
  onSelect,
  onSave,
}: {
  order: Order;
  selected: boolean;
  saved: boolean;
  onSelect: () => void;
  onSave: () => void;
}) {
  return (
    <article
      className={`order-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
    >
      <div className="card-top">
        <span className={`source ${order.sourceTone}`}>{order.source}</span>
        <span className="match-score">
          <Zap size={13} fill="currentColor" />
          {order.score}% подходит
        </span>
        <button
          className={`save-button ${saved ? "saved" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            onSave();
          }}
          aria-label="Сохранить заказ"
        >
          <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <h3>{order.title}</h3>
      <div className="route-line">
        <div className="route-dots">
          <i />
          <span />
          <b />
        </div>
        <div className="route-cities">
          <div>
            <strong>{order.from}</strong>
            <span>подача {order.deadhead} км</span>
          </div>
          <div>
            <strong>{order.to}</strong>
            <span>{order.distance} км · ~4 ч 10 мин</span>
          </div>
        </div>
      </div>
      <div className="cargo-meta">
        <span>
          <Package size={15} /> {order.weight}
        </span>
        <span>
          <Truck size={15} /> {order.body}
        </span>
        <span>
          <CalendarDays size={15} /> {order.loading}
        </span>
      </div>
      <div className="card-bottom">
        <div className="price-block">
          <small>Ставка</small>
          <strong>{formatMoney(order.price)}</strong>
          <span>{order.perKm} ₽/км</span>
        </div>
        <div className="profit-block">
          <small>
            <Sparkles size={12} /> Чистыми
          </small>
          <strong>≈ {formatMoney(order.profit)}</strong>
        </div>
        <button className="details-button">
          Подробнее <ArrowRight size={16} />
        </button>
      </div>
    </article>
  );
}

function OrderDetail({
  order,
  onClose,
  onBook,
  booked,
}: {
  order: Order;
  onClose: () => void;
  onBook: () => void;
  booked: boolean;
}) {
  return (
    <aside className="detail-panel">
      <button className="detail-close" onClick={onClose}>
        <X size={19} />
      </button>
      <div className="detail-heading">
        <span className={`source ${order.sourceTone}`}>{order.source}</span>
        <span className="match-score">
          <Zap size={13} fill="currentColor" /> {order.score}% подходит
        </span>
        <h2>{order.from.split(",")[0]} → {order.to}</h2>
        <p>{order.title}</p>
      </div>
      <div className="detail-route">
        <div>
          <MapPin size={17} />
          <span>
            <small>Загрузка</small>
            <strong>{order.from}</strong>
            <em>{order.loading}</em>
          </span>
        </div>
        <div className="route-connector">
          <span>{order.distance} км</span>
        </div>
        <div>
          <Navigation size={17} />
          <span>
            <small>Выгрузка</small>
            <strong>{order.to}</strong>
            <em>Сегодня, до 22:00</em>
          </span>
        </div>
      </div>
      <div className="profit-calculation">
        <div className="calc-title">
          <span>
            <Sparkles size={16} /> Расчёт AI
          </span>
          <small>для ГАЗель Next</small>
        </div>
        <div className="calc-row">
          <span>Ставка заказчика</span>
          <strong>{formatMoney(order.price)}</strong>
        </div>
        <div className="calc-row muted">
          <span>
            <Fuel size={14} /> Топливо
          </span>
          <strong>− 7 240 ₽</strong>
        </div>
        <div className="calc-row muted">
          <span>
            <Route size={14} /> Амортизация и платные дороги
          </span>
          <strong>− 6 080 ₽</strong>
        </div>
        <div className="calc-total">
          <span>Останется чистыми</span>
          <strong>≈ {formatMoney(order.profit)}</strong>
        </div>
      </div>
      <div className="customer-card">
        <div className="customer-avatar">М</div>
        <div>
          <small>Заказчик</small>
          <strong>ООО «Меридиан»</strong>
          <span>
            <Star size={13} fill="currentColor" /> 4,9 · 126 перевозок
          </span>
        </div>
        <ShieldCheck size={20} />
      </div>
      <div className="detail-tags">
        {order.tags.map((tag) => (
          <span key={tag}>
            <Check size={13} /> {tag}
          </span>
        ))}
        <span>
          <Clock3 size={13} /> {order.payment}
        </span>
      </div>
      <div className="detail-actions">
        <button className="message-button">
          <MessageCircle size={17} /> Написать
        </button>
        <button
          className={`book-button ${booked ? "booked" : ""}`}
          onClick={onBook}
        >
          {booked ? <Check size={18} /> : <Zap size={18} />}
          {booked ? "Заказ забронирован" : "Взять за 41 000 ₽"}
        </button>
      </div>
      <p className="legal-note">
        Нажимая кнопку, вы отправите заказчику запрос на бронирование.
      </p>
    </aside>
  );
}

function CreateModal({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState("");
  const [parsed, setParsed] = useState(false);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="create-modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} /> Быстрое создание
            </span>
            <h2>Опишите груз обычным текстом</h2>
            <p>AI заполнит маршрут, параметры груза и предложит ставку.</p>
          </div>
          <button onClick={onClose}>
            <X size={21} />
          </button>
        </div>
        <div className="prompt-box">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setParsed(false);
            }}
            placeholder="Например: завтра отвезти 2 палеты бытовой техники из Москвы в Ярославль, вес 1,5 тонны, нужен фургон..."
          />
          <div>
            <span>⌘ Enter — распознать</span>
            <button
              disabled={!text.trim()}
              onClick={() => setParsed(true)}
            >
              <Sparkles size={16} /> Распознать заявку
            </button>
          </div>
        </div>
        {parsed && (
          <div className="parsed-result">
            <div className="parsed-title">
              <span>
                <Check size={16} /> Данные распознаны
              </span>
              <small>Уверенность 94%</small>
            </div>
            <div className="parsed-grid">
              <label>
                Откуда
                <input defaultValue="Москва" />
              </label>
              <label>
                Куда
                <input defaultValue="Ярославль" />
              </label>
              <label>
                Вес
                <input defaultValue="1,5 т" />
              </label>
              <label>
                Тип кузова
                <input defaultValue="Фургон" />
              </label>
            </div>
            <div className="recommended-rate">
              <span>
                <Sparkles size={16} /> Рыночная ставка
              </span>
              <strong>38 000–43 000 ₽</strong>
            </div>
          </div>
        )}
        <div className="modal-footer">
          <span>Шаг 1 из 3 · Основные параметры</span>
          <button disabled={!parsed}>
            Продолжить <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [selected, setSelected] = useState(1);
  const [saved, setSaved] = useState<number[]>([3]);
  const [mode, setMode] = useState<"recommended" | "route" | "return">(
    "recommended",
  );
  const [showDetail, setShowDetail] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [booked, setBooked] = useState(false);
  const [sort, setSort] = useState<"profit" | "distance">("profit");

  const displayedOrders = useMemo(() => {
    const result = [...orders];
    if (sort === "distance") result.sort((a, b) => a.deadhead - b.deadhead);
    else result.sort((a, b) => b.profit - a.profit);
    return result;
  }, [sort]);

  const selectedOrder =
    orders.find((order) => order.id === selected) ?? orders[0];

  useEffect(() => {
    if (window.innerWidth > 820) setShowDetail(true);
  }, []);

  const selectOrder = (id: number) => {
    setSelected(id);
    setBooked(false);
    setShowDetail(true);
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Topbar onCreate={() => setShowCreate(true)} />
        <div className="content">
          <Hero onAi={() => setShowCreate(true)} />
          <StatStrip />

          <section className="workspace">
            <div className="workspace-header">
              <div>
                <h2>Подходящие заказы</h2>
                <span>12 новых · 38 всего</span>
              </div>
              <div className="view-switcher">
                <button className="active">
                  <ListFilter size={16} /> Список
                </button>
                <button>
                  <Map size={16} /> Карта
                </button>
              </div>
            </div>

            <div className="mode-tabs">
              {[
                ["recommended", Sparkles, "Рекомендуем"],
                ["route", Route, "По маршруту"],
                ["return", ArrowDown, "Обратный груз"],
              ].map(([value, Icon, label]) => {
                const TabIcon = Icon as typeof Sparkles;
                return (
                  <button
                    key={value as string}
                    className={mode === value ? "active" : ""}
                    onClick={() =>
                      setMode(value as "recommended" | "route" | "return")
                    }
                  >
                    <TabIcon size={16} />
                    {label as string}
                    {value === "return" && <em>4</em>}
                  </button>
                );
              })}
              <div />
              <button className="filter-button">
                <SlidersHorizontal size={16} /> Фильтры <b>3</b>
              </button>
            </div>

            <div className="results-toolbar">
              <p>
                Для <strong>ГАЗель Next</strong> · до 2,7 т · фургон
              </p>
              <button
                onClick={() =>
                  setSort(sort === "profit" ? "distance" : "profit")
                }
              >
                Сначала: {sort === "profit" ? "выгодные" : "ближайшие"}{" "}
                <ChevronDown size={15} />
              </button>
            </div>

            <div className="results-layout">
              <div className="orders-list">
                {displayedOrders.map((order) => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    selected={selected === order.id}
                    saved={saved.includes(order.id)}
                    onSelect={() => selectOrder(order.id)}
                    onSave={() =>
                      setSaved((current) =>
                        current.includes(order.id)
                          ? current.filter((id) => id !== order.id)
                          : [...current, order.id],
                      )
                    }
                  />
                ))}
                <button className="load-more">
                  Показать ещё 8 заказов <ChevronDown size={17} />
                </button>
              </div>
              <MapPanel selected={selected} onSelect={selectOrder} />
            </div>
          </section>
        </div>
      </main>
      {showDetail && (
        <OrderDetail
          order={selectedOrder}
          onClose={() => setShowDetail(false)}
          booked={booked}
          onBook={() => setBooked(true)}
        />
      )}
      {!showDetail && (
        <button
          className="reopen-detail"
          onClick={() => setShowDetail(true)}
          aria-label="Открыть карточку заказа"
        >
          <ChevronLeft size={20} />
        </button>
      )}
      {showCreate && <CreateModal onClose={() => setShowCreate(false)} />}
      <nav className="mobile-nav">
        <button className="active">
          <Search size={20} />
          <span>Поиск</span>
        </button>
        <button>
          <Route size={20} />
          <span>Рейсы</span>
        </button>
        <button className="mobile-create" onClick={() => setShowCreate(true)}>
          <Plus size={22} />
        </button>
        <button>
          <Bell size={20} />
          <span>События</span>
        </button>
        <button>
          <CircleUserRound size={20} />
          <span>Профиль</span>
        </button>
      </nav>
    </div>
  );
}
