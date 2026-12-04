# ИИ без тёмного леса — сайт

Витрина и продажа гайдов: каталог на главной, бесплатные первые главы, оплата через ЮKassa и страница заказа
со скачиванием. Публикуется на GitHub Pages: https://bug1vuge.github.io/aibezlesa-site/

## Стек

- React 19, TypeScript 7 (strict), Vite 8, React Router 7
- GSAP 3 (ScrollTrigger, Flip) и Lenis: сцены на скролле и плавная прокрутка
- Процедурная графика (SVG-лес генерируется в коде), шрифты Unbounded и Golos Text локально

## Как устроена оплата

Сайт статический и не хранит ключей. Платёж создаёт сервер бота (репозиторий `ai-bot`):

1. «Оплатить» → `POST {API_URL}/api/checkout` с идентификатором товара. Цену считает сервер.
2. Покупатель платит на странице ЮKassa и возвращается на `/order/?t=<токен>`.
3. Страница заказа спрашивает статус, показывает ссылки на PDF и кнопку подключения Telegram-бота
   для бесплатных обновлений. Токены заказов хранятся в браузере («Мои покупки»).

Персональные данные на сайте не собираются.

## Настройки сборки

| Переменная | По умолчанию | Где задать |
|---|---|---|
| `VITE_API_URL` | `https://89-124-102-117.sslip.io` | Settings → Secrets and variables → Actions → Variables → `API_URL` |
| `VITE_BOT_USERNAME` | `ai_bez_lesa_bot` | Variables → `BOT_USERNAME` |
| `VITE_SELLER_EMAIL` | не показывается | Variables → `SELLER_EMAIL` |
| `BASE_PATH` | `/aibezlesa-site/` | для своего домена — `/` |

## Цены и каталог

- Цены и группы — `src/data/catalog.ts`. Сумму платежа задаёт сервер (`data/products.json` в `ai-bot`):
  меняйте цену в обоих местах.
- Описания, оглавления, обложки и превью страниц выгружаются из исходников гайдов
  (`src/data/guides.generated.json`, `public/covers`, `public/pages`, `public/free`).

## Разработка

```bash
npm ci
npm run dev        # http://localhost:5173/aibezlesa-site/
npm run build      # проверка типов, сборка и копии index.html для каждого адреса
```

Каждый пуш в `main` собирает и публикует сайт через GitHub Actions.
