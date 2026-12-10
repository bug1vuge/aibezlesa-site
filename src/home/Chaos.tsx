import { useRef } from "react";
import { gsap, prefersReduced, ScrollTrigger, useGSAP } from "../lib/motion";

/**
 * «Тёмный лес» нейросетей: названия сервисов разбросаны и размыты, как в ленте советов.
 * При прокрутке шум исчезает, а сервисы встают в карту «задача → инструмент» — как в гайде.
 */
const MAP: { task: string; tools: string[] }[] = [
  { task: "Тексты и ответы", tools: ["Алиса AI", "GigaChat", "DeepSeek", "ChatGPT", "Claude", "Gemini"] },
  { task: "Картинки", tools: ["Шедеврум", "Kandinsky", "Midjourney", "Recraft"] },
  { task: "Видео и звук", tools: ["Kling", "Runway", "Suno", "HeyGen"] },
  { task: "Поиск и документы", tools: ["Perplexity", "NotebookLM", "Алиса Про"] },
  { task: "Агенты и код", tools: ["Claude Code", "Codex", "Cursor", "ГигаАгент"] },
];
const NOISE = ["ещё 300 сервисов", "курс за 49 990 ₽", "секретный промпт", "100 нейросетей в одном боте",
  "ИИ заменит всех", "топ-50 лайфхаков", "нужен VPN?", "заработок на ИИ"];

function rand(i: number) { const x = Math.sin(i * 999.7) * 10000; return x - Math.floor(x); }

export function Chaos() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const field = el.querySelector<HTMLElement>(".chaos__field")!;
    const chips = q<HTMLElement>(".chaos__chip[data-tool]");
    // смещение каждой метки от случайного места до её ячейки в карте (пересчитывается при изменении размеров)
    // offsetLeft/offsetTop не зависят от трансформаций, поэтому расчёт верен на любом шаге анимации
    const delta = (chip: HTMLElement, axis: "x" | "y") => {
      const slot = field.querySelector<HTMLElement>(`[data-slot="${chip.dataset.tool}"]`);
      if (!slot) return 0;
      const f = field.getBoundingClientRect(), b = slot.getBoundingClientRect();
      return axis === "x" ? b.left - f.left - chip.offsetLeft : b.top - f.top - chip.offsetTop;
    };
    if (prefersReduced()) { el.classList.add("is-ordered"); return; }
    const mm = gsap.matchMedia();
    // совсем низкий экран (телефон лёжа): сцена не помещается — без закрепления. Карта собирается, когда блок
    // появляется на экране: метки вылетают по очереди. Если блок уже на экране — сразу.
    mm.add("(max-height: 599px)", () => {
      el.classList.add("is-ordered");
      const slots = q<HTMLElement>(".chaos__slot");
      const tasks = q<HTMLElement>(".chaos__task");
      gsap.set([...tasks, ...slots], { opacity: 0, y: 18 });
      const show = gsap.timeline({ paused: true })
        .to(tasks, { opacity: 1, y: 0, duration: 0.5, ease: "expo.out", stagger: 0.06 }, 0)
        .to(slots, { opacity: 1, y: 0, duration: 0.55, ease: "back.out(1.6)", stagger: { each: 0.035, from: "start" } }, 0.1);
      ScrollTrigger.create({ trigger: field, start: "top 88%", once: true, onEnter: () => show.play() });
      return () => { el.classList.remove("is-ordered"); gsap.set([...tasks, ...slots], { clearProps: "opacity,transform" }); };
    });
    // остальные экраны, включая телефоны: экран закрепляется, шум гаснет, метки слетаются в карту
    mm.add({ wide: "(min-height: 600px) and (min-width: 721px)", narrow: "(min-height: 600px) and (max-width: 720px)" }, ctx => {
    q<HTMLElement>(".chaos__chip").forEach(c => gsap.set(c, { rotation: Number(c.dataset.rot ?? 0) }));
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: el, start: "top top", end: ctx.conditions?.narrow ? "+=140%" : "+=170%", scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: 2 },
    });
    // фон под закреплённой сценой — её же цвета (global.css): если сцена запоздает на кадр, белого не видно
    if (el.parentElement?.classList.contains("pin-spacer")) el.parentElement.classList.add("pin-spacer--chaos");
    tl.to(q(".chaos__chip[data-noise]"), { opacity: 0, scale: 0.6, duration: 0.35, stagger: 0.02 }, 0.05)
      .to(chips, {
        x: (_: number, c: HTMLElement) => delta(c, "x"),
        y: (_: number, c: HTMLElement) => delta(c, "y"),
        rotation: 0, opacity: 1, duration: 0.6, stagger: { each: 0.012, from: "random" }, ease: "power2.inOut",
      }, 0.15)
      .to(q(".chaos__clear"), { opacity: 1, duration: 0.35 }, 0.3)
      .to(q(".chaos__ghost"), { opacity: 0, duration: 0.35 }, 0.3)
      .to(q(".chaos__task"), { opacity: 1, y: 0, duration: 0.25, stagger: 0.04 }, 0.55)
      .to(q(".chaos__before"), { opacity: 0, y: -30, duration: 0.25 }, 0.45)
      .to(q(".chaos__after"), { opacity: 1, y: 0, duration: 0.25 }, 0.62);
    });
  }, { scope: root });

  const tools = MAP.flatMap(c => c.tools);
  return (
    <section className="chaos" ref={root} data-theme="dark" aria-labelledby="chaos-title">
      <div className="wrap chaos__in">
        <div className="chaos__copy">
          <div className="chaos__before">
            <h2 id="chaos-title">Сотни нейросетей и тысячи советов</h2>
            <p>Каждую неделю выходит новый сервис и новый курс про «заработок на ИИ». Мы прошли этот лес и оставили то, что работает в России и правда экономит время.</p>
          </div>
          <div className="chaos__after" aria-hidden>
            <h2>В гайде это одна карта: задача и инструмент</h2>
            <p>Вы не выбираете из сотни вкладок. Вы открываете задачу и берёте то, что для неё подходит, с готовым промптом.</p>
          </div>
        </div>

        <div className="chaos__field">
          {/* карта: ячейки, куда прилетают названия */}
          <div className="chaos__map">
            {MAP.map(col => (
              <div className="chaos__col" key={col.task}>
                <p className="chaos__task">{col.task}</p>
                {col.tools.map(t => <span className="chaos__slot" data-slot={t} key={t}>{t}</span>)}
              </div>
            ))}
          </div>
          {/* те же названия в случайном беспорядке */}
          <div className="chaos__cloud" aria-hidden>
            {tools.map((t, i) => (
              <span key={t} className="chaos__chip" data-tool={t}
                    data-rot={((rand(i + 7) - 0.5) * 26).toFixed(1)}
                    style={{ left: `${4 + rand(i + 1) * 78}%`, top: `${4 + rand(i + 31) * 84}%`, opacity: 0.45 + rand(i + 9) * 0.5 }}>
                {/* размытая копия рисуется один раз; при прокрутке она гаснет, а чёткая проявляется —
                    фильтр не пересчитывается в каждом кадре */}
                <span className="chaos__ghost" style={{ filter: `blur(${(rand(i + 3) * 2.4).toFixed(1)}px)` }}>{t}</span>
                <span className="chaos__clear">{t}</span>
              </span>
            ))}
            {NOISE.map((t, i) => (
              <span key={t} className="chaos__chip chaos__chip--noise" data-noise
                    data-rot={((rand(i + 5) - 0.5) * 30).toFixed(1)}
                    style={{ left: `${6 + rand(i + 60) * 70}%`, top: `${6 + rand(i + 80) * 80}%` }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
