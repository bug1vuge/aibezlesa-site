import { useRef } from "react";
import { Link } from "react-router";
import { ForestGlow, ForestLayers, ForestSky, Fireflies } from "../components/Forest";
import { Book } from "../components/Book";
import { freeOf } from "../data/catalog";
import { gsap, prefersReduced, Split, useGSAP } from "../lib/motion";

/**
 * Первый экран — ночной лес. Пока посетитель прокручивает, сцена стоит на месте:
 * лес расступается, свет в просеке разгорается, небо светлеет, и из света поднимается гайд.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    if (prefersReduced()) return;   // статичный лес с текстом, без сцены
    // появление при загрузке: один выразительный момент
    const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
    intro.from(q(".forest-layer"), { yPercent: 12, opacity: 0, duration: 1.8, stagger: { each: 0.08, from: "end" } }, 0)
      .from(q(".forest-glow"), { opacity: 0, scale: 0.7, duration: 2.2 }, 0.2)
      .from(q(".hero__lead, .hero__actions"), { y: 30, opacity: 0, duration: 1.1, stagger: 0.1 }, 0.7);

    const mm = gsap.matchMedia();
    mm.add({ desktop: "(min-width: 721px)", mobile: "(max-width: 720px)" }, ctx => {
      const mobile = ctx.conditions?.mobile;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: mobile ? "+=140%" : "+=210%", scrub: 0.8, pin: true, anticipatePin: 1 },
      });
      // лес расступается: ближние слои — сильнее, дальние — едва заметно
      q(".forest-layer").forEach((layer, i) => {
        const depth = i / 5;
        const shift = 6 + depth * depth * (mobile ? 70 : 62);
        tl.to(layer.querySelector(".forest-half--l"), { xPercent: -shift, duration: 1 }, 0)
          .to(layer.querySelector(".forest-half--r"), { xPercent: shift, duration: 1 }, 0)
          .to(layer, { scale: 1 + depth * 0.35, yPercent: depth * 6, duration: 1 }, 0)
          .to(layer.querySelector(".forest-fog"), { opacity: 0, duration: 0.7 }, 0);
      });
      tl.to(q(".forest-glow"), { scale: 1.9, duration: 1 }, 0)
        .to(q(".hero__dawn"), { opacity: 1, duration: 0.9 }, 0.1)
        .to(q(".forest-sky"), { opacity: 0.25, duration: 0.9 }, 0.1)
        .to(q(".hero__copy"), { y: -140, opacity: 0, duration: 0.35 }, 0)
        .fromTo(q(".hero__book"), { yPercent: 70, scale: 0.55, rotateX: 38, opacity: 0 },
          { yPercent: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.3)
        .fromTo(q(".hero__outro"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, 0.62);
    });
  }, { scope: root });

  return (
    <section className="hero" ref={root} data-theme="dark" aria-label="ИИ без тёмного леса">
      <div className="hero__stage">
        <ForestSky />
        <div className="hero__dawn" aria-hidden />
        <ForestGlow />
        <ForestLayers />
        <Fireflies />
        <div className="hero__book" aria-hidden>
          <Book id="main" title="ИИ без тёмного леса" size="lg" tilt={false} eager />
        </div>

        <div className="wrap hero__copy">
          <Split as="h1" className="hero__title" text={"ИИ без\nтёмного леса"} immediate delay={0.35} />
          <p className="hero__lead">
            Гайды, после которых нейросети экономят вам часы, а не съедают их. Схемы, готовые промпты
            и сценарии «было → стало» для работы, профессии и своих проектов.
          </p>
          <div className="hero__actions">
            <Link to="/catalog/" className="btn">Выбрать гайд</Link>
            <a className="btn btn--ghost" href={freeOf("main")} download="ИИ без тёмного леса — бесплатная глава.pdf">
              Первая глава бесплатно
            </a>
          </div>
        </div>

        <div className="wrap hero__outro">
          <p>Выход есть: 14 гайдов, где лес из сотен сервисов превращается в понятную дорогу к результату.</p>
        </div>
        <div className="hero__hint" aria-hidden><span /></div>
      </div>
    </section>
  );
}
