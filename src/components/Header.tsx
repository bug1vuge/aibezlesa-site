import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { savedOrders } from "../lib/api";
import { useScroll } from "../lib/motion";
import "./header.css";

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden>
        <path d="M11 4l6 9h-3l5 7h-3l5 7H3l5-7H5l5-7H7z" fill="currentColor" opacity=".9" />
        <circle cx="25" cy="8" r="4.2" fill="var(--dawn)" />
      </svg>
      <span>ИИ без тёмного леса</span>
    </span>
  );
}

const NAV = [
  { to: "/catalog/", label: "Каталог" },
  { to: "/#inside", label: "Что внутри" },
  { to: "/#updates", label: "Обновления" },
  { to: "/#faq", label: "Вопросы" },
];

export function Header() {
  const [dark, setDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [hasOrders, setHasOrders] = useState(false);
  const { pathname, hash } = useLocation();
  const { lock } = useScroll();

  useEffect(() => { setMenu(false); setHasOrders(savedOrders().length > 0); }, [pathname, hash]);
  useEffect(() => { if (!menu) return; lock(true); return () => lock(false); }, [menu, lock]);

  // тема шапки — по секции, которая сейчас под ней
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = document.elementsFromPoint(window.innerWidth / 2, 36)
        .find(n => n instanceof HTMLElement && n.closest("[data-theme]"));
      const theme = (el as HTMLElement | undefined)?.closest<HTMLElement>("[data-theme]")?.dataset.theme;
      setDark(theme === "dark");
      setScrolled(window.scrollY > 40);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    const t = window.setTimeout(check, 300);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); cancelAnimationFrame(raf); clearTimeout(t); };
  }, [pathname]);

  return (
    <header className={`hdr${dark ? " hdr--dark" : ""}${scrolled ? " hdr--scrolled" : ""}${menu ? " hdr--open" : ""}`}>
      <div className="hdr__in">
        <Link to="/" className="hdr__logo" aria-label="ИИ без тёмного леса, на главную"><Logo /></Link>
        <nav className="hdr__nav" aria-label="Основное меню">
          {NAV.map(n => n.to.startsWith("/#")
            ? <Link key={n.to} to={n.to}>{n.label}</Link>
            : <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          {hasOrders && <NavLink to="/order/">Мои покупки</NavLink>}
        </nav>
        <Link to="/catalog/" className="btn btn--sm hdr__cta">Выбрать гайд</Link>
        <button className="hdr__burger" type="button" aria-expanded={menu} aria-controls="mobile-menu"
                aria-label={menu ? "Закрыть меню" : "Открыть меню"} onClick={() => setMenu(m => !m)}>
          <span /><span />
        </button>
      </div>
      <div className="hdr__mobile" id="mobile-menu" hidden={!menu}>
        <nav aria-label="Меню">
          {NAV.map(n => <Link key={n.to} to={n.to}>{n.label}</Link>)}
          {hasOrders && <Link to="/order/">Мои покупки</Link>}
        </nav>
        <Link to="/catalog/" className="btn btn--block">Выбрать гайд</Link>
      </div>
    </header>
  );
}
