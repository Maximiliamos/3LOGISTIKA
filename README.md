# 3LOGISTIKA

Рабочий вертикальный MVP платформы малотоннажных грузоперевозок:
Next.js-интерфейс перевозчика, Django REST API, база заказов и машин,
объяснимый matching, расчёт экономики, JWT и защищённое бронирование.

## Что уже работает

- заказы и автомобили хранятся в базе данных;
- выдача фильтруется по технической совместимости с машиной;
- прибыль рассчитывается из топлива, пробега и амортизации;
- рейтинг заказа сопровождается понятными причинами;
- сортировка работает по прибыли или расстоянию подачи;
- есть отдельный режим обратных грузов;
- текстовая заявка разбирается Python-parser'ом;
- бронирование выполняется в транзакции и защищено от дублей;
- доступны JWT API, Django admin и каркас фоновых интеграций;
- frontend показывает loading, empty и error состояния;
- проект запускается локально или полностью через Docker Compose.

## Быстрый запуск через Docker

Требуется Docker Desktop:

```powershell
docker compose up --build
```

После запуска:

- интерфейс: [http://localhost:3000](http://localhost:3000)
- API: [http://localhost:8000/api/v1/orders/?vehicle_id=1](http://localhost:8000/api/v1/orders/?vehicle_id=1)
- admin: [http://localhost:8000/admin/](http://localhost:8000/admin/)

Миграции и демонстрационные данные создаются автоматически. Демонстрационный
пользователь: `demo`, пароль: `demo-password`.

## Локальная разработка без Docker

Backend по умолчанию использует SQLite:

```powershell
Copy-Item .env.example .env
python -m pip install -r backend\requirements.txt
cd backend
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

В другом терминале:

```powershell
npm install
npm run dev
```

## Проверки

```powershell
npm run build

cd backend
python manage.py check
python manage.py makemigrations --check --dry-run
python -m pytest
```

Конкурентный тест блокировок выполняется только на PostgreSQL. Полный контур:

```powershell
docker compose build backend
docker compose run --rm `
  -e DJANGO_SECRET_KEY=test-secret `
  -e DATABASE_URL=postgresql://logistika:logistika@db:5432/logistika `
  backend python -m pytest
```

## Production-конфигурация

Production overlay требует явных секретов, отключает demo seed и не публикует
порты PostgreSQL, Redis и Django наружу:

```powershell
Copy-Item .env.production.example .env.production
# Замените все placeholder-значения в .env.production.
docker compose --env-file .env.production `
  -f docker-compose.yml `
  -f docker-compose.prod.yml `
  up --build -d
```

Frontend обращается к `/api/...` на собственном домене. Next.js перенаправляет
эти запросы в Django по внутреннему адресу `http://backend:8000`, поэтому
удалённому пользователю не требуется доступ к `localhost:8000`.

В production обязательны:

- длинный случайный `DJANGO_SECRET_KEY`;
- `DEBUG=false`;
- реальные `ALLOWED_HOSTS` и `CORS_ALLOWED_ORIGINS`;
- случайный пароль PostgreSQL и согласованный `DATABASE_URL`;
- `SEED_DEMO=false`.

## Основные API

```text
GET    /api/v1/orders/?vehicle_id=1
POST   /api/v1/orders/
POST   /api/v1/orders/{id}/save/
POST   /api/v1/orders/{id}/book/
GET    /api/v1/vehicles/
POST   /api/v1/vehicles/
POST   /api/v1/ai/parse-order/
POST   /api/v1/auth/token/
POST   /api/v1/auth/token/refresh/
```

Изменяющие данные запросы требуют JWT. Публичными оставлены чтение открытых
заказов, демонстрационной машины и parser заявки.

## Ограничения текущего этапа

- карта пока остаётся визуальным макетом;
- расстояние подачи считается по формуле Хаверсина, не по дорогам;
- parser использует регулярные выражения и словари, а не LLM;
- внешний коннектор пока определяет интерфейс, но не подключён к площадке;
- frontend автоматически авторизует демонстрационного пользователя для пилота.
