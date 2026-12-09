import type { CSSProperties } from "react";
import { Ext } from "@/components/ext";
import { AFFILIATES, TEAM, type WorkItem } from "@/lib/content";
import { COLORWAYS } from "@/lib/glyphs";

const PEOPLE = [...TEAM, ...AFFILIATES];

/** Team members among the authors, by the name the work credits, with the tint behind their small portrait. */
const AUTHORS: Record<string, { slug: string; ground: string }> = Object.fromEntries(
  PEOPLE.map((p) => [p.name, { slug: p.slug, ground: COLORWAYS[p.way].ground }]),
);
AUTHORS["Lionel Levine's lab"] = AUTHORS["Lionel Levine"];

/** The work a team member made, as credited in WORK. */
export const workBy = (slug: string, work: WorkItem[]) => work.filter((w) => w.by.some((t) => AUTHORS[t]?.slug === slug));

/**
 * Work as a plain vertical list: venue, title, one line, the small portraits of the team members
 * who made it, and its links. Used for prior work on the research page and on each person's page.
 */
export function WorkList({ work }: { work: WorkItem[] }) {
  return (
    <ol className="shelf">
      {work.map((w) => (
        <li key={w.title} className="shelf-item">
          {w.venue && <p className="shelf-venue">{w.venue.join(", ")}</p>}
          <h3 className="shelf-title">
            <Ext href={w.href}>{w.title}</Ext>
          </h3>
          <p className="shelf-summary">{w.summary}</p>
          <p className="shelf-by">
            {w.by
              .filter((t) => AUTHORS[t])
              .map((t) => (
                <a key={t} href={`/team/${AUTHORS[t].slug}/`} className="shelf-face" style={{ "--ground": AUTHORS[t].ground } as CSSProperties} title={t}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/team/${AUTHORS[t].slug}.webp`} alt={t} width={40} height={40} loading="lazy" decoding="async" />
                </a>
              ))}
            <span className="shelf-names">{w.by.join(", ")}</span>
          </p>
          <p className="shelf-links">
            {w.links.map((l) => (
              <Ext key={l.label} href={l.href}>
                {l.label}
              </Ext>
            ))}
          </p>
        </li>
      ))}
    </ol>
  );
}
