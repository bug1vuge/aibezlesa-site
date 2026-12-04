import { useRef } from "react";
import { Book } from "../components/Book";
import { Fireflies, ParallaxRows, Stars } from "../components/Forest";
import { useShop } from "../components/Shop";
import { guideById, NICHES } from "../data/catalog";
import { gsap, prefersReduced, useGSAP } from "../lib/motion";

/**
 * Параллакс-подложка в духе первого экрана: ночной лес лежит на фоне и прокручивается втрое
 * медленнее страницы, а текст и кнопки проезжают поверх него. Внутри подложки ряды елей ещё
 * чуть-чуть расходятся по глубине, между ними светятся обложки методичек. На компьютере лес
 * слегка следует за мышью.
 */
const LANTERNS: { id: string; x: number; y: number; depth: number; rot: number }[] = [
  { id: "smm", x: 24, y: 64, depth: 1, rot: -7 },
  { id: "sellers", x: 76, y: 63, depth: 1, rot: 6 },
  { id: "teachers", x: 37, y: 76, depth: 2, rot: 5 },
  { id: "designers", x: 62, y: 75, depth: 2, rot: -5 },
  { id: "hr", x: 11, y: 82, depth: 3, rot: 8 },
  { id: "realty", x: 89, y: 81, depth: 3, rot: -9 },
];
// как далеко ряд уезжает за время прохождения секции (в процентах его высоты) и сдвиг от мыши (px)
const TRAVEL = [0.5, 1, 2, 3, 4.5];
// подложка движется со скоростью 30% от прокрутки страницы
const SPEED = 0.3;
const MOUSE = [4, 8, 14, 22, 32];

export function Professions() {
  const root = useRef<HTMLElement>(null);
  const { openProduct } = useShop();

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReduced()) { el.classList.add("is-static"); return; }
    // подложка: пока секция проходит экран, фон сдвигается относительно неё в обратную сторону,
    // поэтому на экране он плывёт медленнее текста
    gsap.fromTo(el.querySelector(".prof__scene"), { y: () => -(1 - SPEED) * window.innerHeight }, {
      y: () => (1 - SPEED) * el.offsetHeight, ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
    });
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    const k = mobile ? 0.6 : 1;
    const st = { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 };
    // ряды елей: чем ближе, тем быстрее
    el.querySelectorAll<HTMLElement>(".pforest__row").forEach(row => {
      const t = TRAVEL[Number(row.dataset.depth)]! * k;
      gsap.fromTo(row, { yPercent: t }, { yPercent: -t, ease: "none", scrollTrigger: st });
    });
    // «фонари» движутся вместе со своим рядом
    el.querySelectorAll<HTMLElement>(".prof__lantern").forEach(l => {
      const t = TRAVEL[Number(l.dataset.depth)]! * k * 14;
      gsap.fromTo(l.querySelector(".prof__lantern-in"), { y: t }, { y: -t, rotate: Number(l.dataset.rot) * -0.5, ease: "none", scrollTrigger: st });
    });
    // небо и текст почти неподвижны, свет разгорается
    gsap.fromTo(el.querySelector(".prof__glow"), { opacity: 0.35, scale: 0.8 }, { opacity: 1, scale: 1.15, ease: "none", scrollTrigger: { ...st, end: "center center" } });
    gsap.fromTo(el.querySelector(".prof__stars"), { yPercent: -3 }, { yPercent: 3, ease: "none", scrollTrigger: st });
    gsap.from(el.querySelectorAll(".prof__chip"), {
      y: 20, opacity: 0, duration: 0.7, ease: "expo.out", stagger: 0.035,
      scrollTrigger: { trigger: el.querySelector(".prof__chips"), start: "top 85%" },
    });

    if (mobile || window.matchMedia("(hover: none)").matches) return;
    // мышь: ближние ряды смещаются сильнее дальних
    const targets = [...el.querySelectorAll<HTMLElement>(".pforest__row, [data-mouse]")];
    const movers = targets.map(m => {
      const s = MOUSE[Number(m.dataset.mouse ?? m.dataset.depth)]!;
      return { s, x: gsap.quickTo(m, "x", { duration: 1.4, ease: "power3.out" }), y: gsap.quickTo(m, "y", { duration: 1.4, ease: "power3.out" }) };
    });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      movers.forEach(m => { m.x(-nx * m.s * 2); });
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, { scope: root });

  return (
    <section className="prof" ref={root} data-theme="dark" aria-labelledby="prof-title">
      <div className="prof__scene" aria-hidden>
        <svg className="prof__stars" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMin slice"><Stars seed={29} /></svg>
        <div className="prof__glow" />
        <ParallaxRows narrow={typeof window !== "undefined" && window.matchMedia("(max-width: 720px)").matches} />
        {LANTERNS.map(l => {
          const g = guideById(l.id)!;
          return (
            <div key={l.id} className="prof__lantern" data-depth={l.depth} data-rot={l.rot}
                 style={{ left: `${l.x}%`, top: `${l.y}%`, zIndex: l.depth * 2 + 1 }}>
              <div data-mouse={l.depth + 1}>
                <div className="prof__lantern-in" style={{ rotate: `${l.rot}deg` }}>
                  <Book id={g.id} title={g.title} size="sm" tilt={false} />
                </div>
              </div>
            </div>
          );
        })}
        <Fireflies count={16} />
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
