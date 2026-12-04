import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, checkout, saveOrder } from "../lib/api";
import { bundleById, bundleWorth, guideById, NICHES, pagesLabel, rub } from "../data/catalog";
import { Book } from "./Book";
import { Modal } from "./Modal";
import "./checkout.css";

/** Оформление: что покупается, выбор методички для набора «Старт», согласие с офертой и переход к оплате */
export function CheckoutModal({ id, initialChoice, onClose }: { id: string | null; initialChoice?: string; onClose: () => void }) {
  const guide = id ? guideById(id) : undefined;
  const bundle = id ? bundleById(id) : undefined;
  const open = !!(guide || bundle);
  return (
    <Modal open={open} onClose={onClose} title={open ? "Оформление" : undefined}>
      {open && <CheckoutBody key={id} id={id!} initialChoice={initialChoice} onClose={onClose} />}
    </Modal>
  );
}

function CheckoutBody({ id, initialChoice, onClose }: { id: string; initialChoice?: string; onClose: () => void }) {
  const navigate = useNavigate();
  const guide = guideById(id);
  const bundle = bundleById(id);
  const [choice, setChoice] = useState<string | undefined>(initialChoice);
  const [consent, setConsent] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setError(null), [choice, consent]);

  const title = guide ? guide.title : `Набор «${bundle!.title}»`;
  const price = guide ? guide.price : bundle!.price;
  const items = guide ? [guide.id] : [...bundle!.items, ...(bundle!.choose && choice ? [choice] : [])];
  const needChoice = !!bundle?.choose;
  const ready = consent && (!needChoice || !!choice);

  async function pay() {
    setTouched(true);
    if (!ready || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await checkout(id, needChoice ? choice : undefined, consent);
      saveOrder({ token: res.token, title, at: Date.now() });
      if (res.status === "succeeded" || !res.confirmation_url) {
        onClose();
        navigate(`/order/?t=${encodeURIComponent(res.token)}`);
        return;
      }
      window.location.assign(res.confirmation_url);   // страница оплаты ЮKassa
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Не получилось перейти к оплате. Попробуйте ещё раз.");
      setBusy(false);
    }
  }

  return (
    <div className="co">
      <div className="co__summary">
        <div className="co__books" aria-hidden>
          {items.slice(0, 3).map((g, i) => (
            <Book key={g} id={g} title={guideById(g)?.title ?? ""} size="sm" flat tilt={false}
                  style={{ zIndex: 3 - i, marginLeft: i ? -70 : 0, transform: `translateY(${i * 6}px)` }} />
          ))}
        </div>
        <div>
          <p className="co__name">{title}</p>
          {guide && <p className="co__desc">{guide.short}. PDF, {pagesLabel(guide.pages)}.</p>}
          {bundle && <p className="co__desc">{bundle.text}.</p>}
          {bundle && <p className="co__save">По отдельности {rub(bundleWorth(bundle))}</p>}
        </div>
      </div>

      {needChoice && (
        <fieldset className="co__field">
          <legend>Какую методичку добавить к основному гайду?</legend>
          <div className="choice-grid" role="radiogroup">
            {NICHES.map(n => (
              <label className="choice" key={n.id}>
                <input type="radio" name="niche" value={n.id} checked={choice === n.id} onChange={() => setChoice(n.id)} />
                <span className="dot" aria-hidden />
                <span>{n.audience}</span>
              </label>
            ))}
          </div>
          {touched && !choice && <p className="co__hint" role="alert">Выберите методичку для набора</p>}
        </fieldset>
      )}

      <ul className="co__perks">
        <li>Скачивание сразу после оплаты, без регистрации</li>
        <li>Все будущие обновления бесплатно: новые версии придут в Telegram-бот</li>
        <li>Первую главу можно прочитать бесплатно, прежде чем платить</li>
      </ul>

      <label className={`check${touched && !consent ? " is-error" : ""}`}>
        <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} data-autofocus={!needChoice || undefined} />
        <span className="box" aria-hidden>
          <svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span>
          Принимаю условия <Link to="/offer/" target="_blank">оферты</Link> и{" "}
          <Link to="/privacy/" target="_blank">политики конфиденциальности</Link>
        </span>
      </label>

      {error && <p className="notice co__error" role="alert">{error}</p>}

      <button className="btn btn--block co__pay" type="button" onClick={pay} disabled={busy} aria-busy={busy}>
        {busy ? "Открываю оплату…" : <>Оплатить <span className="price">{rub(price)}</span></>}
      </button>
      <p className="co__secure">
        Оплата на защищённой странице ЮKassa: банковская карта, СБП, SberPay и T-Pay. Данные карты мы не видим и не храним.
      </p>
    </div>
  );
}
