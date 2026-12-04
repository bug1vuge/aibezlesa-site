import { useRef } from "react";
import { Book } from "../components/Book";
import { useShop } from "../components/Shop";
import { NICHES } from "../data/catalog";
import { gsap, prefersReduced, useGSAP } from "../lib/motion";

/**
 * Параллакс: обложки методичек висят в трёх планах глубины. При прокрутке дальний план
 * едва сдвигается, ближний — пролетает мимо; на компьютере сцена ещё и чуть следует за мышью.
 * Текст в центре стоит на месте — от этого и возникает ощущение объёма.
 */
const SLOTS: { x: number; y: number; depth: 0 | 1 | 2; rot: number }[] = [
  { x: 6, y: 8, depth: 1, rot: -8 },
  { x: 19, y: 52, depth: 2, rot: 6 },
  { x: 3, y: 78, depth: 0, rot: 10 },
  { x: 25, y: 4, depth: 0, rot: 4 },
  { x: 14, y: 30, depth: 0, rot: -12 },
  { x: 80, y: 6, depth: 2, rot: 9 },
  { x: 90, y: 40, depth: 1, rot: -6 },
  { x: 68, y: 2, depth: 0, rot: -10 },
  { x: 74, y: 64, depth: 2, rot: -4 },
  { x: 93, y: 80, depth: 0, rot: 12 },
  { x: 86, y: 22, depth: 0, rot: 3 },
];
const DEPTH = [
  { scale: 0.62, blur: 2.2, travel: 120, mouse: 8, opacity: 0.55 },
  { scale: 0.86, blur: 0.6, travel: 300, mouse: 18, opacity: 0.85 },
  { scale: 1.12, blur: 0, travel: 560, mouse: 34, opacity: 1 },
];

export function Professions() {
  const root = useRef<HTMLElement>(null);
  const { openProduct } = useShop();

  useGSAP(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    const items = gsap.utils.toArray<HTMLElement>(el.querySelectorAll(".prof__item"));
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    items.forEach(item => {
      const d = DEPTH[Number(item.dataset.depth)]!;
      gsap.fromTo(item.querySelector(".prof__float"), { y: d.travel * (mobile ? 0.5 : 1) }, {
        y: -d.travel * (mobile ? 0.5 : 1), rotate: Number(item.dataset.rot) * -0.6, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
      });
    });
    gsap.from(el.querySelectorAll(".prof__chip"), {
      y: 20, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.035,
      scrollTrigger: { trigger: el.querySelector(".prof__chips"), start: "top 85%" },
    });
    if (mobile || window.matchMedia("(hover: none)").matches) return;
    // мышь: ближние обложки смещаются сильнее дальних
    const movers = items.map(item => {
      const d = DEPTH[Number(item.dataset.depth)]!;
      const target = item.querySelector<HTMLElement>(".prof__mouse")!;
      return { d, x: gsap.quickTo(target, "x", { duration: 1.2, ease: "power3.out" }), y: gsap.quickTo(target, "y", { duration: 1.2, ease: "power3.out" }) };
    });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      movers.forEach(m => { m.x(-nx * m.d.mouse * 2); m.y(-ny * m.d.mouse * 2); });
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, { scope: root });

  return (
    <section className="prof" ref={root} data-theme="light" aria-labelledby="prof-title">
      <div className="prof__field" aria-hidden>
        {NICHES.map((g, i) => {
          const s = SLOTS[i % SLOTS.length]!;
          const d = DEPTH[s.depth]!;
          return (
            <div key={g.id} className="prof__item" data-depth={s.depth} data-rot={s.rot}
                 style={{ left: `${s.x}%`, top: `${s.y}%`, zIndex: s.depth + 1, opacity: d.opacity,
                          filter: d.blur ? `blur(${d.blur}px)` : undefined }}>
              <div className="prof__mouse">
                <div className="prof__float" style={{ rotate: `${s.rot}deg`, scale: String(d.scale) }}>
                  <Book id={g.id} title={g.title} size="sm" tilt={false} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="wrap prof__in">
        <h2 id="prof-title" className="prof__title">Своя методичка для каждой профессии</h2>
        <p className="prof__lead">Одиннадцать методичек: процессы, промпты и проверки именно для вашей работы, а не «в целом про нейросети».</p>
        <ul className="prof__chips">
          {NICHES.map(g => (
            <li key={g.id}>
              <button type="button" className="prof__chip" onClick={() => openProduct(g.id)}>{g.audience}</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
