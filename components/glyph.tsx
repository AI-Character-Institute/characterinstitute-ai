import type { CSSProperties } from "react";
import { COLORWAYS, type ColorwayName } from "@/lib/glyphs";

/**
 * One value, drawn as its picture (scripts/art/STYLE.md) on a clear ground, or with `block` on a
 * square of its colorway's pigment.
 */
export function Glyph({
  id,
  way,
  block,
  className,
  style,
}: {
  id: string;
  way?: ColorwayName;
  /** Set the piece on a square of its colorway's pigment, as in the case on the home page. */
  block?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  if (block && way) {
    const ground = { "--ground": COLORWAYS[way].ground, ...style } as CSSProperties;
    return (
      <span className={className ? `glyph glyph-block ${className}` : "glyph glyph-block"} style={ground} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/art/values/${id}.webp`} alt="" width={512} height={512} loading="lazy" decoding="async" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/art/values/${id}.webp`} alt="" width={512} height={512} loading="lazy" decoding="async" className={className ? `glyph glyph-art ${className}` : "glyph glyph-art"} style={style} aria-hidden="true" />
  );
}

/** An empty compartment: a keyline with nothing printed in it yet. */
export function EmptyTile({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className ? `glyph ${className}` : "glyph"} aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="47" height="47" fill="none" stroke="var(--rule)" strokeWidth="1" strokeDasharray="2 2.6" />
    </svg>
  );
}
