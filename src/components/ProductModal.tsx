import { Link } from "react-router";
import { freeInBot } from "../lib/api";
import { freeOf, guideById, pageOf, pageSet, pagesLabel, rub } from "../data/catalog";
import { Book } from "./Book";
import { Modal } from "./Modal";
import "./product.css";

/** Подробности гайда: что внутри, страницы из бесплатной главы, цена и покупка */
export function ProductModal({ id, onClose, onBuy }: { id: string | null; onClose: () => void; onBuy: (id: string) => void }) {
  const g = id ? guideById(id) : undefined;
  return (
    <Modal open={!!g} onClose={onClose} wide label={g?.title}>
      {g && <ProductBody id={g.id} onBuy={() => onBuy(g.id)} onClose={onClose} />}
    </Modal>
  );
}

export function ProductBody({ id, onBuy, onClose }: { id: string; onBuy: () => void; onClose?: () => void }) {
  const g = guideById(id)!;
  return (
    <div className="pd">
      <div className="pd__head">
        <Book id={g.id} title={g.title} size="md" flat eager />
        <div className="pd__intro">
          {g.audience && <p className="pd__aud">{g.audience}</p>}
          <h2 className="pd__title">{g.title}</h2>
          <p className="pd__sub">{g.subtitle}</p>
          <ul className="pd__promise">
            {g.promise.map(p => <li key={p.label}><b>{p.value}</b><span>{p.label}</span></li>)}
          </ul>
          <div className="pd__buy">
            <button className="btn" type="button" onClick={onBuy} data-autofocus>
              Купить за <span className="price">{rub(g.price)}</span>
            </button>
            <a className="btn btn--ghost" href={freeOf(g.id)} download={`${g.title} — бесплатная глава.pdf`}>
              Бесплатная глава
            </a>
          </div>
          <p className="pd__meta">Удобнее в Telegram? <a className="link" href={freeInBot(g.id)} target="_blank" rel="noopener noreferrer">Получите главу в боте</a>, там же будут храниться ваши покупки.</p>
          <p className="pd__meta">PDF, {pagesLabel(g.pages)}. {g.version}. Обновления бесплатно навсегда.</p>
        </div>
      </div>

      <section className="pd__section" aria-labelledby={`toc-${g.id}`}>
        <h3 id={`toc-${g.id}`}>Что внутри</h3>
        <ol className="pd__parts">
          {g.parts.map((p, i) => (
            <li key={p.num} className="pd__part">
              <span className="pd__num">{p.num}</span>
              <div>
                <h4>{p.title}{i === 0 && <span className="pd__free">Бесплатно</span>}</h4>
                <p>{p.sections.join(", ")}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {g.previews.length > 0 && (
        <section className="pd__section" aria-labelledby={`pv-${g.id}`}>
          <h3 id={`pv-${g.id}`}>Страницы из первой главы</h3>
          <div className="pd__pages" data-scroll-allow>
            {g.previews.map(p => (
              <img key={p} src={pageOf(p)} srcSet={pageSet(p)} sizes="(max-width: 720px) 70vw, 300px" alt={`Страница гайда «${g.title}»`} loading="lazy" width={1200} height={1697} />
            ))}
          </div>
        </section>
      )}

      {onClose && (
        <p className="pd__more">
          <Link className="link" to={`/guides/${g.id}/`} onClick={onClose}>Открыть страницу гайда</Link>
        </p>
      )}
    </div>
  );
}
