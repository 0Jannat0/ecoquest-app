# EcoQuest App

React + TypeScript + Vite + Tailwind. Дизайн из Figma Make, код разложен по папкам.

## Запуск

```bash
npm install
cp .env.example .env      # Windows (cmd): copy .env.example .env
npm run dev               # http://localhost:5173
```

## Проверка на телефоне (телефон и компьютер в одной Wi-Fi)

```bash
npm run dev:host
```
В терминале появится строка `Network: http://192.168.x.x:5173`. Открой этот адрес в браузере телефона.

## Структура

```
src/
  main.tsx            точка входа
  App.tsx             корень: подключает язык и запускает приложение
  EcoQuestApp.tsx     «мозг»: баллы, купоны, текущий экран, действия (через api/)
  types.ts            описание данных (задание, награда, купон)
  index.css           стили и цвета дизайна
  screens/            экраны: Onboarding, Registration, Dashboard, QuestsShop, Profile
  components/         повторяющиеся кусочки: Icon, Logo, Avatar, Progress, BottomNav,
                      LanguageSwitcher, QuestModal, CouponModal, QrCode
  data/               тестовые данные (задания, награды)
  api/                связь с бэкендом (client.ts, index.ts) + мок-сервер (mock.ts)
  i18n/               переключение языка EN / RU / KG
API.md                формат запросов и ответов, который ждёт фронт (отдать бэкендеру)
```

## Подключение настоящего бэкенда

1. Согласовать с бэкендером `API.md`, поправить пути и поля в `src/api/index.ts`.
2. В `.env`: `VITE_USE_MOCKS=false` и `VITE_API_URL=адрес сервера`.
