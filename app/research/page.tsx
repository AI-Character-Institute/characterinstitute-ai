import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Ext } from "@/components/ext";
import { ScrollRow } from "@/components/scroll-row";
import { COLORWAYS } from "@/lib/glyphs";
import { AFFILIATES, SOURCES, TEAM, WORK } from "@/lib/content";

/** Team members among a publication's authors, by name, so their names open their pages. */
const MEMBER: Record<string, string> = Object.fromEntries([...TEAM, ...AFFILIATES].map((p) => [p.name, p.slug]));
MEMBER["Lionel Levine's lab"] = "lionel-levine";

/** Team members among the authors, with the tint behind their small portrait. */
const WEB_PEOPLE: Record<string, { slug: string; ground: string }> = Object.fromEntries(
  Object.entries(MEMBER).map(([name, slug]) => {
    const p = [...TEAM, ...AFFILIATES].find((x) => x.slug === slug)!;
    return [name, { slug, ground: COLORWAYS[p.way].ground }];
  }),
);

export const metadata: Metadata = {
  title: "Research",
  description: "The research behind the AI Character Institute's measurements, and the prior work it builds on.",
};

/** Each piece of prior work has a toon picture on a tint of its own, set like the tiles of the case. */
const TINTS = ["--p-sky", "--p-celadon", "--p-straw", "--p-shell", "--p-blush"];
const WORK_ART: Record<string, string> = {
  EigenBench: "model-conversation-values",
  "Side effects of character training": "character-side-effects",
  "AI Values demo": "ai-values-demo",
  "Agentic misalignment evaluation": "agentic-misalignment",
  "Pluralistic preference alignment via sortition-weighted RLHF": "sortition-rlhf",
  "AI Deception: Risks, Dynamics, and Controls": "ai-deception",
  "Concept distillation": "concept-distillation",
};

/** The work the scores rest on, each with its ValueArena illustration. */
const FEATURED = [
  {
    title: "EigenBench",
    kicker: "A comparative behavioral measure of value alignment",
    href: SOURCES.eigenbench,
    art: "model-conversation-values",
  },
  {
    title: "ValueArena",
    kicker: "An open leaderboard of how models rank under each constitution",
    href: "https://valuearena.github.io",
    art: "valuearena-review",
  },
  {
    title: "Side effects of character training",
    kicker: "Quantifying cross-constitution drift in language models",
    href: SOURCES.sideEffects,
    art: "character-side-effects",
  },
];

export default function Research() {
  return (
    <main className="has-rail">
      <header className="page-head wrap">
        <h1>Research</h1>
        <p className="lead">
          We produce the results with <Ext href={SOURCES.eigenbench}>EigenBench</Ext>, a method developed in Lionel
          Levine&rsquo;s lab at Cornell. Models answer the same scenarios and judge one another&rsquo;s answers against a
          written constitution, and we combine those judgments into one score for each model.
        </p>
      </header>

      <div className="research wrap">
        <section id="papers" aria-labelledby="h-papers">
          <h2 id="h-papers">Research behind the scores</h2>
          <ul className="research-cards" data-count={FEATURED.length}>
            {FEATURED.map((f) => (
              <li key={f.title}>
                <a className="research-card" href={f.href} {...(f.href.startsWith("http") ? { rel: "noopener" } : {})}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/art/research/${f.art}.webp`} alt="" width={512} height={512} loading="lazy" decoding="async" />
                  <span className="research-kicker">{f.kicker}</span>
                  <strong>{f.title}</strong>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section id="prior-work" aria-labelledby="h-prior-work">
          <h2 id="h-prior-work">Prior work</h2>
          <ScrollRow label="Prior work" className="shelf">
            {WORK.map((w, i) => (
              <li key={w.title} className="shelf-item">
                <a className="shelf-tile" href={w.href} rel="noopener" style={{ "--ground": `var(${TINTS[i % TINTS.length]})` } as CSSProperties} tabIndex={-1} aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/art/research/${WORK_ART[w.title]}.webp`} alt="" width={512} height={512} loading="lazy" decoding="async" />
                </a>
                {w.venue && <p className="shelf-venue">{w.venue.join(", ")}</p>}
                <h3 className="shelf-title">
                  <Ext href={w.href}>{w.title}</Ext>
                </h3>
                <p className="shelf-summary">{w.summary}</p>
                <p className="shelf-by">
                  {w.by.filter((t) => WEB_PEOPLE[t]).map((t) => (
                    <a key={t} href={`/team/${WEB_PEOPLE[t].slug}/`} className="shelf-face" style={{ "--ground": WEB_PEOPLE[t].ground } as CSSProperties} title={t}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/team/${WEB_PEOPLE[t].slug}.webp`} alt={t} width={40} height={40} loading="lazy" decoding="async" />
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
          </ScrollRow>
        </section>
      </div>
    </main>
  );
}
