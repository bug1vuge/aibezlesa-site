import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FILTERS, GUIDES, bundleWorth, freeOf, guideById, pagesLabel, rub, type Bundle, type Product } from "../data/catalog";
import { gsap, prefersReduced, ScrollTrigger } from "../lib/motion";
import { Book } from "./Book";
import { useShop } from "./Shop";
import "./catalog.css";

type FilterId = (typeof FILTERS)[number]["id"];

const guidesFor = (f: FilterId) => GUIDES.filter(g => f === "all" || g.group === f);
const idsFor = (f: FilterId) => guidesFor(f).map(g => g.id);

type Snapshot = { rects: Map<string, DOMRect>; height: number };

function snapshot(el: HTMLElement): Snapshot {
  const rects = new Map<string, DOMRect>();
  el.querySelectorAll<HTMLElement>("[data-flip]").forEach(c => rects.set(c.dataset.flipId!, c.getBoundingClientRect()));
  return { rects, height: el.offsetHeight };
}

/**
 * Каталог с фильтрами. Смена фильтра в два шага, чтобы карточки не налезали друг на друга,
 * не растягивались и блок не прыгал:
 * 1) уходящие карточки плавно гаснут на своих местах;
 * 2) оставшиеся переезжают на новые места (двигаем только положение, без масштаба),
 *    новые проявляются, высота сетки плавно меняется. В конце сцены ниже пересчитываются.
 */
export function Catalog({ initial = "all" }: { initial?: FilterId }) {
  const [filter, setFilter] = useState<FilterId>(initial);
  const grid = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // на узком экране выбранный фильтр докручивается в центр строки
  const reveal = (btn: HTMLElement) => {
    const b = bar.current;
    if (!b || b.scrollWidth <= b.clientWidth) return;
    b.scrollTo({ left: btn.offsetLeft - (b.clientWidth - btn.offsetWidth) / 2, behavior: prefersReduced() ? "auto" : "smooth" });
  };
  // Колесо над строкой фильтров. Раньше строка целиком была исключена из плавной прокрутки, и когда она
  // проезжала под курсором, страница на кадр прыгала нативно, а потом плавная прокрутка возвращала её назад —
  // отсюда рывок на стыке с каталогом. Теперь исключение включается только для горизонтального жеста
  // (тачпад вбок), вертикальная прокрутка всегда идёт через плавный скролл.
  useEffect(() => {
    const b = bar.current;
    if (!b) return;
    const pick = (e: WheelEvent) => {
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY) && b.scrollWidth > b.clientWidth;
      b.toggleAttribute("data-lenis-prevent-wheel", sideways);
    };
    b.addEventListener("wheel", pick, { passive: true, capture: true });
    return () => b.removeEventListener("wheel", pick, { capture: true });
  }, []);
  const before = useRef<Snapshot | null>(null);
  const busy = useRef(false);

  const change = (f: FilterId) => {
    if (f === filter || busy.current) return;
    const el = grid.current;
    if (!el || prefersReduced()) { setFilter(f); ScrollTrigger.refresh(); return; }
    busy.current = true;
    const keep = new Set(idsFor(f));
    const leaving = [...el.querySelectorAll<HTMLElement>("[data-flip]")].filter(c => !keep.has(c.dataset.flipId!));
    const swap = () => { before.current = snapshot(el); setFilter(f); };
    if (!leaving.length) { swap(); return; }
    gsap.to(leaving, { opacity: 0, y: 12, duration: 0.2, ease: "power2.in", stagger: 0.01, onComplete: swap });
  };

  useLayoutEffect(() => {
    const el = grid.current, prev = before.current;
    if (!el || !prev) return;
    before.current = null;
    const done = () => { busy.current = false; el.style.height = ""; ScrollTrigger.refresh(); };
    const next = el.offsetHeight;
    const tl = gsap.timeline({ onComplete: done });
    if (next !== prev.height) {
      tl.fromTo(el, { height: prev.height }, { height: next, duration: 0.6, ease: "expo.inOut" }, 0);
    }
    let fresh = 0;
    el.querySelectorAll<HTMLElement>("[data-flip]").forEach(card => {
      const old = prev.rects.get(card.dataset.flipId!);
      const now = card.getBoundingClientRect();
      if (old) {
        const dx = old.left - now.left, dy = old.top - now.top;
        if (dx || dy) tl.fromTo(card, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.65, ease: "expo.inOut", clearProps: "transform" }, 0);
      } else {
        tl.fromTo(card, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.55, ease: "expo.out", clearProps: "transform,opacity" }, 0.15 + fresh++ * 0.04);
      }
    });
    if (!tl.getChildren().length) done();
  }, [filter]);

  const guides = guidesFor(filter);

  return (
    <div className="cat">
      <div className="cat__filters" role="toolbar" aria-label="Фильтр каталога" ref={bar}>
        {FILTERS.map(f => (
          <button key={f.id} type="button" className="cat__filter" aria-pressed={filter === f.id}
                  onClick={e => { change(f.id); reveal(e.currentTarget); }}>
            {f.label}
            <span className="cat__count">{guidesFor(f.id).length}</span>
          </button>
        ))}
      </div>
      <div className="cat__grid" ref={grid}>
        {guides.map(g => <GuideCard key={g.id} g={g} />)}
      </div>
    </div>
  );
}

export function GuideCard({ g }: { g: Product }) {
  const { openProduct, openCheckout } = useShop();
  return (
    <article className={`gcard gcard--${g.group}`} data-flip data-flip-id={g.id}>
      <a className="gcard__free" href={freeOf(g.id)} download={`${g.title} — бесплатная глава.pdf`}
         aria-label={`Скачать бесплатную главу: ${g.title}`}>Глава бесплатно</a>
      <button type="button" className="gcard__cover" onClick={() => openProduct(g.id)} aria-label={`Подробнее: ${g.title}`}>
        <Book id={g.id} title={g.title} size="sm" flat tiltArea="parent" />
      </button>
      <div className="gcard__body">
        <p className="gcard__aud">{g.audience ?? (g.group === "build" ? "Создателям" : "")}</p>
        <h3 className="gcard__title">
          <button type="button" onClick={() => openProduct(g.id)}>{g.title}</button>
        </h3>
        <p className="gcard__short">{g.short}</p>
        <p className="gcard__meta">{pagesLabel(g.pages)}</p>
        <div className="gcard__actions">
          <button type="button" className="btn btn--sm gcard__buy" onClick={() => openCheckout(g.id)}
                  aria-label={`Купить «${g.title}» за ${rub(g.price)}`}>
            <span className="price">{rub(g.price)}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function BundleCard({ b, featured = false }: { b: Bundle; featured?: boolean }) {
  const { openCheckout } = useShop();
  // без наложения: каждая обложка видна целиком, остальное — плитка «+N» или «на выбор»
  const shown = b.items.slice(0, 2);
  const rest = b.items.length - shown.length;
  return (
    <article className={`bcard${featured || b.id === "all" ? " bcard--hot" : ""}`} data-flip data-flip-id={`b-${b.id}`}>
      <div className="bcard__books">
        {shown.map(id => <Book key={id} id={id} title={guideById(id)?.title ?? ""} size="sm" flat />)}
        {b.choose && <span className="bcard__more"><b>+1</b>методичка на выбор</span>}
        {rest > 0 && <span className="bcard__badge"><b>+{rest}</b>{rest === 1 ? "гайд" : rest < 5 ? "гайда" : "гайдов"}</span>}
      </div>
      <h3 className="bcard__title">{b.title}</h3>
      <p className="bcard__text">{b.text}</p>
      <p className="bcard__price">
        <b>{rub(b.price)}</b>
        <s>{rub(bundleWorth(b))}</s>
      </p>
      <button type="button" className={`btn btn--sm btn--block${b.id === "all" ? "" : " btn--ink"}`} onClick={() => openCheckout(b.id)}>
        Оформить набор
      </button>
    </article>
  );
}
