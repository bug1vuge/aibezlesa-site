import { useRef, useState } from "react";
import { SmoothLink as Link } from "../lib/navigation";
import { BundleCard, Catalog } from "../components/Catalog";
import { TreeLine } from "../components/Forest";
import { BUNDLES, freeOf, GUIDES, pageOf, pageSet } from "../data/catalog";
import { BOT_URL } from "../lib/api";
import { gsap, prefersReduced, Split, useGSAP, useReveal } from "../lib/motion";

/* ---------- «Что внутри»: настоящие страницы гайдов едут горизонтально ---------- */
const SHOWCASE: { img: string; note?: string }[] = [
  { img: "main-2", note: "Карта выбора: задача, лучший сервис в России, мировая альтернатива, экономия" },
  { img: "sellers-2" },
  { img: "sites-1", note: "Схемы вместо скриншотов: не устаревают со сменой интерфейса" },
  { img: "smm-1" },
  { img: "bots-2", note: "Архитектура и промпты для агента: проекты, которые не ломаются после запуска" },
  { img: "bots-3" },
  { img: "realty-3", note: "Сценарии «было → стало» с минутами и рублями, а не обещаниями" },
  { img: "teachers-3" },
];

export function Inside() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReduced()) { el.classList.add("is-static"); return; }
    const track = el.querySelector<HTMLElement>(".inside__track")!;
    const mm = gsap.matchMedia();
    mm.add({ wide: "(min-width: 721px)", narrow: "(max-width: 720px)" }, ctx => {
      const pad = ctx.conditions?.narrow ? 24 : 80;
      const dist = () => track.scrollWidth - window.innerWidth + pad;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 1 },
      });
      // фон под закреплённой сценой — её же цвета (global.css): если сцена запоздает на кадр, белого не видно
      if (el.parentElement?.classList.contains("pin-spacer")) el.parentElement.classList.add("pin-spacer--inside");
      tl.to(track, { x: () => -dist(), ease: "none" });
      // страницы слегка «дышат» при движении ленты
      gsap.utils.toArray<HTMLElement>(track.querySelectorAll(".inside__page")).forEach(p => {
        // только сдвиг: поворот пересэмплирует картинку и делает мелкий текст страниц мыльным
        gsap.fromTo(p, { y: 40 }, {
          y: 0, ease: "none",
          scrollTrigger: { trigger: p, containerAnimation: tl, start: "left right", end: "center center", scrub: true },
        });
      });
    });
  }, { scope: root });

  return (
    <section className="inside" id="inside" ref={root} data-theme="dark" aria-label="Что внутри гайдов">
      <div className="inside__track">
        <div className="inside__intro">
          <Split as="h2" text={"Откройте\nлюбую страницу"} className="inside__title" />
          <p>Каждый гайд — это сначала схема, потом готовый промпт, потом проверка результата. Эти страницы из бесплатных первых глав.</p>
          <Link to="/#catalog" className="btn btn--light">Смотреть каталог</Link>
        </div>
        {SHOWCASE.map((s, i) => (
          <figure className={`inside__page${s.note ? " has-note" : ""}`} key={s.img} data-r={((i % 2 ? 1 : -1) * (2 + (i % 3))).toString()}>
            <img src={pageOf(s.img)} srcSet={pageSet(s.img)} sizes="(max-width: 720px) min(72vw, 320px), clamp(250px, 26vw, 360px)" alt="Страница из гайда" loading="lazy" width={1200} height={1697} />
            {s.note && <figcaption>{s.note}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}

/* ---------- каталог на главной ---------- */
export function CatalogSection() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="block block--paper" id="catalog" ref={ref} data-theme="light" aria-label="Каталог гайдов">
      <div className="wrap">
        <div className="block__head">
          <Split as="h2" text={"Выберите свой\nвыход из леса"} />
          <p data-reveal>Общий гайд для старта, методички для одиннадцати профессий и два гайда для тех, кто строит сайты и ботов. Первая глава любого гайда бесплатна.</p>
        </div>
        <Catalog />
      </div>
    </section>
  );
}

export function Bundles() {
  const ref = useReveal<HTMLElement>();
  return (
    <section className="block block--paper block--tight" id="bundles" ref={ref} data-theme="light" aria-labelledby="bundles-title">
      <div className="wrap">
        <div className="block__head">
          <h2 id="bundles-title" data-reveal>Наборы</h2>
          <p data-reveal>Когда нужен не один гайд. Обновления каждого гайда в наборе тоже бесплатные.</p>
        </div>
        <div className="bundles">
          {BUNDLES.map((b, i) => <div key={b.id} data-reveal data-delay={i * 0.1}><BundleCard b={b} /></div>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- обновления навсегда ---------- */
const VERSIONS = [
  { v: "1.0", when: "Ноябрь 2026", text: "Первый выпуск: российские и мировые нейросети, сценарии и промпты." },
  { v: "2.0", when: "Декабрь 2026", text: "Агент «Действуй!» в Алисе AI, DeepSeek V4.1, ГигаАгент, новые сценарии и промпты." },
  { v: "2.1", when: "Дальше", text: "Вышел новый сервис или изменились цены — обновляем гайд и присылаем новую версию." },
];

export function Updates() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    gsap.fromTo(el.querySelector(".upd__line-fill"), { scaleX: 0 }, {
      scaleX: 1, ease: "none", scrollTrigger: { trigger: el.querySelector(".upd__line"), start: "top 80%", end: "top 35%", scrub: true },
    });
    gsap.from(el.querySelectorAll(".upd__ver"), {
      y: 40, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.15,
      scrollTrigger: { trigger: el.querySelector(".upd__versions"), start: "top 80%" },
    });
    gsap.from(el.querySelectorAll(".phone__msg"), {
      y: 24, opacity: 0, scale: 0.96, duration: 0.7, ease: "back.out(1.6)", stagger: 0.35,
      scrollTrigger: { trigger: el.querySelector(".phone"), start: "top 70%" },
    });
  }, { scope: root });

  return (
    <section className="block block--mist upd" id="updates" ref={root} data-theme="light" aria-label="Обновления">
      <div className="wrap upd__in">
        <div className="upd__copy">
          <Split as="h2" text={"Купили один раз.\nОбновления навсегда"} />
          <p>Нейросети меняются каждый месяц. Поэтому гайд не замирает: когда выходит новая версия, она бесплатно приходит всем, кто его купил, в Telegram-бот.</p>
          <div className="upd__line" aria-hidden><span className="upd__line-fill" /></div>
          <ol className="upd__versions">
            {VERSIONS.map(x => (
              <li className="upd__ver" key={x.v}>
                <b>Версия {x.v}</b>
                <span className="upd__when">{x.when}</span>
                <p>{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="phone" aria-label="Пример сообщения бота об обновлении" role="img">
          <div className="phone__top"><span className="phone__avatar" />ИИ без тёмного леса</div>
          <div className="phone__chat">
            <p className="phone__msg">Вышла версия 2.0 гайда «ИИ без тёмного леса». Добавили агента «Действуй!» в Алисе AI и новые сценарии.</p>
            <p className="phone__msg phone__file"><span className="phone__pdf">PDF</span>ИИ без тёмного леса, версия 2.0</p>
            <p className="phone__msg">Обновление бесплатное. Старую версию можно удалить.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- как проходит покупка (это последовательность — поэтому шаги пронумерованы) ---------- */
export function Steps() {
  const ref = useReveal<HTMLElement>();
  const steps = [
    { t: "Прочитайте первую главу", d: "Бесплатно и без регистрации: скачайте PDF и решите, подходит ли гайд." },
    { t: "Оплатите на странице ЮKassa", d: "Картой, через СБП, SberPay или T-Pay. Данные карты видит только платёжный сервис." },
    { t: "Скачайте гайд сразу", d: "После оплаты откроется страница заказа со ссылками на PDF." },
    { t: "Подключите Telegram-бот", d: "Одна кнопка на странице заказа: туда придут файлы и все будущие версии." },
  ];
  return (
    <section className="block block--paper block--tight" ref={ref} data-theme="light" aria-labelledby="steps-title">
      <div className="wrap">
        <div className="block__head">
          <h2 id="steps-title" data-reveal>Как проходит покупка</h2>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.t} data-reveal data-delay={i * 0.08}>
              <span className="steps__n">{i + 1}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- вопросы ---------- */
const FAQ: { q: string; a: React.ReactNode }[] = [
  { q: "Чем гайд лучше бесплатных статей и видео?",
    a: "Статьи отвечают на вопрос «какие бывают нейросети». Гайд отвечает на вопрос «как сделать мою задачу быстрее»: готовый процесс, промпт, проверка результата и сколько это экономит. Всё собрано в одном месте и проверено на декабрь 2026." },
  { q: "Подойдёт, если я ни разу не пользовался нейросетями?",
    a: "Да. Первая глава каждого гайда — это старт с нуля: какой сервис открыть, как сформулировать задачу и как получить первый результат за 15 минут. Её можно прочитать бесплатно." },
  { q: "Какие нейросети работают в России?",
    a: "В основе гайдов — сервисы, которые работают без VPN и с российской картой: Алиса AI, GigaChat, DeepSeek, Шедеврум, Kandinsky. Мировые сервисы тоже разобраны, с пометкой, когда и зачем они нужны." },
  { q: "Как я получу гайд после оплаты?",
    a: <>После оплаты ЮKassa вернёт вас на страницу заказа, где можно сразу скачать PDF. Ссылка на заказ сохраняется в этом браузере в разделе «Мои покупки». Чтобы не потерять доступ и получать обновления, подключите <a className="link" href={BOT_URL} target="_blank" rel="noopener noreferrer">Telegram-бот</a> кнопкой на странице заказа.</> },
  { q: "Что значит «обновления навсегда»?",
    a: "Когда мы выпускаем новую версию гайда, она бесплатно приходит в Telegram-бот всем покупателям. Платить повторно не нужно — ни через месяц, ни через год." },
  { q: "Какие данные вы собираете?",
    a: <>На сайте — никаких: ни имени, ни телефона, ни почты. Заказ открывается по секретной ссылке. Данные карты обрабатывает ЮKassa. Если вы подключаете бот, мы храним ваш Telegram ID, чтобы присылать обновления. Подробнее — в <Link className="link" to="/privacy/">политике конфиденциальности</Link>.</> },
  { q: "Можно ли вернуть деньги?",
    a: <>Если гайд не открылся или файл не пришёл по технической причине и мы не исправили это за три рабочих дня, вернём деньги полностью. Остальные случаи — по обращению в поддержку, по <Link className="link" to="/offer/">условиям оферты</Link>.</> },
  { q: "Можно купить гайды для команды?",
    a: <>Да, напишите в <a className="link" href={BOT_URL} target="_blank" rel="noopener noreferrer">Telegram-бот</a>: подготовим экземпляры для сотрудников и счёт.</> },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const ref = useReveal<HTMLElement>();
  return (
    <section className="block block--paper" id="faq" ref={ref} data-theme="light" aria-labelledby="faq-title">
      <div className="wrap faq">
        <div className="block__head">
          <h2 id="faq-title" data-reveal>Вопросы</h2>
          <p data-reveal>Не нашли ответа — напишите в <a className="link" href={BOT_URL} target="_blank" rel="noopener noreferrer">Telegram-бот</a>, ответим там же.</p>
        </div>
        <div className="faq__list">
          {FAQ.map((f, i) => (
            <div className={`faq__item${open === i ? " is-open" : ""}`} key={f.q} data-reveal>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-q-${i}`}
                        onClick={() => setOpen(open === i ? null : i)}>
                  {f.q}
                  <span className="faq__icon" aria-hidden />
                </button>
              </h3>
              <div className="faq__a" id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`}>
                <div><p>{f.a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- финал: опушка на рассвете ---------- */
export function Finale() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    // опушка поднимается рядами прямо на глазах: сцена идёт, пока лес въезжает в экран, а не пока
    // въезжает весь блок, — иначе к моменту, когда деревья видны, они уже почти на месте.
    // Сдвиг — доля высоты леса на экране (в единицах рисунка узкий экран ужимал его вдвое):
    // дальний ряд стартует на треть ниже, ближний почти целиком спрятан за краем
    const trees = el.querySelector<HTMLElement>(".finale__trees");
    const svg = el.querySelector<SVGSVGElement>(".treeline");
    if (!trees || !svg) return;
    const box = svg.viewBox.baseVal;
    const shift = (depth: number) => () => {
      const r = svg.getBoundingClientRect();
      const scale = Math.max(r.width / box.width, r.height / box.height) || 1;
      return (r.height * (0.3 + depth * 0.22)) / scale;
    };
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: trees, start: "top bottom", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
    });
    el.querySelectorAll<SVGPathElement>(".treeline__row").forEach(row => {
      tl.fromTo(row, { y: shift(Number(row.dataset.depth)) }, { y: 0, duration: 1 }, 0);
    });
    // за лесом встаёт солнце: поднимается и разгорается вместе с опушкой
    tl.fromTo(el.querySelector(".finale__sun"), { yPercent: 55, scale: 0.6, opacity: 0.25 }, { yPercent: 0, scale: 1, opacity: 1, duration: 1 }, 0);
  }, { scope: root });
  return (
    <section className="finale" ref={root} data-theme="dark" aria-label="Начать">
      <div className="finale__trees" aria-hidden><div className="finale__sun" /><TreeLine /></div>
      <div className="wrap finale__in">
        <Split as="h2" text={"Выход из леса\nближе, чем кажется"} className="finale__title" />
        <p>Начните с бесплатной главы. Через 15 минут у вас будет первый результат, а не ещё одна вкладка «почитать потом».</p>
        <div className="finale__actions">
          <Link to="/#catalog" className="btn">Выбрать гайд</Link>
          <a className="btn btn--ghost" href={freeOf("main")} download="ИИ без тёмного леса — бесплатная глава.pdf">Скачать первую главу</a>
        </div>
        <p className="finale__count">{GUIDES.length} гайдов, {GUIDES.reduce((s, g) => s + g.pages, 0)} страниц, все обновления бесплатно</p>
      </div>
    </section>
  );
}
