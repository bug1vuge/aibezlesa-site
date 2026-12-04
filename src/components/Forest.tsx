import { memo, useMemo } from "react";

/**
 * Процедурный ночной лес: слои елей от дальних (в тумане) к ближним (почти чёрным),
 * посередине — просека со светом. Каждый слой разделён на левую и правую половины,
 * чтобы сцена на скролле могла «раздвигать» лес.
 */

const W = 1600, H = 1000, MID = W / 2;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ель: ярусы-«лапы» с неровным краем */
function fir(x: number, base: number, h: number, w: number, r: () => number): string {
  const tiers = 5 + Math.floor(r() * 4);
  const top = base - h;
  const left: string[] = [], right: string[] = [];
  for (let i = 1; i <= tiers; i++) {
    const t = i / tiers;
    const y = top + h * 0.92 * t;
    const half = (w / 2) * (0.2 + 0.8 * t) * (0.9 + r() * 0.2);
    const tuck = half * (0.5 + r() * 0.12);
    const dy = h * 0.05;
    left.push(`${(x - half).toFixed(1)},${y.toFixed(1)} ${(x - tuck).toFixed(1)},${(y - dy).toFixed(1)}`);
    right.push(`${(x + tuck).toFixed(1)},${(y - dy).toFixed(1)} ${(x + half).toFixed(1)},${y.toFixed(1)}`);
  }
  const trunk = Math.max(3, w * 0.05);
  return `M${x},${top} L${right.join(" ")} ${(x + trunk).toFixed(1)},${base} ${(x - trunk).toFixed(1)},${base} ${left.reverse().join(" ")}Z`;
}

interface Layer { color: string; left: string; right: string; depth: number }

const LAYERS = [
  { color: "#4a4f9e", base: 650, h: [90, 160], w: [46, 70], gap: 70, step: [22, 34] },
  { color: "#373c86", base: 700, h: [150, 240], w: [70, 100], gap: 120, step: [34, 52] },
  { color: "#2a2e6e", base: 760, h: [230, 340], w: [100, 140], gap: 170, step: [52, 76] },
  { color: "#1f2258", base: 850, h: [340, 480], w: [140, 190], gap: 230, step: [80, 120] },
  { color: "#151740", base: 960, h: [520, 700], w: [210, 280], gap: 300, step: [130, 190] },
  { color: "#0c0d29", base: 1060, h: [760, 980], w: [300, 380], gap: 380, step: [200, 280] },
];

function buildLayers(seed: number, density: number): Layer[] {
  return LAYERS.map((L, depth) => {
    const r = rng(seed + depth * 101);
    const left: string[] = [], right: string[] = [];
    const span = (a: [number, number] | number[]) => a[0]! + r() * (a[1]! - a[0]!);
    for (let x = -L.w[1]!; x < W + L.w[1]!; x += span(L.step) / density) {
      if (Math.abs(x - MID) < L.gap * (0.85 + r() * 0.3)) continue;   // просека
      const path = fir(x, L.base + r() * 30, span(L.h), span(L.w), r);
      (x < MID ? left : right).push(path);
    }
    return { color: L.color, left: left.join(""), right: right.join(""), depth };
  });
}

function Stars({ seed }: { seed: number }) {
  const stars = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 90 }, () => ({ x: r() * W, y: r() * 520, s: r() * 1.6 + 0.4, o: 0.3 + r() * 0.6 }));
  }, [seed]);
  return <g>{stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" opacity={s.o} />)}</g>;
}

export const ForestSky = memo(function ForestSky() {
  return (
    <svg className="forest-sky" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f1131" />
          <stop offset="0.55" stopColor="#1f2263" />
          <stop offset="1" stopColor="#3b2f7a" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#sky)" />
      <Stars seed={7} />
    </svg>
  );
});

export const ForestGlow = memo(function ForestGlow() {
  return (
    <svg className="forest-glow" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <radialGradient id="glow" cx="0.5" cy="0.66" r="0.42">
          <stop offset="0" stopColor="#ffe1c4" stopOpacity="1" />
          <stop offset="0.18" stopColor="#ff9a6b" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#f26b5b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#6c5ce7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="trail" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb48a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe1c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#glow)" />
      <path d={`M${MID - 18},640 L${MID + 18},640 L${MID + 420},${H} L${MID - 420},${H}Z`} fill="url(#trail)" />
    </svg>
  );
});

/**
 * Каждая половина — отдельный SVG шириной в пол-экрана (вдвое меньше памяти видеокарты, чем
 * полноэкранные слои). Масштаб и привязка те же, что у целой сцены с xMidYMax slice.
 * Слой: .forest-layer (сцена на скролле: масштаб) → .forest-rise (появление при загрузке) → половины.
 */
export const ForestLayers = memo(function ForestLayers({ seed = 3, density = 1 }: { seed?: number; density?: number }) {
  const layers = useMemo(() => buildLayers(seed, density), [seed, density]);
  return (
    <>
      {layers.map(l => (
        <div className="forest-layer" data-depth={l.depth} key={l.depth} aria-hidden>
          <div className="forest-rise">
            <svg className="forest-half forest-half--l" viewBox={`0 0 ${MID} ${H}`} preserveAspectRatio="xMaxYMax slice">
              <path d={l.left} fill={l.color} />
            </svg>
            <svg className="forest-half forest-half--r" viewBox={`${MID} 0 ${MID} ${H}`} preserveAspectRatio="xMinYMax slice">
              <path d={l.right} fill={l.color} />
            </svg>
          </div>
        </div>
      ))}
    </>
  );
});

/** Опушка для финала: невысокая линия леса во всю ширину с просекой посередине */
export const TreeLine = memo(function TreeLine({ seed = 11 }: { seed?: number }) {
  const TH = 460;
  const rows = useMemo(() => {
    const cfg = [
      { color: "#5a4fa6", base: 300, h: [70, 120], w: [40, 60], gap: 60, step: [20, 30] },
      { color: "#3b3486", base: 350, h: [120, 190], w: [60, 90], gap: 110, step: [32, 48] },
      { color: "#262463", base: 410, h: [180, 270], w: [90, 130], gap: 170, step: [50, 74] },
      { color: "#151640", base: 470, h: [260, 380], w: [130, 180], gap: 240, step: [80, 120] },
    ];
    return cfg.map((L, depth) => {
      const r = rng(seed + depth * 37);
      const span = (a: number[]) => a[0]! + r() * (a[1]! - a[0]!);
      let d = "";
      for (let x = -L.w[1]!; x < W + L.w[1]!; x += span(L.step)) {
        if (Math.abs(x - MID) < L.gap * (0.85 + r() * 0.3)) continue;
        d += fir(x, L.base + r() * 20, span(L.h), span(L.w), r);
      }
      return { d, color: L.color, depth };
    });
  }, [seed]);
  return (
    <svg className="treeline" viewBox={`0 0 ${W} ${TH}`} preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <linearGradient id="tl-trail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe1c4" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9a6b" stopOpacity="0.4" />
        </linearGradient>
      </defs>
      {rows.map(row => <path key={row.depth} className="treeline__row" data-depth={row.depth} d={row.d} fill={row.color} />)}
      <path d={`M${MID - 10},300 L${MID + 10},300 L${MID + 260},${TH} L${MID - 260},${TH}Z`} fill="url(#tl-trail)" opacity="0.55" />
    </svg>
  );
});

/**
 * Лес для параллакса: ряды елей во всю ширину, каждый — отдельный SVG, чтобы ряды двигались
 * с разной скоростью. Под линией земли ряд залит своим цветом: при сдвиге вверх снизу не
 * появляется «дыра». Посередине — неширокая просека, как на первом экране.
 */
const PW = 2400, PH = 1200, PMID = PW / 2, GROUND = 920;
const PROWS = [
  { color: "#3a3f8f", h: [180, 300], w: [80, 120], step: [34, 52], gap: 130 },
  { color: "#2d3179", h: [260, 400], w: [110, 160], step: [52, 78], gap: 190 },
  { color: "#21245f", h: [340, 520], w: [150, 210], step: [80, 116], gap: 260 },
  { color: "#171945", h: [440, 640], w: [210, 280], step: [120, 170], gap: 340 },
  { color: "#0d0e2c", h: [560, 760], w: [280, 360], step: [180, 250], gap: 430 },
];

/** narrow — для телефона: просека уже, иначе в узкий экран попадает одна просека без деревьев */
export const ParallaxRows = memo(function ParallaxRows({ seed = 21, narrow = false }: { seed?: number; narrow?: boolean }) {
  const rows = useMemo(() => PROWS.map((L, depth) => {
    const r = rng(seed + depth * 53);
    const span = (a: number[]) => a[0]! + r() * (a[1]! - a[0]!);
    const gap = narrow ? L.gap * 0.45 : L.gap;
    let d = "";
    for (let x = -L.w[1]!; x < PW + L.w[1]!; x += span(L.step)) {
      if (Math.abs(x - PMID) < gap * (0.8 + r() * 0.35)) continue;
      d += fir(x, GROUND + 6 + r() * 24, span(L.h), span(L.w), r);
    }
    return { d, color: L.color, depth };
  }), [seed, narrow]);
  return (
    <>
      {rows.map(row => (
        <div className="pforest__row" data-depth={row.depth} key={row.depth} aria-hidden>
          <svg viewBox={`0 0 ${PW} ${PH}`} preserveAspectRatio="xMidYMax slice">
            <path d={row.d} fill={row.color} />
            <rect x="0" y={GROUND + 24} width={PW} height={PH - GROUND - 24} fill={row.color} />
          </svg>
        </div>
      ))}
    </>
  );
});

export { Stars };

/** Светлячки: несколько точек, медленно дрейфующих в просеке */
export const Fireflies = memo(function Fireflies({ count = 22 }: { count?: number }) {
  const flies = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: count }, () => ({
      left: 30 + r() * 40, top: 45 + r() * 45, size: 2 + r() * 4, delay: -r() * 12, dur: 9 + r() * 10,
    }));
  }, [count]);
  return (
    <div className="fireflies" aria-hidden>
      {flies.map((f, i) => (
        <i key={i} style={{ left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size,
          animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s` }} />
      ))}
    </div>
  );
});
