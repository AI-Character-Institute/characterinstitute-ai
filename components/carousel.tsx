"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { DotArt, type DotArtName } from "./dot-art";

/** A slide, with an optional dot illustration above its text. */
export type Slide = { part: string; title: string; body: string; art?: DotArtName };

/** Each part of the argument prints its pictures on its own ground, so the parts read as chapters. */
const TONES = ["--p-straw", "--p-celadon", "--p-sky", "--p-shell", "--p-blush"];

/**
 * A long argument as slides read left to right. The track scrolls natively, so it swipes on a
 * phone and scrolls with a trackpad, and snaps one slide at a time. Tabs jump to the first
 * slide of each part, and the counter shows where the reader is.
 */
export function Carousel({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const parts = slides.map((s) => s.part).filter((p, i, all) => all.indexOf(p) === i);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const items = Array.from(el.children) as HTMLElement[];
      const left = el.getBoundingClientRect().left;
      let best = 0;
      let gap = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.getBoundingClientRect().left - left);
        if (d < gap) [gap, best] = [d, i];
      });
      // At the far end the last slides cannot reach the left edge, so count the last one as reached.
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) best = items.length - 1;
      setAt(best);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const item = el?.children[Math.max(0, Math.min(slides.length - 1, i))] as HTMLElement | undefined;
    if (!el || !item) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: item.offsetLeft - el.offsetLeft, behavior: smooth ? "smooth" : "auto" });
  };

  const part = slides[at].part;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="carousel-bar">
        <div className="carousel-parts">
          {parts.map((p) => (
            <button key={p} type="button" aria-pressed={p === part} onClick={() => go(slides.findIndex((s) => s.part === p))}>
              {p}
            </button>
          ))}
        </div>
        <div className="carousel-nav">
          <span className="carousel-count" aria-live="polite">
            {pad(at + 1)} / {pad(slides.length)}
          </span>
          <button type="button" aria-label="Previous" disabled={at === 0} onClick={() => go(at - 1)}>
            <span aria-hidden="true">&larr;</span>
          </button>
          <button type="button" aria-label="Next" disabled={at === slides.length - 1} onClick={() => go(at + 1)}>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>
      <ol className="carousel-track" ref={track} tabIndex={0}>
        {slides.map((s, i) => (
          <li
            key={s.title}
            className="carousel-slide"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            data-active={i === at || undefined}
            style={{ "--tone": `var(${TONES[parts.indexOf(s.part) % TONES.length]})` } as CSSProperties}
          >
            {s.art && (
              <span className="art-panel" aria-hidden="true">
                <DotArt name={s.art} />
              </span>
            )}
            <p className="carousel-kicker">
              {s.part}
              <span>{pad(i + 1)}</span>
            </p>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
      <div className="carousel-progress" aria-hidden="true">
        <i style={{ width: `${((at + 1) / slides.length) * 100}%` }} />
      </div>
    </div>
  );
}
