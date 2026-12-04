import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { gsap, prefersReduced, useScroll } from "../lib/motion";
import "./modal.css";

/**
 * Модальное окно: блокирует прокрутку страницы, держит фокус внутри, закрывается по Esc,
 * клику по фону и кнопке. На телефоне выезжает снизу.
 */
export function Modal({ open, onClose, title, children, wide = false, label }: {
  open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean; label?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { lock } = useScroll();
  const titleId = useId();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    lock(true);
    const reduced = prefersReduced();
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    if (!reduced && root.current && panel.current) {
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power2.out" });
      gsap.fromTo(panel.current, mobile ? { yPercent: 100 } : { y: 40, scale: 0.97, opacity: 0 },
        { yPercent: 0, y: 0, scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" });
    }
    const first = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current;
    first?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); }
      if (e.key !== "Tab" || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter(el => el.offsetParent !== null);
      if (!items.length) return;
      const firstEl = items[0]!, lastEl = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lock(false);
      prev?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div ref={root} className="modal" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={panel} className={`modal__panel${wide ? " modal__panel--wide" : ""}`} role="dialog" aria-modal="true"
           aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : label} tabIndex={-1}>
        <button className="modal__close" type="button" onClick={onClose} aria-label="Закрыть">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
        <div className="modal__scroll" data-scroll-allow data-lenis-prevent>
          {title && <h2 className="modal__title" id={titleId}>{title}</h2>}
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
