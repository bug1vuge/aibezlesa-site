import { createContext, useCallback, useContext, useEffect, useMemo, useRef, type MouseEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate, type LinkProps } from "react-router";
import { gsap, prefersReduced, ScrollTrigger, useScroll } from "./motion";

/**
 * Плавные переходы по сайту.
 * - Раздел рядом (меньше полутора экранов) — мягкая прокрутка.
 * - Раздел далеко или на другой странице — короткая шторка: экран плавно гаснет, страница
 *   встаёт на нужное место без видимой прокрутки через сцены и плавно проявляется.
 */
interface NavApi { go: (href: string) => void }
const Ctx = createContext<NavApi>({ go: () => {} });
export const useGo = () => useContext(Ctx).go;

const HEADER = 72;

function targetY(hash: string): number | null {
  if (!hash) return 0;
  const el = document.getElementById(decodeURIComponent(hash.replace(/^#/, "")));
  if (!el) return null;
  // закреплённая сцена во время прокрутки стоит на месте (top = 0), поэтому меряем её обёртку
  const box = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
  const pinned = box !== el;
  return Math.max(0, box.getBoundingClientRect().top + window.scrollY - (pinned ? 0 : HEADER));
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const { to } = useScroll();
  const curtain = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);   // hash, на который встаём после смены страницы
  const first = useRef(true);

  const cover = () => new Promise<void>(resolve => {
    if (prefersReduced() || !curtain.current) return resolve();
    gsap.killTweensOf(curtain.current);
    gsap.to(curtain.current, { autoAlpha: 1, duration: 0.32, ease: "power2.inOut", onComplete: resolve });
  });
  const reveal = () => {
    if (!curtain.current) return;
    gsap.to(curtain.current, { autoAlpha: 0, duration: 0.55, ease: "power2.out", delay: 0.05 });
  };

  const place = (h: string) => {
    const y = targetY(h);
    to(y ?? 0, { immediate: true });
    ScrollTrigger.update();
  };
  /** Встать на раздел. Ещё полторы секунды держим его на месте: если сцены пересчитаются
   *  (догрузились шрифты, картинки, изменилась высота страницы), позиция поправится сама. */
  const hold = useRef<() => void>(() => {});
  const jump = (h: string) => {
    hold.current();
    ScrollTrigger.refresh();
    place(h);
    const onRefresh = () => place(h);
    ScrollTrigger.addEventListener("refresh", onRefresh);
    const stop = () => { ScrollTrigger.removeEventListener("refresh", onRefresh); window.removeEventListener("wheel", stop); window.removeEventListener("touchstart", stop); };
    const t = window.setTimeout(stop, 1500);
    // пользователь начал прокручивать сам — больше не вмешиваемся
    window.addEventListener("wheel", stop, { passive: true, once: true });
    window.addEventListener("touchstart", stop, { passive: true, once: true });
    hold.current = () => { clearTimeout(t); stop(); };
  };

  // после смены страницы: дождаться раскладки, встать на место и убрать шторку
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (hash) {   // открыли ссылку с разделом напрямую: ждём готовности сцен
        const on = () => jump(hash);
        window.addEventListener("scenes:ready", on, { once: true });
        const t = window.setTimeout(on, 1600);
        return () => { clearTimeout(t); window.removeEventListener("scenes:ready", on); };
      }
      return;
    }
    const h = pending.current ?? hash;
    pending.current = null;
    // Главная строит закреплённые сцены после загрузки шрифтов — их высота меняет координаты
    // разделов. Поэтому ждём сигнала «сцены готовы» (или страховочный таймаут) и только потом встаём на место.
    let done = false, raf = 0;
    const finish = () => {
      if (done) return;
      done = true;
      raf = requestAnimationFrame(() => { jump(h); reveal(); });
    };
    const timer = window.setTimeout(finish, pathname === "/" ? 1500 : 60);
    window.addEventListener("scenes:ready", finish, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener("scenes:ready", finish); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search]);

  const go = useCallback(async (href: string) => {
    const url = new URL(href, window.location.origin + "/");
    const path = url.pathname, q = url.search, h = url.hash;
    if (path === pathname && q === search) {
      const y = targetY(h);
      if (y === null) return;
      if (Math.abs(y - window.scrollY) < window.innerHeight * 1.6 || prefersReduced()) {
        to(y);
      } else {
        await cover();
        jump(h);
        reveal();
      }
      if (h !== hash) window.history.replaceState(window.history.state, "", window.location.pathname + q + h);
      return;
    }
    await cover();
    pending.current = h;
    navigate(path + q + h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, search, hash, navigate, to]);

  const api = useMemo(() => ({ go }), [go]);
  return (
    <Ctx.Provider value={api}>
      {children}
      <div ref={curtain} className="curtain" aria-hidden />
    </Ctx.Provider>
  );
}

/** Ссылка с плавным переходом: внутри сайта — через go(), с клавишами-модификаторами — как обычно */
export function SmoothLink({ to, onClick, ...rest }: LinkProps & { to: string }) {
  const go = useGo();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(to);
  };
  return <Link to={to} onClick={handle} {...rest} />;
}
