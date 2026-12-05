"use client";

import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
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

type Pt = { t: number; x: number; y: number };
type XY = [number, number];
const lerp = (a: XY, b: XY, u: number): XY => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const f = (p: XY) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/**
 * A line through the points as a run of soft S-curves: each leaves one release level and settles
 * level into the next, so the line flows rather than zigzags. Drawn only as far as `now`. The curve
 * being travelled is cut at the playhead (de Casteljau), so the line reaches each release as the
 * playhead does and connects to it, rather than being revealed behind a mask. A tail runs on level
 * after the last point. Returns the path and the point where the line currently ends.
 */
function grow(pts: Pt[], now: number, tail?: { t: number; x: number }) {
  if (!pts.length || pts[0].t > now) return { d: "", head: null as XY | null };
  let d = `M${f([pts[0].x, pts[0].y])}`;
  let head: XY = [pts[0].x, pts[0].y];
  for (let k = 0; k < pts.length - 1; k++) {
    const p = pts[k];
    const q = pts[k + 1];
    const half = (q.x - p.x) / 2;
    const P0: XY = [p.x, p.y];
    const P1: XY = [p.x + half, p.y];
    const P2: XY = [q.x - half, q.y];
    const P3: XY = [q.x, q.y];
    if (q.t <= now) {
      d += `C${f(P1)} ${f(P2)} ${f(P3)}`;
      head = P3;
      continue;
    }
    const u = q.t === p.t ? 1 : (now - p.t) / (q.t - p.t);
    const a = lerp(P0, P1, u);
    const b = lerp(P1, P2, u);
    const c = lerp(P2, P3, u);
    const m = lerp(a, b, u);
    const n = lerp(b, c, u);
    head = lerp(m, n, u);
    d += `C${f(a)} ${f(m)} ${f(head)}`;
    return { d, head };
  }
  if (tail) {
    const last = pts[pts.length - 1];
    const u = Math.min(1, Math.max(0, (now - last.t) / (tail.t - last.t)));
    head = [last.x + (tail.x - last.x) * u, last.y];
    d += `H${head[0].toFixed(1)}`;
  }
  return { d, head };
}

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
  const [focus, setFocus] = useState<string | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>(1040);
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
  // date, earlier ones are there from the start, and each line grows towards its next release
  // and joins it as the playhead arrives. The timeline below the chart can pause it and be dragged.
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
  const pause = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }, []);
  const play = useCallback(
    (at?: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(frame.current);
    const begin = at != null && at < end ? at : from;
    const start = performance.now();
    const duration = (9000 * (end - begin)) / (end - from);
    setPlaying(true);
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setNow(begin + (end - begin) * p);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else stop();
    };
    frame.current = requestAnimationFrame(step);
    },
    [from, end, stop],
  );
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
  const live = now < end;
  const nowX = Math.min(x(Math.min(now, end)), right);
  const scrub = (v: number) => {
    pause();
    setNow(v >= end ? Infinity : v);
  };

  const lines = groups.map((g, i) => {
    const sorted = [...g.rows].sort((a, b) => a.released!.localeCompare(b.released!) || a.score - b.score);
    const pt = (r: HistoryRow): Pt => ({ t: time(r.released!), x: x(time(r.released!)), y: y(r.score) });
    let pts: Pt[];
    let tail: { t: number; x: number } | undefined;
    if (g.path === "join") pts = sorted.map(pt);
    else {
      // The frontier: only releases that set a new high, held level until the next one.
      let best = -Infinity;
      pts = sorted.filter((r) => r.score > best && ((best = r.score), true)).map(pt);
      tail = { t: lastT + 20 * DAY, x: x(lastT + 20 * DAY) };
    }
    const { d, head } = grow(pts, now, tail);
    const full = grow(pts, Infinity, tail).d;
    const endY = pts[pts.length - 1].y;
    return { ...g, ...SERIES[i], d, full, head, endY, names: new Set(g.rows.map((r) => r.name)) };
  });

  // End labels sit in the right margin, nudged apart so they never collide.
  const labels = lines.map((l) => ({ id: l.id, label: l.label, y: l.endY })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 20) labels[i].y = labels[i - 1].y + 20;

  const lineOf = (r: HistoryRow) => lines.find((l) => l.names.has(r.name));
  const colorOf = (r: HistoryRow) => lineOf(r)?.color;
  // A series is brought forward by pointing at its line, its key or one of its releases.
  const lit = focus ?? (active ? (lineOf(all.find((r) => r.name === active)!)?.id ?? null) : null);
  const dim = (id?: string) => (lit && id !== lit ? " is-dim" : "");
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
        <ul className="trend-key">
          {lines.map((l) => (
            <li key={l.id} className={`trend-key-item${dim(l.id)}`} onPointerEnter={() => setFocus(l.id)} onPointerLeave={() => setFocus(null)}>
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

          {live && (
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
              <circle key={r.name} cx={x(time(r.released!))} cy={y(r.score)} r={active === r.name ? 6.5 : 4.5} className={`trend-rest${lit ? " is-dim" : ""}`} />
            ))}
          {lines.map((l) => (
            <g key={l.id} className={`trend-series${dim(l.id)}${lit === l.id ? " is-lit" : ""}`}>
              <path d={l.d} fill="none" stroke={l.color} strokeDasharray={l.dash} className="trend-line" />
              {live && l.head && <circle cx={l.head[0]} cy={l.head[1]} r="4" fill={l.color} className="trend-head" />}
              <path d={l.full} className="trend-line-hit" onPointerEnter={() => setFocus(l.id)} onPointerLeave={() => setFocus(null)} />
            </g>
          ))}
          {all
            .filter((r) => colorOf(r) && shown(r))
            .map((r) => (
              <LogoDot key={r.name} cx={x(time(r.released!))} cy={y(r.score)} big={active === r.name} color={colorOf(r)!} lab={r.lab} dim={!!dim(lineOf(r)?.id)} />
            ))}
          {!narrow &&
            !live &&
            labels.map((l) => (
              <g key={l.id} className={`trend-label${dim(l.id)}`}>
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
      <div className="trend-timeline">
        <button type="button" className="trend-toggle" onClick={() => (playing ? pause() : play(live ? now : undefined))} aria-label={playing ? "Pause" : live ? "Play" : "Replay"}>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            {playing ? <path d="M3 2v8M9 2v8" /> : live ? <path d="M3 1.5 10.5 6 3 10.5Z" /> : <path d="M10 6a4 4 0 1 1-1.2-2.85M9.5 1v2.5H7" />}
          </svg>
        </button>
        <input
          type="range"
          className="trend-scrub"
          aria-label="Timeline"
          min={from}
          max={end}
          step={DAY}
          value={Math.min(now, end)}
          aria-valuetext={formatDate(new Date(Math.min(now, lastT)).toISOString().slice(0, 10), "month")}
          onChange={(e) => scrub(Number(e.target.value))}
          style={{ "--at": `${((Math.min(now, end) - from) / (end - from)) * 100}%` } as CSSProperties}
        />
        <span className="trend-when">{formatDate(new Date(Math.min(now, lastT)).toISOString().slice(0, 10), "month")}</span>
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
function LogoDot({ cx, cy, big, color, lab, dim }: { cx: number; cy: number; big: boolean; color: string; lab: string; dim: boolean }) {
  const src = labLogoSrc(lab);
  const r = big ? 12 : 10;
  if (!src) return <circle cx={cx} cy={cy} r={big ? 7.5 : 5.5} fill={color} className={`trend-dot${dim ? " is-dim" : ""}`} />;
  return (
    <g className={`trend-dot trend-logo${dim ? " is-dim" : ""}`}>
      <circle cx={cx} cy={cy} r={r} fill="var(--sheet)" stroke={color} strokeWidth="2" />
      <image href={src} x={cx - r * 0.62} y={cy - r * 0.62} width={r * 1.24} height={r * 1.24} />
    </g>
  );
}
