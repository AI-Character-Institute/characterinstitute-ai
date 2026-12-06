"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";

/**
 * A row that scrolls sideways when it holds more than fits, with arrows beside its heading.
 * The arrows only appear when there is somewhere to go.
 */
export function ScrollRow({
  label,
  className,
  style,
  children,
}: {
  label: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const go = (dir: number) => {
    const el = track.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <div className="scroll-row" data-start={edge.start || undefined} data-end={edge.end || undefined}>
      {!(edge.start && edge.end) && (
        <div className="carousel-nav scroll-row-nav">
          <button type="button" aria-label={`Scroll ${label} back`} disabled={edge.start} onClick={() => go(-1)}>
            <span aria-hidden="true">&larr;</span>
          </button>
          <button type="button" aria-label={`Scroll ${label} on`} disabled={edge.end} onClick={() => go(1)}>
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      )}
      <ul className={className} style={style} ref={track} aria-label={label} tabIndex={0}>
        {children}
      </ul>
    </div>
  );
}
