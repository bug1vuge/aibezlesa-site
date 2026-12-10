import { useRef } from "react";
import { SmoothLink as Link } from "../lib/navigation";
import { ForestGlow, ForestLayers, ForestSky, Fireflies } from "../components/Forest";
import { Book } from "../components/Book";
import { freeOf } from "../data/catalog";
import { gsap, prefersReduced, ScrollTrigger, useGSAP } from "../lib/motion";

/**
 * Первый экран — ночной лес. Пока посетитель прокручивает, сцена стоит на месте:
 * лес расступается, свет в просеке разгорается, небо светлеет, и из света поднимается гайд.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP((_, contextSafe) => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    if (prefersReduced()) {
      el.classList.add("is-ready");
      requestAnimationFrame(() => window.dispatchEvent(new Event("scenes:ready")));
      return;
    }   // статичный лес с текстом, без сцены

    // Сцена стартует, когда загружены шрифты и браузер отрисовал первый кадр: иначе заголовок
    // меняет размер посреди анимации, а закреплённая сцена пересчитывается рывком.
    const start = contextSafe!(() => {
      el.classList.add("is-ready");
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      // вступление анимирует внутренние обёртки, а сцена на скролле — внешние: они не мешают друг другу
      intro.fromTo(q(".forest-rise"), { yPercent: 14 }, { yPercent: 0, duration: 2, stagger: { each: 0.07, from: "end" } }, 0)
        .fromTo(q(".forest-glow"), { opacity: 0 }, { opacity: 1, duration: 2.4, ease: "power2.out" }, 0.1)
        .fromTo(q(".hero__title .split-line > span"), { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.06 }, 0.35)
        .fromTo(q(".hero__lead, .hero__actions"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: 0.1 }, 0.75);
      // шрифты на месте: пересчитываем сцены сверху вниз и сообщаем, что страница готова
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event("scenes:ready"));
    });
    let started = false;
    const go = () => { if (started) return; started = true; requestAnimationFrame(() => requestAnimationFrame(start)); };
    document.fonts.ready.then(go);
    const fallback = window.setTimeout(go, 1500);

    // Сцена на скролле и закрепление создаются сразу, не дожидаясь шрифтов: высота первого экрана от них
    // не зависит. Раньше она появлялась только после шрифтов, и если человек уже начал листать
    // (на мобильном интернете — почти всегда), первый экран внезапно закреплялся и отскакивал к верху
    const mm = gsap.matchMedia();
    mm.add({ desktop: "(min-width: 721px)", mobile: "(max-width: 720px)" }, ctx => {
      const mobile = ctx.conditions?.mobile;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: mobile ? "+=140%" : "+=210%", scrub: 0.8, pin: true, anticipatePin: 1, refreshPriority: 3 },
      });
      // фон под закреплённой сценой — её же цвета (global.css): если сцена запоздает на кадр, белого не видно
      if (el.parentElement?.classList.contains("pin-spacer")) el.parentElement.classList.add("pin-spacer--hero");
      // лес расступается: ближние слои — сильнее, дальние — едва заметно
      q(".forest-layer").forEach((layer, i) => {
        const depth = i / 5;
        const shift = 6 + depth * depth * (mobile ? 70 : 62);
        tl.to(layer.querySelector(".forest-half--l"), { xPercent: -shift, duration: 1 }, 0)
          .to(layer.querySelector(".forest-half--r"), { xPercent: shift, duration: 1 }, 0)
          .to(layer, { scale: 1 + depth * 0.35, yPercent: depth * 6, duration: 1 }, 0);
      });
      tl.to(q(".forest-glow"), { scale: 1.9, duration: 1 }, 0)
        .to(q(".hero__dawn"), { opacity: 1, duration: 0.9 }, 0.1)
        .to(q(".forest-sky"), { opacity: 0.25, duration: 0.9 }, 0.1)
        .to(q(".hero__copy"), { y: -140, opacity: 0, duration: 0.35 }, 0)
        .to(q(".hero__hint"), { opacity: 0, duration: 0.12 }, 0)
        .fromTo(q(".hero__book"), { yPercent: 70, scale: 0.55, rotateX: 38, opacity: 0 },
          { yPercent: 0, scale: 1, rotateX: 0, opacity: 1, duration: 0.55, ease: "power2.out" }, 0.3)
        .fromTo(q(".hero__outro"), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, 0.62);
    });
    ScrollTrigger.sort();
    return () => window.clearTimeout(fallback);
  }, { scope: root });

  return (
    <section className="hero" ref={root} data-theme="dark" aria-label="ИИ без тёмного леса">
      <div className="hero__stage">
        <ForestSky />
        <div className="hero__dawn" aria-hidden />
        <ForestGlow />
        <div className="hero__haze" aria-hidden />
        <ForestLayers />
        <Fireflies />
        <div className="hero__book" aria-hidden>
          <Book id="main" title="ИИ без тёмного леса" size="lg" tilt={false} eager />
        </div>

        <div className="wrap hero__copy">
          <h1 className="hero__title" aria-label="ИИ без тёмного леса">
            {["ИИ без", "тёмного леса"].map(line => (
              <span key={line} style={{ display: "block" }} aria-hidden>
                {line.split(" ").map(w => <span className="split-line" key={w} style={{ display: "inline-block", marginRight: "0.24em" }}><span>{w}</span></span>)}
              </span>
            ))}
          </h1>
          <p className="hero__lead">
            Гайды, после которых нейросети экономят вам часы, а не съедают их. Схемы, готовые промпты
            и сценарии «было → стало» для работы, профессии и своих проектов.
          </p>
          <div className="hero__actions">
            <Link to="/#catalog" className="btn">Выбрать гайд</Link>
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
