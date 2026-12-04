import { useRef, type CSSProperties } from "react";
import { coverOf, coverSet } from "../data/catalog";
import "./book.css";

// ширина обложки на экране — по ней браузер выбирает файл нужного размера
const SIZES = { sm: "180px", md: "250px", lg: "360px" } as const;

/** Объёмная обложка гайда: обложка, корешок и обрез страниц. При наведении мышью — лёгкий наклон к курсору. */
export function Book({ id, title, size = "md", tilt = true, flat = false, eager = false, className = "", style }: {
  id: string; title: string; size?: "sm" | "md" | "lg"; tilt?: boolean;
  /** плоская обложка без 3D-поворота: браузер рисует её пиксель в пиксель, мелкий текст остаётся резким */
  flat?: boolean;
  eager?: boolean; className?: string; style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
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
      </div>
    </div>
  );
}
