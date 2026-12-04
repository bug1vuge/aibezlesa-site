import { useLayoutEffect, useRef, useState } from "react";
import { BUNDLES, FILTERS, GUIDES, bundleWorth, freeOf, guideById, pagesLabel, rub, type Bundle, type Product } from "../data/catalog";
import { Flip, gsap, prefersReduced } from "../lib/motion";
import { Book } from "./Book";
import { useShop } from "./Shop";
import "./catalog.css";

type FilterId = (typeof FILTERS)[number]["id"];

/** Каталог с фильтрами. При смене фильтра карточки перестраиваются плавно (GSAP Flip). */
export function Catalog({ initial = "all" }: { initial?: FilterId }) {
  const [filter, setFilter] = useState<FilterId>(initial);
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  const change = (f: FilterId) => {
    if (f === filter) return;
    if (grid.current && !prefersReduced()) flipState.current = Flip.getState(grid.current.querySelectorAll("[data-flip]"));
    setFilter(f);
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state || !grid.current) return;
    flipState.current = null;
    Flip.from(state, {
      targets: grid.current.querySelectorAll("[data-flip]"),
      duration: 0.7,
      ease: "expo.out",
      absolute: true,
      stagger: 0.025,
      onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.92, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "expo.out", stagger: 0.03 }),
      onLeave: els => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3, ease: "power2.in" }),
    });
  }, [filter]);

  const guides = filter === "bundles" ? [] : GUIDES.filter(g => filter === "all" || g.group === filter);
  const bundles = filter === "bundles" ? BUNDLES : [];

  return (
    <div className="cat">
      <div className="cat__filters" role="toolbar" aria-label="Фильтр каталога">
        {FILTERS.map(f => (
          <button key={f.id} type="button" className="cat__filter" aria-pressed={filter === f.id} onClick={() => change(f.id)}>
            {f.label}
            <span className="cat__count">{f.id === "bundles" ? BUNDLES.length : GUIDES.filter(g => f.id === "all" || g.group === f.id).length}</span>
          </button>
        ))}
      </div>
      <div className="cat__grid" ref={grid} aria-live="polite">
        {guides.map(g => <GuideCard key={g.id} g={g} />)}
        {bundles.map(b => <BundleCard key={b.id} b={b} />)}
      </div>
    </div>
  );
}

export function GuideCard({ g }: { g: Product }) {
  const { openProduct, openCheckout } = useShop();
  return (
    <article className={`gcard gcard--${g.group}`} data-flip data-flip-id={g.id}>
      <button type="button" className="gcard__cover" onClick={() => openProduct(g.id)} aria-label={`Подробнее: ${g.title}`}>
        <Book id={g.id} title={g.title} size="sm" />
      </button>
      <div className="gcard__body">
        <p className="gcard__aud">{g.audience ?? (g.group === "build" ? "Создателям" : "")}</p>
        <h3 className="gcard__title">
          <button type="button" onClick={() => openProduct(g.id)}>{g.title}</button>
        </h3>
        <p className="gcard__short">{g.short}</p>
        <p className="gcard__meta">{pagesLabel(g.pages)}, первая глава бесплатно</p>
        <div className="gcard__actions">
          <button type="button" className="btn btn--sm" onClick={() => openCheckout(g.id)}>
            Купить <span className="price">{rub(g.price)}</span>
          </button>
          <a className="btn btn--sm btn--ghost" href={freeOf(g.id)} download={`${g.title} — бесплатная глава.pdf`}>Глава бесплатно</a>
        </div>
      </div>
    </article>
  );
}

export function BundleCard({ b, featured = false }: { b: Bundle; featured?: boolean }) {
  const { openCheckout } = useShop();
  const shown = b.items.slice(0, b.id === "all" ? 4 : 3);
  return (
    <article className={`bcard${featured || b.id === "all" ? " bcard--hot" : ""}`} data-flip data-flip-id={`b-${b.id}`}>
      <div className="bcard__books" aria-hidden>
        {shown.map((id, i) => (
          <Book key={id} id={id} title={guideById(id)?.title ?? ""} size="sm" tilt={false}
                style={{ zIndex: 10 - i, marginLeft: i ? -40 : 0, transform: `translateY(${(i % 2) * 10}px)` }} />
        ))}
      </div>
      <h3 className="bcard__title">{b.title}</h3>
      <p className="bcard__text">{b.text}</p>
      <p className="bcard__price">
        <b>{rub(b.price)}</b>
        <s>{rub(bundleWorth(b))}</s>
      </p>
      <button type="button" className={`btn btn--block${b.id === "all" ? "" : " btn--ink"}`} onClick={() => openCheckout(b.id)}>
        {b.choose ? "Выбрать методичку и оплатить" : "Оформить набор"}
      </button>
    </article>
  );
}
