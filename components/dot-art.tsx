/**
 * Small diagrams made only of dots, in the vocabulary of the mark: rule-colored dots for the
 * field, ink dots for what is measured, and one accent dot for the thing that matters, with a
 * keyline out of register that comes into register when its slide is in focus. Each is drawn
 * on a 240 by 130 canvas and scales with its box.
 */

type Dot = [x: number, y: number, kind: "off" | "on" | "hl"];

const grid = (x0: number, y0: number, cols: number, rows: number, step = 12): [number, number][] =>
  Array.from({ length: cols * rows }, (_, i) => [x0 + (i % cols) * step, y0 + Math.floor(i / cols) * step]);

const ring = (cx: number, cy: number, r: number, kind: Dot[2]): Dot[] => {
  if (r === 0) return [[cx, cy, kind]];
  const n = Math.max(6, Math.round((2 * Math.PI * r) / 11));
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI), kind]);
};

const dotted = (x1: number, y1: number, x2: number, y2: number, step = 9): Dot[] => {
  const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
  return Array.from({ length: n - 1 }, (_, i) => [x1 + ((x2 - x1) * (i + 1)) / n, y1 + ((y2 - y1) * (i + 1)) / n, "off"]);
};

type Art = { dots: Dot[]; extra?: "lens" | "frame" };

const ART: Record<string, () => Art> = {
  // Named threats cover a few patches of the field. One failure sits where nobody looked.
  threats: () => {
    const on = new Set(["1,1", "2,1", "3,1", "4,1", "3,3", "4,3", "5,3", "6,3", "7,3", "0,5", "1,5", "2,5", "3,5"]);
    return {
      dots: grid(48, 16, 13, 9).map(([x, y], i): Dot => {
        const key = `${i % 13},${Math.floor(i / 13)}`;
        if (key === "11,7") return [x, y, "hl"];
        return [x, y, on.has(key) ? "on" : "off"];
      }),
    };
  },
  // A measured field with a gap in it, and character at the centre of the gap.
  gap: () => ({
    dots: grid(48, 16, 13, 9).flatMap(([x, y], i): Dot[] => {
      const c = i % 13;
      const r = Math.floor(i / 13);
      const inGap = c >= 5 && c <= 8 && r >= 2 && r <= 6;
      if (inGap) return c === 6 && r === 4 ? [[x + 6, y, "hl"]] : [];
      return [[x, y, (c + r) % 3 === 0 ? "off" : "on"]];
    }),
  }),
  // An eye that is not there yet: rings of attention around a centre no one watches.
  rings: () => ({ dots: [...ring(120, 65, 54, "off"), ...ring(120, 65, 42, "off"), ...ring(120, 65, 28, "on"), ...ring(120, 65, 14, "on"), ...ring(120, 65, 0, "hl")] }),
  // A few traits fan out to many behaviours.
  fan: () => {
    const sources: [number, number][] = [
      [44, 33],
      [44, 65],
      [44, 97],
    ];
    const targets = Array.from({ length: 9 }, (_, i): [number, number] => [196, 17 + i * 12]);
    const links = sources.flatMap(([sx, sy], s) => targets.filter((_, t) => t >= s * 3 - 1 && t <= s * 3 + 3).flatMap(([tx, ty]) => dotted(sx, sy, tx, ty, 11)));
    return {
      dots: [...links, ...targets.map(([x, y], i): Dot => [x, y, i === 6 ? "hl" : "on"]), ...sources.map(([x, y]): Dot => [x, y, "on"])],
    };
  },
  // Traits have to be found: a lens over the field.
  lens: () => ({
    dots: grid(30, 16, 16, 9).map(([x, y]): Dot => {
      const d = Math.hypot(x - 104, y - 58);
      if (d < 6) return [x, y, "hl"];
      return [x, y, d < 30 ? "on" : "off"];
    }),
    extra: "lens",
  }),
  // Measurement: columns of dots rising, with the ones past a line marked.
  bars: () => {
    const heights = [1, 2, 2, 3, 4, 5, 7, 8];
    const line = 118 - 5 * 11;
    const cols = heights.flatMap((h, i) => Array.from({ length: h }, (_, k): Dot => [40 + i * 23, 118 - k * 11, 118 - k * 11 < line ? "hl" : "on"]));
    const rule = Array.from({ length: 26 }, (_, i): Dot => [30 + i * 7.4, line + 5, "off"]);
    return { dots: [...rule, ...cols] };
  },
  // Validation: measurements line up, and a held-out case is checked against the line.
  scatter: () => {
    const jitter = [4, -6, 2, -3, 7, -5, 1, 5, -4, 3, -7, 6, -2, 4, -5];
    const pts = jitter.map((j, i): Dot => {
      const x = 34 + i * 10;
      return [x, 108 - (x - 30) * 0.48 + j, "on"];
    });
    const fit = Array.from({ length: 24 }, (_, i): Dot => {
      const x = 30 + i * 8.4;
      return [x, 108 - (x - 30) * 0.48, "off"];
    });
    return { dots: [...fit, ...pts, [200, 108 - 170 * 0.48 + 2, "hl"]] };
  },
  // Stress-testing: a steady line that swings wider under pressure.
  wave: () => {
    const base = Array.from({ length: 27 }, (_, i): Dot => [24 + i * 7.4, 65, "off"]);
    const wave = Array.from({ length: 25 }, (_, i): Dot => {
      const x = 24 + i * 8;
      const amp = 4 + (i / 24) ** 1.6 * 44;
      return [x, 65 + amp * Math.sin(i * 0.75), i === 24 ? "hl" : "on"];
    });
    return { dots: [...base, ...wave] };
  },
  // Specification audits: everything inside the frame, one point on its edge.
  frame: () => ({ dots: [...grid(66, 30, 9, 6).map(([x, y]): Dot => [x, y, "off"]), [176, 65, "hl"]], extra: "frame" }),
  // Developers: scattered behaviour drawn into a target.
  converge: () => {
    const loose: Dot[] = [
      [28, 30, "off"],
      [40, 92, "off"],
      [56, 54, "off"],
      [34, 66, "off"],
      [62, 104, "off"],
      [70, 24, "off"],
    ];
    const trail = [...dotted(70, 24, 140, 58, 10), ...dotted(62, 104, 140, 74, 10)];
    return { dots: [...loose, ...trail, ...ring(170, 65, 34, "on"), ...ring(170, 65, 22, "on"), ...ring(170, 65, 10, "on"), [170, 65, "hl"]] };
  },
  // Evaluators: a checklist, one item still open.
  list: () => ({
    dots: [0, 1, 2, 3].flatMap((r): Dot[] => [
      [54, 26 + r * 26, r === 3 ? "hl" : "on"],
      ...Array.from({ length: 10 - (r % 2) * 3 }, (_, k): Dot => [76 + k * 11, 26 + r * 26, "off"]),
    ]),
  }),
  // Policymakers and the public: a crowd, and the comparison it can see.
  crowd: () => ({
    dots: grid(30, 16, 16, 9).map(([x, y], i): Dot => {
      const c = i % 16;
      const r = Math.floor(i / 16);
      const bar = c === 6 ? 4 : c === 8 ? 6 : c === 10 ? 3 : 0;
      if (bar && r >= 9 - bar) return [x, y, c === 8 && r === 3 ? "hl" : "on"];
      return [x, y, "off"];
    }),
  }),
};

export type DotArtName = keyof typeof ART;

const R = { off: 2.6, on: 3.4, hl: 4.2 };

export function DotArt({ name }: { name: DotArtName }) {
  const { dots, extra } = ART[name]();
  return (
    <svg className="dot-art" viewBox="0 0 240 130" aria-hidden="true" focusable="false">
      {extra === "frame" && <rect x="50" y="16" width="126" height="98" rx="10" fill="none" className="dot-line" strokeWidth="2.6" />}
      {dots.map(([x, y, kind], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={R[kind]} className={`dot-${kind}`} />
      ))}
      {dots
        .filter(([, , kind]) => kind === "hl")
        .map(([x, y], i) => (
          <circle key={`k${i}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={R.hl + 1.6} className="dot-key" />
        ))}
      {extra === "lens" && (
        <>
          <circle cx="104" cy="58" r="33" fill="none" className="dot-line" strokeWidth="2.6" />
          <line x1="127" y1="82" x2="146" y2="102" className="dot-line" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
