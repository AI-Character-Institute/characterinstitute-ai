import type { CSSProperties } from "react";
import outlines from "@/data/portraits.json";
import { COLORWAYS } from "@/lib/glyphs";
import type { Person } from "@/lib/content";

const OUTLINES = outlines as Record<string, string>;

/**
 * A portrait, printed like a tile: a pigment ground, the photograph in ink, and a keyline of
 * the silhouette sitting slightly out of register. Without a photograph the tile carries the
 * person's initials.
 */
export function Portrait({ person, photo = true }: { person: Pick<Person, "slug" | "name" | "way">; photo?: boolean }) {
  if (!photo) {
    const initials = person.name
      .split(/\s+/)
      .map((w) => w[0])
      .slice(0, 2)
      .join("");
    return (
      <span className="portrait is-initials" style={{ "--ground": COLORWAYS[person.way].ground } as CSSProperties} role="img" aria-label={person.name}>
        <span aria-hidden="true">{initials}</span>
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
