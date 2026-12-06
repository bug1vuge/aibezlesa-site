/** Обращения к серверу оплаты (бот на VPS). Ключи ЮKassa хранятся только на сервере. */
export const API_URL = (import.meta.env.VITE_API_URL || "https://89-124-102-117.sslip.io").replace(/\/$/, "");
export const BOT_USERNAME = import.meta.env.VITE_BOT_USERNAME || "ai_bez_lesa_bot";
export const BOT_URL = `https://t.me/${BOT_USERNAME}`;
/** Бесплатная глава в Telegram-боте: бот присылает PDF и хранит его вместе с будущими покупками */
export const freeInBot = (id: string) => `${BOT_URL}?start=f_${id}`;

export class ApiError extends Error {
  constructor(message: string, public code: string, public status: number) { super(message); }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  } catch {
    throw new ApiError("Нет связи с сервером оплаты. Проверьте интернет и попробуйте ещё раз.", "network", 0);
  }
  let data: unknown = null;
  try { data = await res.json(); } catch { /* пустой ответ */ }
  if (!res.ok) {
    const d = (data ?? {}) as { error?: string; message?: string };
    throw new ApiError(d.message ?? "Сервер оплаты не ответил. Попробуйте через минуту.", d.error ?? "http", res.status);
  }
  return data as T;
}

export interface CheckoutResult { order: string; token: string; status: "pending" | "succeeded"; confirmation_url: string | null }
export interface OrderFile { id: string; title: string; filename: string; url: string }
export interface OrderInfo {
  order: string;
  status: "pending" | "succeeded" | "canceled" | "refunded" | "review";
  title: string;
  amount: number;
  linked: boolean;
  files?: OrderFile[];
  bot_link?: string;
  /** ссылка на незавершённую оплату: есть, пока заказ ждёт оплаты и ссылка не истекла */
  pay_url?: string;
}

/** Ключ вкладки: повторное нажатие «Оплатить» возвращает тот же заказ, а не создаёт второй платёж */
function clientKey(product: string, choice?: string): string {
  const name = `checkout:${product}:${choice ?? ""}`;
  let key = sessionStorage.getItem(name);
  if (!key) {
    key = crypto.randomUUID();
    try { sessionStorage.setItem(name, key); } catch { /* приватный режим — ключ живёт до перезагрузки */ }
  }
  return key;
}

export function resetCheckout(product: string, choice?: string) {
  try { sessionStorage.removeItem(`checkout:${product}:${choice ?? ""}`); } catch { /* ignore */ }
}

export const checkout = (product: string, choice: string | undefined, consent: boolean) =>
  request<CheckoutResult>("/api/checkout", {
    method: "POST",
    body: JSON.stringify({ product, choice, consent, client_key: clientKey(product, choice) }),
  });

export const getOrder = (token: string) => request<OrderInfo>(`/api/orders/${encodeURIComponent(token)}`);

/* ---------- «Мои покупки»: токены заказов хранятся только в этом браузере ---------- */
const STORE = "aibezlesa:orders";
export interface SavedOrder { token: string; title: string; at: number }

export function savedOrders(): SavedOrder[] {
  try {
    const list = JSON.parse(localStorage.getItem(STORE) ?? "[]") as SavedOrder[];
    return Array.isArray(list) ? list.filter(o => typeof o?.token === "string") : [];
  } catch { return []; }
}

export function saveOrder(o: SavedOrder) {
  try {
    const list = savedOrders().filter(x => x.token !== o.token);
    localStorage.setItem(STORE, JSON.stringify([o, ...list].slice(0, 20)));
  } catch { /* хранилище недоступно — покупка всё равно на странице заказа и в боте */ }
}
