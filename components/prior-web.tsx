"use client";

import { useState } from "react";
import type { LinkItem, WorkItem } from "@/lib/content";

/** A team member as a node of the web: their page, their tint and whether a portrait exists. */
export type WebPerson = { name: string; slug: string; ground: string; photo: boolean };

const C = 400; // centre of the web
const R_WORK = 300; // the ring the publications sit on
const R_PEOPLE = 178; // the ring the people sit on
const LH = 27; // line height of the publication labels
const THREADS = [48, 92, 136, 182, 228, 274, 322, 352]; // the spiral threads, as rings between the spokes

const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (deg: number, r: number): [number, number] => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))];

/** The mean of some angles, taken around the circle. */
const meanAngle = (degs: number[]) =>
  (Math.atan2(
    degs.reduce((s, d) => s + Math.sin(rad(d)), 0),
    degs.reduce((s, d) => s + Math.cos(rad(d)), 0),
  ) *
    180) /
  Math.PI;

/** Splits a title into lines of about `max` characters, for labels in the SVG. */
function wrap(text: string, max = 24): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Prior work drawn as a spider web. Each publication sits at the end of a spoke, each team member
 * nearer the centre, and a thread joins every author to their work. Choosing a publication lights
 * its threads and opens it in the panel beside the web; choosing a person opens their page.
 */
export function PriorWeb({ work, people }: { work: WorkItem[]; people: Record<string, WebPerson> }) {
  const [sel, setSel] = useState(0);
  const [hot, setHot] = useState<{ paper?: number; person?: string } | null>(null);

  const n = work.length;
  const angle = (i: number) => -90 + (i * 360) / n;
  const papers = work.map((w, i) => ({ w, i, deg: angle(i), xy: at(angle(i), R_WORK) }));
  // Three spokes to each gap between publications, so the silk reads as a web rather than a chart.
  const spokes = Array.from({ length: n * 3 }, (_, k) => -90 + (k * 360) / (n * 3));

  // People sit at the mean angle of their work; anyone too close to the last is moved further out.
  const authors = [...new Set(work.flatMap((w) => w.by.filter((t) => people[t])))]
    .map((name) => {
      const mine = papers.filter((p) => p.w.by.includes(name));
      return { ...people[name], label: name, deg: meanAngle(mine.map((p) => p.deg)), works: mine.map((p) => p.i) };
    })
    .sort((a, b) => a.deg - b.deg);
  // Push neighbours apart until no two sit closer than GAP degrees.
  const GAP = 46;
  const degs = authors.map((a) => a.deg);
  for (let pass = 0; pass < 60; pass++)
    for (let k = 0; k < degs.length; k++) {
      const j = (k + 1) % degs.length;
      if (j === 0 && degs.length < 2) break;
      let d = degs[j] - degs[k];
      if (j === 0) d += 360;
      if (d < GAP) {
        degs[k] -= (GAP - d) / 2;
        degs[j] += (GAP - d) / 2;
      }
    }
  const placed = authors.map((a, k) => ({ ...a, deg: degs[k], r: R_PEOPLE, xy: at(degs[k], R_PEOPLE) }));

  const focus = hot?.paper ?? (hot?.person ? undefined : sel);
  const lit = (paper: number, person: string) =>
    hot?.person ? hot.person === person : focus === paper;
  const paperLit = (i: number) => (hot?.person ? placed.find((p) => p.slug === hot.person)?.works.includes(i) : focus === i);
  const personLit = (p: (typeof placed)[number]) => (hot?.person ? hot.person === p.slug : p.works.includes(focus!));

  const shown = work[hot?.paper ?? sel];

  return (
    <div className="prior-web">
      <svg viewBox="-200 0 1200 850" className="web" role="group" aria-label="Prior work, with the team members who made it">
        {/* The web: spokes out to each publication, and threads that sag a little between them. */}
        <g className="web-silk" aria-hidden="true">
          {spokes.map((d) => {
            const [x, y] = at(d, THREADS[THREADS.length - 1] + 24);
            return <line key={d} x1={C} y1={C} x2={x} y2={y} />;
          })}
          {THREADS.map((r) => (
            <path
              key={r}
              d={spokes
                .map((d, k) => {
                  const next = spokes[(k + 1) % spokes.length] + (k === spokes.length - 1 ? 360 : 0);
                  const [x1, y1] = at(d, r);
                  const [x2, y2] = at(next, r);
                  const [cx, cy] = at((d + next) / 2, r * 0.93);
                  return `${k === 0 ? `M${x1.toFixed(1)},${y1.toFixed(1)}` : ""} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
                })
                .join(" ")}
            />
          ))}
        </g>

        {/* Authorship: a thread from each person to each piece of their work. */}
        <g className="web-ties" aria-hidden="true">
          {placed.flatMap((a) =>
            a.works.map((i) => {
              const [x2, y2] = papers[i].xy;
              const [mx, my] = at((a.deg + papers[i].deg) / 2, (a.r + R_WORK) / 2 - 18);
              return (
                <path
                  key={`${a.slug}-${i}`}
                  d={`M${a.xy[0].toFixed(1)},${a.xy[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                  className={lit(i, a.slug) ? "is-lit" : undefined}
                />
              );
            }),
          )}
        </g>

        {/* The mark at the centre: a disc with its keyline out of register. */}
        <g aria-hidden="true">
          <circle cx={C} cy={C} r="15" className="web-core" />
          <circle cx={C + 5} cy={C - 5} r="15" className="web-core-key" />
        </g>

        {papers.map((p) => {
          const on = paperLit(p.i);
          const [x, y] = p.xy;
          const cos = Math.cos(rad(p.deg));
          const sin = Math.sin(rad(p.deg));
          const anchor = cos > 0.25 ? "start" : cos < -0.25 ? "end" : "middle";
          const lines = wrap(p.w.title);
          const lx = x + cos * 26;
          const ly = y + sin * 26 + (sin < -0.5 ? -(lines.length - 1) * LH - 6 : sin > 0.5 ? 20 : 8 - ((lines.length - 1) * LH) / 2);
          return (
            <g
              key={p.i}
              className={`web-work${on ? " is-lit" : ""}${sel === p.i ? " is-sel" : ""}`}
              role="button"
              tabIndex={0}
              aria-pressed={sel === p.i}
              aria-label={p.w.title}
              onClick={() => setSel(p.i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSel(p.i);
                }
              }}
              onMouseEnter={() => setHot({ paper: p.i })}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot({ paper: p.i })}
              onBlur={() => setHot(null)}
            >
              <circle cx={x} cy={y} r="34" className="web-hit" />
              {on && <circle cx={x + 4} cy={y - 4} r="11" className="web-dot-key" />}
              <circle cx={x} cy={y} r="11" className="web-dot" />
              <text x={lx} y={ly} textAnchor={anchor} className="web-label">
                {lines.map((l, k) => (
                  <tspan key={k} x={lx} dy={k === 0 ? 0 : LH}>
                    {l}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}

        {placed.map((a) => {
          const [x, y] = a.xy;
          const on = personLit(a);
          const below = Math.sin(rad(a.deg)) > -0.3;
          return (
            <a
              key={a.slug}
              href={`/team/${a.slug}/`}
              className={`web-person${on ? " is-lit" : ""}`}
              onMouseEnter={() => setHot({ person: a.slug })}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot({ person: a.slug })}
              onBlur={() => setHot(null)}
            >
              <clipPath id={`web-clip-${a.slug}`}>
                <circle cx={x} cy={y} r="31" />
              </clipPath>
              <circle cx={x} cy={y} r="31" style={{ fill: a.ground }} />
              {a.photo && (
                <image
                  href={`/team/${a.slug}.webp`}
                  x={x - 38}
                  y={y - 33}
                  width="76"
                  height="76"
                  clipPath={`url(#web-clip-${a.slug})`}
                  className="web-face"
                />
              )}
              <circle cx={x + 3} cy={y - 3} r="31" className="web-ring" />
              <text x={x} y={below ? y + 58 : y - 44} textAnchor="middle" className="web-name">
                {a.label}
              </text>
            </a>
          );
        })}
      </svg>

      <article className="web-panel" aria-live="polite">
        {shown.venue && <p className="web-venue">{shown.venue.join(", ")}</p>}
        <h3 className="web-title">
          <a href={shown.href} rel="noopener">
            {shown.title}
          </a>
        </h3>
        <p className="web-by">
          {shown.by.map((t, k) => (
            <span key={t}>
              {k > 0 && ", "}
              {people[t] ? <a href={`/team/${people[t].slug}/`}>{t}</a> : t}
            </span>
          ))}
        </p>
        <p className="web-summary">{shown.summary}</p>
        <p className="web-links">
          {shown.links.map((l: LinkItem) => (
            <a key={l.label} href={l.href} rel="noopener">
              {l.label}
            </a>
          ))}
        </p>
        <p className="web-hint">Select a thread end to read about it. A portrait opens that person&rsquo;s page.</p>
      </article>
    </div>
  );
}
