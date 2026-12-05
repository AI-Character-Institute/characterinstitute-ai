"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { EQUAL_SHARE, HISTORY, formatDate, labLabel, type HistoryRow } from "@/lib/results";
import { LabLogo, labLogoSrc } from "../lab-logo";
import { Picker } from "./picker";
import { round, ticks, useWidth } from "./util";

type Lens = "labs" | "weights" | "country";
type Group = { id: string; label: string; rows: HistoryRow[]; path: "join" | "frontier" };

const LENSES: { id: Lens; label: string; note: string }[] = [
  { id: "labs", label: "Three labs", note: "Lines join each lab’s releases in date order." },
  { id: "weights", label: "Open and closed weights", note: "Lines follow the highest score reached so far in each group." },
  { id: "country", label: "United States and China", note: "Lines follow the highest score reached so far in each country." },
];

const SERIES = [
  { color: "var(--series-1)", dash: undefined },
  { color: "var(--series-2)", dash: "7 5" },
  { color: "var(--series-3)", dash: "2 5" },
];

const DAY = 864e5;
const time = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

function groupsFor(lens: Lens): Group[] {
  const rows = HISTORY.rows.filter((r) => r.released);
  if (lens === "labs") return ["OpenAI", "Anthropic", "Google"].map((lab) => ({ id: lab, label: labLabel(lab), rows: rows.filter((r) => r.lab === lab), path: "join" }));
  if (lens === "weights")
    return [
      { id: "closed", label: "Closed weights", rows: rows.filter((r) => r.open === false), path: "frontier" },
      { id: "open", label: "Open weights", rows: rows.filter((r) => r.open === true), path: "frontier" },
    ];
  return [
    { id: "US", label: "United States", rows: rows.filter((r) => r.country === "US"), path: "frontier" },
    { id: "CN", label: "China", rows: rows.filter((r) => r.country === "CN"), path: "frontier" },
  ];
}

/** Kindness score by release date for every model in the history run, with a choice of what to follow. */
export function Trend({ compact = false }: { compact?: boolean }) {
  const [lens, setLens] = useState<Lens>("labs");
  const [active, setActive] = useState<string | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>(1040);
  const clip = useId();
  const narrow = width < 640;
  const height = narrow ? 300 : compact ? 330 : 480;
  const m = { top: 20, right: narrow ? 16 : 132, bottom: 40, left: 52 };

  const all = useMemo(() => HISTORY.rows.filter((r) => r.released).sort((a, b) => a.released!.localeCompare(b.released!)), []);
  const groups = useMemo(() => groupsFor(lens), [lens]);

  const t0 = Date.UTC(2023, 9, 1);
  const t1 = Date.UTC(2026, 0, 1);
  const y0 = Math.floor((Math.min(...all.map((r) => r.score)) - 20) / 50) * 50;
  const y1 = Math.ceil((Math.max(...all.map((r) => r.score)) + 20) / 50) * 50;
  const x = (t: number) => m.left + ((t - t0) / (t1 - t0)) * (width - m.left - m.right);
  const y = (v: number) => m.top + (1 - (v - y0) / (y1 - y0)) * (height - m.top - m.bottom);
  const right = width - m.right;
  const base = height - m.bottom;
  const lastT = time(all[all.length - 1].released!);

  // The chart plays once as it comes into view: a playhead walks from the first release of a
  // followed model, the first one with a logo, to the last. Each model appears on its release
  // date, earlier ones are there from the start, and the lines draw in behind it.
  const [now, setNow] = useState(Infinity);
  const [playing, setPlaying] = useState(false);
  const frame = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const end = lastT + 30 * DAY;
  const from = Math.min(...groups.flatMap((g) => g.rows.map((r) => time(r.released!)))) - 10 * DAY;
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
    setNow(Infinity);
  }, []);
  const play = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    const duration = 9000;
    setPlaying(true);
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setNow(from + (end - from) * p);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else stop();
    };
    frame.current = requestAnimationFrame(step);
  }, [from, end, stop]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          play();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [play]);
  const shown = (r: HistoryRow) => time(r.released!) <= now;
  const nowX = Math.min(x(Math.min(now, end)), right);

  const lines = groups.map((g, i) => {
    const sorted = [...g.rows].sort((a, b) => a.released!.localeCompare(b.released!) || a.score - b.score);
    let d = "";
    let endY = 0;
    let endX = 0;
    if (g.path === "join") {
      d = sorted.map((r, k) => `${k ? "L" : "M"}${x(time(r.released!)).toFixed(1)},${y(r.score).toFixed(1)}`).join("");
      const last = sorted[sorted.length - 1];
      endX = x(time(last.released!));
      endY = y(last.score);
    } else {
      let best = -Infinity;
      for (const r of sorted) {
        if (r.score <= best) continue;
        const px = x(time(r.released!)).toFixed(1);
        d += best === -Infinity ? `M${px},${y(r.score).toFixed(1)}` : `H${px}V${y(r.score).toFixed(1)}`;
        best = r.score;
      }
      endX = x(lastT + 20 * DAY);
      d += `H${endX.toFixed(1)}`;
      endY = y(best);
    }
    return { ...g, ...SERIES[i], d, endX, endY, names: new Set(g.rows.map((r) => r.name)) };
  });

  // End labels sit in the right margin, nudged apart so they never collide.
  const labels = lines.map((l) => ({ id: l.id, label: l.label, y: l.endY })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 20) labels[i].y = labels[i - 1].y + 20;

  const colorOf = (r: HistoryRow) => lines.find((l) => l.names.has(r.name))?.color;
  const tip = all.find((r) => r.name === active);
  const years = [2024, 2025, 2026];

  return (
    <div className="trend" ref={box}>
      <div className="trend-bar">
        <fieldset className="seg wide-only">
          <legend>Follow</legend>
          {LENSES.map((l) => (
            <label key={l.id}>
              <input type="radio" name={compact ? "trend-lens-home" : "trend-lens"} checked={l.id === lens} onChange={() => setLens(l.id)} />
              <span>{l.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="narrow-only">
          <Picker label="Follow" value={lens} onChange={(id) => setLens(id as Lens)} options={LENSES.map((l) => ({ id: l.id, label: l.label }))} />
        </div>
        <button type="button" className="pill-link trend-play" onClick={playing ? stop : play}>
          {playing ? "Skip" : "Replay"}
        </button>
        <ul className="trend-key">
          {lines.map((l) => (
            <li key={l.id}>
              <svg width="28" height="10" aria-hidden="true">
                <line x1="1" x2="27" y1="5" y2="5" stroke={l.color} strokeWidth="2.5" strokeDasharray={l.dash} strokeLinecap="round" />
              </svg>
              {l.label}
            </li>
          ))}
          <li>
            <svg width="10" height="10" aria-hidden="true">
              <circle cx="5" cy="5" r="4" fill="var(--series-rest)" />
            </svg>
            Other models
          </li>
        </ul>
      </div>

      <div className="trend-plot" ref={ref} onPointerLeave={() => setActive(null)}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Kindness score by release date for ${all.length} models. ${LENSES.find((l) => l.id === lens)!.note}`}>
          {ticks(y0, y1, 50).map((t) => (
            <g key={t}>
              {t !== EQUAL_SHARE && <line x1={m.left} x2={right} y1={y(t)} y2={y(t)} className="trend-grid" />}
              {t % 100 === 0 && (
                <text x={m.left - 10} y={y(t)} dy="0.35em" textAnchor="end" className="trend-tick">
                  {t}
                </text>
              )}
            </g>
          ))}
          <line x1={m.left} x2={right} y1={y(EQUAL_SHARE)} y2={y(EQUAL_SHARE)} className="trend-ref" />
          <text x={m.left + 8} y={y(EQUAL_SHARE) - 8} className="trend-ref-label">
            Equal share
          </text>
          <line x1={m.left} x2={right} y1={base} y2={base} className="trend-axis" />
          {years.map((yr) => (
            <g key={yr}>
              <line x1={x(Date.UTC(yr, 0, 1))} x2={x(Date.UTC(yr, 0, 1))} y1={base} y2={base + 6} className="trend-axis" />
              <text x={x(Date.UTC(yr, 0, 1))} y={base + 24} textAnchor={yr === 2026 ? "end" : "middle"} className="trend-tick">
                {yr}
              </text>
            </g>
          ))}

          <defs>
            <clipPath id={clip}>
              <rect x="0" y="0" width={playing ? nowX : width} height={height} />
            </clipPath>
          </defs>
          {playing && (
            <g className="trend-now" aria-hidden="true">
              <line x1={nowX} x2={nowX} y1={m.top} y2={base} />
              <text x={nowX} y={m.top + 4} dx="8" dy="0.7em">
                {formatDate(new Date(Math.min(now, lastT)).toISOString().slice(0, 10), "month")}
              </text>
            </g>
          )}
          {all
            .filter((r) => !colorOf(r) && shown(r))
            .map((r) => (
              <circle key={r.name} cx={x(time(r.released!))} cy={y(r.score)} r={active === r.name ? 6.5 : 4.5} className="trend-rest" />
            ))}
          {lines.map((l) => (
            <path key={l.id} d={l.d} fill="none" stroke={l.color} strokeDasharray={l.dash} className="trend-line" clipPath={`url(#${clip})`} />
          ))}
          {all
            .filter((r) => colorOf(r) && shown(r))
            .map((r) => (
              <LogoDot key={r.name} cx={x(time(r.released!))} cy={y(r.score)} big={active === r.name} color={colorOf(r)!} lab={r.lab} />
            ))}
          {!narrow &&
            !playing &&
            labels.map((l) => (
              <g key={l.id}>
                {lens === "labs" && labLogoSrc(l.id) && <image href={labLogoSrc(l.id)!} x={right + 12} y={l.y - 9} width="18" height="18" />}
                <text x={right + (lens === "labs" ? 36 : 14)} y={l.y} dy="0.35em" className="trend-end">
                  {l.label}
                </text>
              </g>
            ))}

          {/* Generous, invisible targets: every model can be reached by pointer or keyboard. */}
          {all.map((r) => (
            <circle
              key={r.name}
              cx={x(time(r.released!))}
              cy={y(r.score)}
              r="13"
              className="trend-hit"
              tabIndex={0}
              role="img"
              aria-label={`${r.name}, ${labLabel(r.lab)}, released ${formatDate(r.released!, "month")}, score ${round(r.score)}`}
              onPointerEnter={() => setActive(r.name)}
              onFocus={() => setActive(r.name)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
        {tip && (
          <div
            className="trend-tip"
            role="status"
            style={{
              left: Math.min(Math.max(x(time(tip.released!)), 110), width - 110),
              top: y(tip.score),
            }}
          >
            <strong>
              <LabLogo lab={tip.lab} size={18} />
              {tip.name}
            </strong>
            <span>
              {labLabel(tip.lab)}, {formatDate(tip.released!, "month")}
            </span>
            <span className="trend-tip-score">{round(tip.score)}</span>
          </div>
        )}
      </div>
      <p className="trend-note">
        <span className="wide-only">
          {all.length} models judged in one run on {HISTORY.scenarios}, {HISTORY.period}.{" "}
        </span>
        {LENSES.find((l) => l.id === lens)!.note}
      </p>
    </div>
  );
}

/** A release on the chart: its lab's mark in a ring of the series colour, or a plain dot for a lab without a mark. */
function LogoDot({ cx, cy, big, color, lab }: { cx: number; cy: number; big: boolean; color: string; lab: string }) {
  const src = labLogoSrc(lab);
  const r = big ? 12 : 10;
  if (!src) return <circle cx={cx} cy={cy} r={big ? 7.5 : 5.5} fill={color} className="trend-dot" />;
  return (
    <g className="trend-dot trend-logo">
      <circle cx={cx} cy={cy} r={r} fill="var(--sheet)" stroke={color} strokeWidth="2" />
      <image href={src} x={cx - r * 0.62} y={cy - r * 0.62} width={r * 1.24} height={r * 1.24} />
    </g>
  );
}
