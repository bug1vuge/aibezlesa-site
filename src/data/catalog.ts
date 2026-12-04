import generated from "./guides.generated.json";

/** Данные гайда: собираются из исходников гайдов (scripts в репозитории гайдов) */
export interface GuidePart { num: string; title: string; text: string; sections: string[] }
export interface Guide {
  id: string;
  title: string;
  subtitle: string;
  chips: string[];
  promise: { value: string; label: string }[];
  version: string;
  pages: number;
  freePages: number;
  parts: GuidePart[];
  previews: string[];
}

export type Group = "start" | "niche" | "build";

/**
 * Цены и группы. Цена здесь — только для показа: сумму платежа всегда считает сервер
 * по data/products.json. Меняя цену, поменяйте её и там.
 */
const META: Record<string, { price: number; group: Group; short: string; audience?: string }> = {
  main: { price: 1490, group: "start", short: "Нейросети и ИИ-агенты для любой работы", audience: "Всем, кто начинает" },
  sites: { price: 2490, group: "build", short: "Лендинг, портфолио, магазин и сайты с анимацией" },
  bots: { price: 2490, group: "build", short: "От бота-визитки до оплаты, нейросети и Mini App" },
  sellers: { price: 990, group: "niche", short: "Карточки, фото и отзывы на маркетплейсах", audience: "Селлерам" },
  smm: { price: 990, group: "niche", short: "Контент-план, посты, визуал и аналитика", audience: "SMM-специалистам" },
  marketing: { price: 990, group: "niche", short: "Исследования, офферы, реклама и отчёты", audience: "Маркетологам" },
  experts: { price: 990, group: "niche", short: "Контент, продукты и запуски для экспертов", audience: "Экспертам и блогерам" },
  teachers: { price: 990, group: "niche", short: "Уроки, задания, проверка и родители", audience: "Педагогам и репетиторам" },
  smallbiz: { price: 990, group: "niche", short: "Клиенты, тексты, записи и учёт", audience: "Малому бизнесу" },
  sales: { price: 990, group: "niche", short: "Подготовка, письма, звонки и CRM", audience: "Продажникам" },
  hr: { price: 990, group: "niche", short: "Вакансии, скрининг, интервью и адаптация", audience: "HR и рекрутерам" },
  designers: { price: 990, group: "niche", short: "Мудборды, генерация, макеты и презентации", audience: "Дизайнерам" },
  video: { price: 990, group: "niche", short: "Сценарии, съёмка, монтаж и упаковка", audience: "Видеомейкерам" },
  realty: { price: 990, group: "niche", short: "Объявления, фото, клиенты и сделки", audience: "Риелторам" },
};

export interface Product extends Guide { price: number; group: Group; short: string; audience?: string }

export const GUIDES: Product[] = (generated as Guide[]).map(g => {
  const meta = META[g.id];
  if (!meta) throw new Error(`Нет цены для гайда ${g.id}`);
  return { ...g, ...meta };
});

export const guideById = (id: string) => GUIDES.find(g => g.id === id);
export const NICHES = GUIDES.filter(g => g.group === "niche");

export interface Bundle {
  id: string;
  title: string;
  price: number;
  items: string[];
  choose?: "niche";
  text: string;
}

export const BUNDLES: Bundle[] = [
  { id: "start", title: "Старт", price: 1990, items: ["main"], choose: "niche",
    text: "Основной гайд и методичка для вашей профессии" },
  { id: "builder", title: "Создатель", price: 3990, items: ["sites", "bots"],
    text: "Сайты и Telegram-боты: от первого проекта до оплаты" },
  { id: "all", title: "Всё включено", price: 6990, items: GUIDES.map(g => g.id),
    text: "Все 14 гайдов и каждый будущий выпуск серии" },
];

export const bundleById = (id: string) => BUNDLES.find(b => b.id === id);

/** Полная стоимость гайдов набора по отдельности (для «Старт» — с самой дешёвой методичкой) */
export function bundleWorth(b: Bundle): number {
  const sum = b.items.reduce((s, id) => s + (guideById(id)?.price ?? 0), 0);
  return b.choose ? sum + Math.min(...NICHES.map(n => n.price)) : sum;
}

export const rub = (n: number) => `${n.toLocaleString("ru-RU")} ₽`;

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
/* Картинки лежат в нескольких размерах (заранее уменьшены с резкостью): браузер сам выбирает
   подходящий по srcset и не размывает изображение собственным масштабированием. */
const COVER_W = [240, 480, 720, 1080];
const PAGE_W = [480, 800, 1200, 1800];
export const coverOf = (id: string, w = 720) => asset(`covers/${id}-${w}.webp`);
export const coverSet = (id: string) => COVER_W.map(w => `${asset(`covers/${id}-${w}.webp`)} ${w}w`).join(", ");
export const pageOf = (name: string, w = 800) => asset(`pages/${name}-${w}.webp`);
export const pageSet = (name: string) => PAGE_W.map(w => `${asset(`pages/${name}-${w}.webp`)} ${w}w`).join(", ");
export const freeOf = (id: string) => asset(`free/${id}.pdf`);

export const FILTERS: { id: "all" | Group; label: string }[] = [
  { id: "all", label: "Все гайды" },
  { id: "start", label: "С чего начать" },
  { id: "niche", label: "Для профессий" },
  { id: "build", label: "Сайты и боты" },
];

/** «Сколько страниц» по-русски */
export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
export const pagesLabel = (n: number) => `${n} ${plural(n, "страница", "страницы", "страниц")}`;
