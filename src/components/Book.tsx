import { useEffect, useRef, type CSSProperties } from "react";
import { gsap, prefersReduced } from "../lib/motion";
import { coverOf, coverSet } from "../data/catalog";
import "./book.css";

// ширина обложки на экране — по ней браузер выбирает файл нужного размера
const SIZES = { sm: "180px", md: "250px", lg: "360px" } as const;

/** Объёмная обложка гайда: обложка, корешок и обрез страниц. При наведении мышью — лёгкий наклон к курсору. */
export function Book({ id, title, size = "md", tilt = true, flat = false, tiltArea = "self", eager = false, className = "", style }: {
  id: string; title: string; size?: "sm" | "md" | "lg"; tilt?: boolean;
  /** плоская обложка без 3D-поворота: браузер рисует её пиксель в пиксель, мелкий текст остаётся резким */
  flat?: boolean;
  /** где ловить мышь для поворота плоской обложки: на самой книге или на всём родительском блоке */
  tiltArea?: "self" | "parent";
  eager?: boolean; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useFlatTilt(ref, flat && tilt, tiltArea);
  const onMove = (e: React.PointerEvent) => {
    if (!tilt || flat || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.setProperty("--ry", `${-18 + x * 16}deg`);
    ref.current.style.setProperty("--rx", `${4 - y * 10}deg`);
  };
  const onLeave = () => {
    ref.current?.style.removeProperty("--ry");
    ref.current?.style.removeProperty("--rx");
  };
  return (
    <div ref={ref} className={`book book--${size}${flat ? " book--flat" : ""} ${className}`} style={style} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="book__body">
        <img className="book__cover" src={coverOf(id)} srcSet={coverSet(id)} sizes={SIZES[size]} alt={`Обложка: ${title}`}
             loading={eager ? "eager" : "lazy"} decoding="async" width={1080} height={1527} />
        <span className="book__spine" aria-hidden />
        <span className="book__pages" aria-hidden />
        <span className="book__shine" aria-hidden />
        {flat && <span className="book__glare" aria-hidden><i /></span>}
      </div>
    </div>
  );
}

/** Плоская обложка поворачивается за курсором вокруг своих осей. В покое трансформация снимается целиком,
 *  чтобы браузер снова рисовал обложку пиксель в пиксель. Только для мыши и без prefers-reduced-motion. */
function useFlatTilt(ref: React.RefObject<HTMLDivElement | null>, on: boolean, area: "self" | "parent") {
  useEffect(() => {
    const book = ref.current;
    const body = book?.querySelector<HTMLElement>(".book__body");
    const zone = area === "parent" ? book?.parentElement : book;
    if (!on || !book || !body || !zone || prefersReduced() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const glare = book.querySelector<HTMLElement>(".book__glare > i");
    let rx: gsap.QuickToFunc | null = null, ry: gsap.QuickToFunc | null = null, gx: gsap.QuickToFunc | null = null;

    const enter = () => {
      gsap.killTweensOf(body);
      gsap.set(body, { transformPerspective: 700, force3D: true });
      rx = gsap.quickTo(body, "rotationX", { duration: 0.5, ease: "power3.out" });
      ry = gsap.quickTo(body, "rotationY", { duration: 0.5, ease: "power3.out" });
      if (glare) gx = gsap.quickTo(glare, "xPercent", { duration: 0.5, ease: "power3.out" });
      gsap.to(body, { scale: 1.05, y: -6, duration: 0.45, ease: "power3.out" });
      if (glare) gsap.to(glare, { opacity: 1, duration: 0.3 });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !rx || !ry) return;
      const r = book.getBoundingClientRect();
      const x = gsap.utils.clamp(-0.5, 0.5, (e.clientX - r.left) / r.width - 0.5);
      const y = gsap.utils.clamp(-0.5, 0.5, (e.clientY - r.top) / r.height - 0.5);
      ry(x * 34);
      rx(-y * 24);
      gx?.(x * 60);
    };
    const leave = () => {
      rx = ry = gx = null;
      gsap.killTweensOf(body);
      gsap.to(body, { rotationX: 0, rotationY: 0, scale: 1, y: 0, duration: 0.8, ease: "elastic.out(1, 0.55)",
        onComplete: () => { gsap.set(body, { clearProps: "transform" }); } });
      if (glare) gsap.to(glare, { opacity: 0, duration: 0.4 });
    };
    zone.addEventListener("pointerenter", enter);
    zone.addEventListener("pointermove", move);
    zone.addEventListener("pointerleave", leave);
    return () => {
      zone.removeEventListener("pointerenter", enter);
      zone.removeEventListener("pointermove", move);
      zone.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(body);
      gsap.set(body, { clearProps: "transform" });
    };
  }, [ref, on, area]);
}
