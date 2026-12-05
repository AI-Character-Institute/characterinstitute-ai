import type { CSSProperties } from "react";
import outlines from "@/data/portraits.json";
import { COLORWAYS } from "@/lib/glyphs";
import type { Person } from "@/lib/content";

const OUTLINES = outlines as Record<string, string>;

/**
 * A portrait, printed like a tile: a pigment ground, the photograph in ink, and a keyline of
 * the silhouette sitting slightly out of register.  Without a photograph the tile carries a
 * figure drawn the same way, a fill and a keyline.
 */
export function Portrait({ person, photo = true }: { person: Pick<Person, "slug" | "name" | "way">; photo?: boolean }) {
  if (!photo) {
    return (
      <span className="portrait is-figure" style={{ "--ground": COLORWAYS[person.way].ground } as CSSProperties} role="img" aria-label={person.name}>
        <svg viewBox="0 0 480 480" aria-hidden="true" focusable="false">
          <g className="portrait-fill">
            <circle cx="240" cy="196" r="78" />
            <path d="M92 480 C92 366 156 302 240 302 C324 302 388 366 388 480 Z" />
          </g>
        </svg>
        <svg className="portrait-key" viewBox="0 0 480 480" aria-hidden="true" focusable="false">
          <g fill="none" stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
            <circle cx="240" cy="196" r="78" vectorEffect="non-scaling-stroke" />
            <path d="M92 480 C92 366 156 302 240 302 C324 302 388 366 388 480" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </span>
    );
  }
  return (
    <span className="portrait" style={{ "--ground": COLORWAYS[person.way].ground } as CSSProperties}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/team/${person.slug}.webp`} alt={`Portrait of ${person.name}`} width={480} height={480} loading="lazy" decoding="async" />
      {OUTLINES[person.slug] && (
        <svg className="portrait-key" viewBox="0 0 480 480" aria-hidden="true" focusable="false">
          <path d={OUTLINES[person.slug]} fill="none" stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}
