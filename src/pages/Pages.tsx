import { useEffect, useState, type ReactNode } from "react";
import { useParams, useSearchParams } from "react-router";
import { SmoothLink as Link, useGo } from "../lib/navigation";
import { ProductBody } from "../components/ProductModal";
import { useShop } from "../components/Shop";
import { guideById } from "../data/catalog";
import { ApiError, BOT_URL, getOrder, savedOrders, saveOrder, type OrderInfo } from "../lib/api";
import { Split } from "../lib/motion";
import "./pages.css";

function useTitle(title: string) {
  useEffect(() => { document.title = title; }, [title]);
}

export function PageShell({ title, lead, children, narrow = false }: { title: string; lead?: ReactNode; children: ReactNode; narrow?: boolean }) {
  return (
    <main id="main" className="page" data-theme="light">
      <div className={`wrap${narrow ? " page--narrow" : ""}`}>
        <header className="page__head">
          <Split as="h1" text={title} immediate className="page__title" />
          {lead && <div className="page__lead">{lead}</div>}
        </header>
        {children}
      </div>
    </main>
  );
}

/* ---------- старый адрес каталога: каталог теперь на главной ---------- */
export function CatalogRedirect() {
  const go = useGo();
  useEffect(() => { go("/#catalog"); }, [go]);
  return <main id="main" className="page-loading" data-theme="light" />;
}

/* ---------- страница гайда ---------- */
export function GuidePage() {
  const { id = "" } = useParams();
  const g = guideById(id);
  const { openCheckout } = useShop();
  useTitle(g ? `${g.title} — ИИ без тёмного леса` : "Гайд не найден");
  if (!g) return <NotFound />;
  return (
    <main id="main" className="page" data-theme="light">
      <div className="wrap">
        <p className="page__crumbs"><Link to="/#catalog">Каталог</Link></p>
        <ProductBody id={g.id} onBuy={() => openCheckout(g.id)} />
      </div>
    </main>
  );
}

/* ---------- заказ: сюда ЮKassa возвращает покупателя ---------- */
export function OrderPage() {
  const [params] = useSearchParams();
  const token = params.get("t") ?? "";
  useTitle(token ? "Ваш заказ — ИИ без тёмного леса" : "Мои покупки — ИИ без тёмного леса");
  return token ? <Order token={token} /> : <MyOrders />;
}

function Order({ token }: { token: string }) {
  const [info, setInfo] = useState<OrderInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [waited, setWaited] = useState(0);

  useEffect(() => {
    let alive = true, timer = 0, tries = 0;
    const load = async () => {
      try {
        const data = await getOrder(token);
        if (!alive) return;
        setInfo(data);
        setError(null);
        if (data.status === "succeeded") saveOrder({ token, title: data.title, at: Date.now() });
        // ждём подтверждения оплаты: первые 2 минуты — часто, потом реже
        if (data.status === "pending" || data.status === "canceled") {
          tries += 1;
          setWaited(tries);
          if (tries < 120) timer = window.setTimeout(load, tries < 40 ? 3000 : 10000);
        }
      } catch (e) {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 404) { setError("Заказ не найден. Проверьте ссылку или откройте заказ в разделе «Мои покупки»."); return; }
        setError(e instanceof ApiError ? e.message : "Не удалось загрузить заказ.");
        timer = window.setTimeout(load, 6000);
      }
    };
    load();
    return () => { alive = false; clearTimeout(timer); };
  }, [token]);

  const paid = info?.status === "succeeded";
  const title = paid ? "Спасибо за покупку" : info?.status === "refunded" ? "Деньги возвращены" : "Проверяем оплату";
  return (
    <PageShell narrow title={title} lead={info && <p>Заказ {info.order}: {info.title}</p>}>
      {error && <p className="notice" role="alert">{error}</p>}
      {!error && !info && <Waiting text="Загружаем заказ…" />}
      {info && !paid && <OrderStatus info={info} waited={waited} />}
      {info && paid && (
        <div className="order">
          <section className="order__card" aria-labelledby="files-title">
            <h2 id="files-title">Ваши файлы</h2>
            <ul className="order__files">
              {info.files?.map(f => (
                <li key={f.id}>
                  <span className="order__pdf" aria-hidden>PDF</span>
                  <span className="order__fname">{f.title}</span>
                  <a className="btn btn--sm" href={f.url} download={f.filename}>Скачать</a>
                </li>
              ))}
            </ul>
            <p className="order__note">В каждом файле указан номер заказа. Ссылка на эту страницу сохранена в этом браузере, в разделе «Мои покупки».</p>
          </section>
          <section className="order__card order__card--bot" aria-labelledby="bot-title">
            <h2 id="bot-title">{info.linked ? "Гайды сохранены в Telegram" : "Сохраните гайды в Telegram"}</h2>
            <p>
              {info.linked
                ? "Все покупки лежат в боте в разделе «Мои гайды», новые версии придут туда же автоматически."
                : "В боте покупки хранятся навсегда: файлы можно получить с любого устройства, новые версии приходят бесплатно, там же отвечает поддержка. Ссылка на эту страницу со временем перестанет работать, а бот останется."}
            </p>
            {info.bot_link && <a className="btn btn--light" href={info.bot_link} target="_blank" rel="noopener noreferrer">{info.linked ? "Открыть бота" : "Сохранить в Telegram"}</a>}
          </section>
          <p className="order__help">Что-то не так с файлом? Напишите в <a className="link" href={BOT_URL} target="_blank" rel="noopener noreferrer">поддержку</a> и укажите номер заказа {info.order}.</p>
        </div>
      )}
    </PageShell>
  );
}

function OrderStatus({ info, waited }: { info: OrderInfo; waited: number }) {
  if (info.status === "refunded") return <p className="notice notice--calm">По этому заказу деньги возвращены, скачивание закрыто. Вопросы — в <a className="link" href={BOT_URL}>поддержку</a>.</p>;
  if (info.status === "review") return <p className="notice">Оплата получена, но платёжная система попросила дополнительную проверку. Мы уже получили уведомление и напишем вам. Номер заказа: {info.order}.</p>;
  if (info.status === "canceled" && waited > 3) return (
    <div className="order__fail">
      <p className="notice notice--calm">Оплата не прошла или была отменена. Деньги не списаны. Можно попробовать ещё раз.</p>
      <Link to="/#catalog" className="btn">Вернуться в каталог</Link>
    </div>
  );
  // покупатель вернулся, не закончив оплату: даём продолжить с того же места
  const payUrl = info.status === "pending" && info.pay_url?.startsWith("https://") ? info.pay_url : null;
  if (payUrl && waited > 5) return (
    <div className="order__fail">
      <Waiting text="Оплата пока не завершена. Если вы закрыли страницу оплаты, вернитесь к ней: заказ сохранён, цена та же. Если уже оплатили, страница обновится сама." />
      <a className="btn" href={payUrl}>Вернуться к оплате</a>
    </div>
  );
  return <Waiting text={waited > 40
    ? "Платёжная система ещё не подтвердила оплату. Если вы оплатили, страница обновится сама, а файлы появятся здесь. Можно закрыть её и вернуться позже через «Мои покупки»."
    : "Обычно это несколько секунд. Страница обновится сама."} />;
}

function Waiting({ text }: { text: string }) {
  return (
    <div className="waiting" role="status">
      <span className="waiting__dot" aria-hidden /><span className="waiting__dot" aria-hidden /><span className="waiting__dot" aria-hidden />
      <p>{text}</p>
    </div>
  );
}

function MyOrders() {
  const [list] = useState(savedOrders);
  return (
    <PageShell narrow title="Мои покупки" lead={<p>Заказы, оплаченные в этом браузере. С другого устройства покупки доступны в <a className="link" href={BOT_URL} target="_blank" rel="noopener noreferrer">Telegram-боте</a>, если вы его подключили.</p>}>
      {list.length === 0 ? (
        <div className="order__empty">
          <p>Здесь пока пусто. Выберите гайд и начните с бесплатной главы.</p>
          <Link to="/#catalog" className="btn">Открыть каталог</Link>
        </div>
      ) : (
        <ul className="orders">
          {list.map(o => (
            <li key={o.token}>
              <span>{o.title}<small>{new Date(o.at).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}</small></span>
              <Link className="btn btn--sm btn--ink" to={`/order/?t=${encodeURIComponent(o.token)}`}>Открыть</Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}

export function NotFound() {
  useTitle("Страница не найдена — ИИ без тёмного леса");
  return (
    <PageShell narrow title="Тропинка оборвалась" lead={<p>Такой страницы нет. Возможно, ссылка устарела.</p>}>
      <div className="order__empty">
        <Link to="/" className="btn">На главную</Link>
        <Link to="/#catalog" className="btn btn--ghost">Каталог гайдов</Link>
      </div>
    </PageShell>
  );
}
