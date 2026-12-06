import type { CSSProperties } from "react";
import Link from "next/link";
import { CASE_ORDER, value } from "@/lib/values";
import { EmptyTile, Glyph } from "./glyph";

// Where each tile starts before it settles into the case. Fixed, so the page
// renders the same on every build.
function scatter(i: number) {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.1273;
  const fx = a - Math.floor(a);
  const fy = b - Math.floor(b);
  return { "--dx": `${Math.round((fx - 0.5) * 140)}px`, "--dy": `${Math.round((fy - 0.5) * 120)}px`, "--rot": `${Math.round((fx - 0.5) * 28)}deg`, "--i": i };
}

/** The piece that takes the top-left corner of the case at four times the size. */
const FEATURE = "sarcasm";

/**
 * Which column a tile lands in on the seven-column case. The feature fills the first two
 * columns of the first two rows, so those rows hold five more tiles each, then seven a row.
 */
function column(k: number) {
  return k < 10 ? 2 + (k % 5) : (k - 10) % 7;
}

/** The case: every value in the library as one tile, the feature at four times the size. Some compartments are still empty. */
export function Case() {
  const order = [FEATURE, ...CASE_ORDER.filter((id) => id !== FEATURE)];
  return (
    <ul className="case" aria-label="Values in the library">
      {order.map((id, i) => {
        const v = value(id);
        const cls = id === FEATURE ? "case-feature" : column(i - 1) >= 4 ? "opens-left" : undefined;
        return (
          <li key={id} className={cls} style={scatter(i) as CSSProperties}>
            <Link className="tile" href={`/values/#${id}`}>
              <Glyph id={id} way={v.way} block />
              <span className="tile-label">{v.label}</span>
            </Link>
          </li>
        );
      })}
      {/* Five fill the seven-column case to a full rectangle; the six-column case needs none. */}
      {[0, 1, 2, 3, 4].map((n) => (
        <li key={n} className="case-empty" aria-hidden="true" style={scatter(CASE_ORDER.length + n) as CSSProperties}>
          <EmptyTile />
        </li>
      ))}
    </ul>
  );
}
