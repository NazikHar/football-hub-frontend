# FOOTBALL HUB — Інтерактивний веб-портал футбольної статистики та новин

Навчальний проєкт із дисципліни **Frontend** (студент групи КМ-41, Гарбарчук Назар).

## Структура репозиторію
- `docs/` — матеріали та звіт Лабораторної роботи №1.
- `frontend/` — статична версія сайту на чистому HTML5, CSS3 та JS (Лабораторні №2–3).
- `client/` — клієнтський застосунок на React + React Router (Лабораторні №4 та №6).
- `server/` — локальний сервер Node.js + Express, SSR на React, авторизація (`bcryptjs`, cookies), файлове сховище, REST API та Swagger (Лабораторні №5–6).

## Як запустити проєкт (Лабораторні №4–6)

Потрібен встановлений **Node.js (LTS)** та **npm**.

1. Зберіть клієнтську частину на React:
```bash
cd client
npm install
npm run build
```

2. Запустіть локальний сервер:
```bash
cd ../server
npm install
node server.js
```

3. Відкрийте сайт у браузері: `http://localhost:3000/`

## Основні сторінки для перевірки
- `http://localhost:3000/` — Головна (React, голосування через `/api/votes`, матчі з `/api/matches`)
- `http://localhost:3000/matches` — Матч-центр та порційне AJAX-підвантаження коментарів (`/api/comments`)
- `http://localhost:3000/tournaments` — Турнірні таблиці з перемиканням ліг
- `http://localhost:3000/weather` — Віджет погоди на стадіонах (Лаб 4, Open-Meteo API + Geolocation API)
- `http://localhost:3000/auth` — Реєстрація, авторизація (`bcryptjs`), HTTP-cookies та перемикач теми (Лаб 5, SSR)
- `http://localhost:3000/ssr/matches` — Серверна генерація коментарів із пагінацією `?page=` (Лаб 5, SSR)
- `http://localhost:3000/api-docs` — Документація REST API у **Swagger** (Лаб 6)

## Перевірка Лабораторних №2–3 (чистий HTML/CSS/JS)
Відкрийте `frontend/index.html` або `frontend/auth.html` у VS Code через розширення **Live Server**.