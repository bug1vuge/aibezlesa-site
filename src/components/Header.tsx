import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router";
import { SmoothLink, useGo } from "../lib/navigation";
import { savedOrders } from "../lib/api";
import { gsap, prefersReduced, useScroll } from "../lib/motion";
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
  { to: "/#catalog", label: "Каталог" },
  { to: "/#inside", label: "Что внутри" },
  { to: "/#updates", label: "Обновления" },
  { to: "/#faq", label: "Вопросы" },
];

export function Header() {
  const [dark, setDark] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  // панель остаётся в разметке, пока доигрывает анимация закрытия
  const [panelShown, setPanelShown] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const [hasOrders, setHasOrders] = useState(false);
  const { pathname, hash } = useLocation();
  const { lock } = useScroll();
  const go = useGo();

  useEffect(() => { setMenu(false); setHasOrders(savedOrders().length > 0); }, [pathname, hash]);
  useEffect(() => { if (!menu) return; lock(true); return () => lock(false); }, [menu, lock]);

  // меню выезжает справа налево, пункты догоняют панель лесенкой; закрывается тем же путём обратно
  useEffect(() => {
    const el = panel.current;
    if (menu) { setPanelShown(true); return; }
    if (!el || !panelShown) return;
    if (prefersReduced()) { setPanelShown(false); return; }
    gsap.killTweensOf([el, ...el.querySelectorAll("nav a, .btn")]);
    gsap.to(el, { xPercent: 100, duration: 0.45, ease: "power3.in", onComplete: () => setPanelShown(false) });
  }, [menu, panelShown]);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el || !menu || !panelShown || prefersReduced()) return;
    const items = el.querySelectorAll("nav a, .btn");
    gsap.killTweensOf([el, ...items]);
    gsap.timeline()
      .fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: 0.6, ease: "expo.out" })
      .fromTo(items, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "expo.out", stagger: 0.05, clearProps: "transform,opacity" }, 0.12);
  }, [menu, panelShown]);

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
        <SmoothLink to="/" className="hdr__logo" aria-label="ИИ без тёмного леса, на главную"><Logo /></SmoothLink>
        <nav className="hdr__nav" aria-label="Основное меню">
          {NAV.map(n => n.to.startsWith("/#")
            ? <SmoothLink key={n.to} to={n.to}>{n.label}</SmoothLink>
            : <NavLink key={n.to} to={n.to} onClick={e => { e.preventDefault(); go(n.to); }}>{n.label}</NavLink>)}
          {hasOrders && <NavLink to="/order/" onClick={e => { e.preventDefault(); go("/order/"); }}>Мои покупки</NavLink>}
        </nav>
        <SmoothLink to="/#catalog" className="btn btn--sm hdr__cta">Выбрать гайд</SmoothLink>
        <button className="hdr__burger" type="button" aria-expanded={menu} aria-controls="mobile-menu"
                aria-label={menu ? "Закрыть меню" : "Открыть меню"} onClick={() => setMenu(m => !m)}
                onPointerDown={e => { e.currentTarget.dataset.pointer = ""; }}
                onKeyDown={e => { delete e.currentTarget.dataset.pointer; }}>
          <span className="hdr__bar" /><span className="hdr__bar" /><span className="hdr__bar" />
          <span className="hdr__sun" />
        </button>
      </div>
      <div className="hdr__mobile" id="mobile-menu" ref={panel} hidden={!panelShown} inert={!menu || undefined}>
        <nav aria-label="Меню">
          {NAV.map(n => <SmoothLink key={n.to} to={n.to} onClick={() => setMenu(false)}>{n.label}</SmoothLink>)}
          {hasOrders && <SmoothLink to="/order/" onClick={() => setMenu(false)}>Мои покупки</SmoothLink>}
        </nav>
        <SmoothLink to="/#catalog" className="btn btn--block" onClick={() => setMenu(false)}>Выбрать гайд</SmoothLink>
      </div>
    </header>
  );
}
