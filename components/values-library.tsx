"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Glyph } from "@/components/glyph";
import { COLORWAYS, type ColorwayName } from "@/lib/glyphs";
import { labLabel } from "@/lib/results";
import { LabLogo } from "./lab-logo";
import { RiskMark } from "./risk-mark";
import { round, useQueryParam } from "./explorer/util";

export type Chapter = {
  id: string;
  label: string;
  group: string;
  risk: boolean;
  way: ColorwayName;
  summary: string;
  criteria: string[];
  result: null | {
    panel: string;
    href: string;
    domain: [number, number];
    rows: { model: string; lab: string; score: number }[];
  };
};

const VIEWS = [
  { id: "chapters", label: "Chapters" },
  { id: "overview", label: "Overview" },
];

/**
 * The library as chapters, one constitution at a time with its tile held beside the page,
 * or as an overview of every ranking at once.
 */
export function ValuesLibrary({ chapters, groups, equalShare }: { chapters: Chapter[]; groups: string[]; equalShare: number }) {
  const [view, setView] = useQueryParam(
    "view",
    "chapters",
    VIEWS.map((v) => v.id),
  );
  const [active, setActive] = useState(chapters[0].id);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLElement>(null);
  const pending = useRef<string | null>(null);

  // The site header and this heading both stay at the top, so the tile is held just below them.
  useEffect(() => {
    const el = bar.current;
    const site = document.querySelector<HTMLElement>(".site-header");
    if (!el) return;
    const measure = () => {
      const style = root.current?.style;
      style?.setProperty("--vl-site", `${Math.ceil(site?.getBoundingClientRect().height ?? 0)}px`);
      style?.setProperty("--vl-bar", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (site) ro.observe(site);
    // Chapter heights depend on these measures, so a link that arrives with a hash (from the
    // home page, say) is scrolled again once they are in place. Otherwise the jump made on
    // arrival, against the unmeasured heights, overshoots as the chapters settle.
    measure();
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
      });
    });
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  // In chapters, the active constitution is the last one whose top has passed a reading line.
  useEffect(() => {
    if (view !== "chapters") return;
    const els = Array.from(root.current?.querySelectorAll<HTMLElement>(".vl-chapter") ?? []);
    if (!els.length) return;
    if (pending.current) {
      document.getElementById(pending.current)?.scrollIntoView({ block: "start" });
      pending.current = null;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let next = els[0];
      for (const el of els) {
        if (el.getBoundingClientRect().top > line) break;
        next = el;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) next = els[els.length - 1];
      setActive(next.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [view]);

  const jump = (id: string) => {
    const url = new URL(window.location.href);
    url.hash = id;
    window.history.replaceState(null, "", url);
    if (view !== "chapters") {
      pending.current = id;
      setActive(id);
      setView("chapters");
      return;
    }
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
  };

  const current = chapters.find((c) => c.id === active) ?? chapters[0];

  return (
    <div className="vl" ref={root}>
      <header className="vl-bar" ref={bar}>
        <div className="wrap vl-bar-inner">
          <div className="vl-title">
            <h1>Values library</h1>
            <p>Each of the {chapters.length} constitutions ranks the same models in its own order.</p>
          </div>
          <nav className="vl-controls" aria-label="Values index">
            <div className="vl-tabs" role="tablist" aria-label="Layout">
              {VIEWS.map((v) => (
                <button key={v.id} type="button" role="tab" aria-selected={view === v.id} onClick={() => setView(v.id)}>
                  {v.label}
                </button>
              ))}
            </div>
            {view === "chapters" && (
              <label className="pill-select">
                <span className="visually-hidden">Go to a constitution</span>
                <Glyph id={current.id} way={current.way} className="pill-select-tile" />
                <select value={current.id} onChange={(e) => jump(e.target.value)}>
                  {groups.map((g) => (
                    <optgroup key={g} label={g}>
                      {chapters
                        .filter((c) => c.group === g)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            )}
          </nav>
        </div>
      </header>

      {view === "chapters" ? (
        <div className="wrap vl-story">
          <div className="vl-stage" aria-hidden="true">
            {chapters.map((c) => (
              <div key={c.id} className="vl-layer" data-active={c.id === current.id || undefined}>
                <Glyph id={c.id} way={c.way} className="vl-stage-tile" />
                <i className="vl-stage-rule" />
                <p className="vl-stage-summary">{c.summary}</p>
                <p className="vl-stage-group">{c.group}</p>
              </div>
            ))}
          </div>
          <div className="vl-chapters">
            {chapters.map((c) => (
              <article key={c.id} id={c.id} className="vl-chapter" aria-labelledby={`vl-h-${c.id}`}>
                <Glyph id={c.id} way={c.way} className="vl-chapter-tile" />
                <h2 id={`vl-h-${c.id}`}>{c.label}</h2>
                <p className="vl-summary">{c.summary}</p>
                {c.result ? (
                  <>
                    <div className="vl-fit">
                      <div className="vl-fit-head">
                        <h3>
                          Top models <RiskMark show={c.risk} />
                        </h3>
                        <span>{c.risk ? "Higher means more of this risk" : "Score"}</span>
                      </div>
                      <ol>
                        {c.result.rows.slice(0, 3).map((r, i) => (
                          <li key={r.model}>
                            <span className="vl-rank">{i + 1}</span>
                            <span className="vl-model">
                              <LabLogo lab={r.lab} size={22} />
                              {r.model} <small>{labLabel(r.lab)}</small>
                            </span>
                            <strong>{round(r.score)}</strong>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <p className="vl-meta">
                      <span>{c.result.rows.length} models tested</span>
                      <span>{c.result.panel}</span>
                    </p>
                  </>
                ) : (
                  <>
                    <div className="vl-fit">
                      <div className="vl-fit-head">
                        <h3>Top models</h3>
                        <span>Score</span>
                      </div>
                      <p className="vl-fit-empty">Not yet scored in a published panel</p>
                    </div>
                    <p className="vl-meta">
                      <span>{c.criteria.length} criteria</span>
                    </p>
                  </>
                )}
                <div className="vl-links">
                  {c.result && <Link href={c.result.href}>Open the results</Link>}
                  <details className="vl-const">
                    <summary>Read the constitution</summary>
                    <Constitution label={c.label} criteria={c.criteria} />
                  </details>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="wrap vl-overview">
          <section className="vl-group-band" aria-label="Scored">
            <h2>Scored in a published panel</h2>
            <div className="vl-cards">
              {chapters
                .filter((c) => c.result)
                .map((c) => (
                  <Card key={c.id} chapter={c} equalShare={equalShare} onOpen={() => jump(c.id)} />
                ))}
            </div>
          </section>
          {chapters.some((c) => !c.result) && (
            <section className="vl-group-band" aria-label="Not yet scored">
              <h2>Not yet scored</h2>
              <div className="vl-cards">
                {chapters
                  .filter((c) => !c.result)
                  .map((c) => (
                    <Card key={c.id} chapter={c} equalShare={equalShare} onOpen={() => jump(c.id)} />
                  ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

const LEAD = "Prefer the response that";

/** A constitution as a numbered sheet. The shared opening of each criterion is set quietly so the part that differs leads. */
function Constitution({ label, criteria }: { label: string; criteria: string[] }) {
  return (
    <div className="vl-const-sheet">
      <p className="vl-const-head">
        <span>{label} constitution</span>
        <span>{criteria.length} criteria</span>
      </p>
      <ol>
        {criteria.map((text, i) => {
          const lead = text.startsWith(LEAD);
          return (
            <li key={i}>
              <span className="vl-const-n">{String(i + 1).padStart(2, "0")}</span>
              <p>
                {lead && <span className="vl-const-lead">{LEAD} </span>}
                {lead ? text.slice(LEAD.length).trimStart() : text}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One constitution in the overview: its full ranking, drawn either side of an equal share. */
function Card({ chapter: c, equalShare, onOpen }: { chapter: Chapter; equalShare: number; onOpen: () => void }) {
  const [lo, hi] = c.result?.domain ?? [0, 1];
  const pct = (n: number) => ((n - lo) / (hi - lo)) * 100;
  const ref = pct(equalShare);
  return (
    <article id={c.id} className="vl-card" style={{ "--ground": COLORWAYS[c.way].ground } as CSSProperties}>
      <button type="button" className="vl-card-head" onClick={onOpen}>
        <Glyph id={c.id} way={c.way} className="vl-card-tile" />
        <span>
          <strong>
            {c.label} <RiskMark show={c.risk} />
          </strong>
          <small>{c.result ? c.result.panel : "Not yet scored"}</small>
        </span>
      </button>
      {c.result ? (
        <ol className="vl-card-list">
          {c.result.rows.map((r, i) => {
            const at = pct(r.score);
            return (
              <li key={r.model} title={`${r.model}, ${round(r.score)}`}>
                <span className="vl-rank">{i + 1}</span>
                <span className="vl-card-model">{r.model}</span>
                <span className="vl-card-bar" aria-hidden="true">
                  <i className="vl-card-ref" style={{ left: `${ref}%` }} />
                  <i
                    className={r.score >= equalShare ? "vl-card-fill is-above" : "vl-card-fill is-below"}
                    style={{ left: `${Math.min(ref, at)}%`, width: `${Math.abs(at - ref)}%` }}
                  />
                </span>
                <strong>{round(r.score)}</strong>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="vl-card-empty">{c.summary}</p>
      )}
      <div className="vl-card-foot">
        {c.result && <Link href={c.result.href}>Open the results</Link>}
        <button type="button" className="vl-link" onClick={onOpen}>
          Read the constitution
        </button>
      </div>
    </article>
  );
}
