import { SmoothLink as Link } from "../lib/navigation";
import { BOT_URL } from "../lib/api";
import { SELLER } from "../data/seller";
import { Logo } from "./Header";
import "./footer.css";

export function Footer() {
  return (
    <footer className="ftr" data-theme="dark">
      <div className="wrap ftr__in">
        <div className="ftr__brand">
          <Logo />
          <p>Гайды о нейросетях, которые экономят часы, а не добавляют вкладок в браузере.</p>
        </div>
        <nav className="ftr__nav" aria-label="Разделы">
          <Link to="/#catalog">Каталог</Link>
          <Link to="/#bundles">Наборы</Link>
          <Link to="/order/">Мои покупки</Link>
          <a href={BOT_URL} target="_blank" rel="noopener noreferrer">Telegram-бот</a>
        </nav>
        <nav className="ftr__nav" aria-label="Документы">
          <Link to="/offer/">Публичная оферта</Link>
          <Link to="/privacy/">Политика конфиденциальности</Link>
          <a href={BOT_URL} target="_blank" rel="noopener noreferrer">Поддержка</a>
          {SELLER.email && <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>}
        </nav>
        <div className="ftr__legal">
          <p>{SELLER.name}, {SELLER.status}. ИНН {SELLER.inn}.</p>
          <p>Оплата принимается через ЮKassa (НКО «ЮМани»). Цены в рублях. Товар — электронные руководства в формате PDF, доставка не требуется.</p>
          <p>© 2026 ИИ без тёмного леса</p>
        </div>
      </div>
    </footer>
  );
}
