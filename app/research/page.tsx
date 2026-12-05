import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { DotArt, type DotArtName } from "@/components/dot-art";
import { Ext } from "@/components/ext";
import { SOURCES, WORK } from "@/lib/content";

export const metadata: Metadata = {
  title: "Research",
  description: "The research behind the AI Character Institute's measurements, and the team's publications.",
};

/** Each publication gets a printed panel: a pigment ground and a dot diagram of its idea. */
const PANELS: [DotArtName, string][] = [
  ["rings", "--p-sky"],
  ["fan", "--p-celadon"],
  ["crowd", "--p-straw"],
  ["threats", "--p-shell"],
  ["scatter", "--p-blush"],
  ["wave", "--p-sky"],
  ["bars", "--p-celadon"],
];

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
    art: "constitution-notebook",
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

        <section id="publications" aria-labelledby="h-publications">
          <h2 id="h-publications">Team publications</h2>
          <ul className="cards" data-count={2}>
            {WORK.map((w, i) => (
              <li key={w.title} className="card" style={{ "--tone": `var(${PANELS[i % PANELS.length][1]})` } as CSSProperties}>
                <span className="art-panel" aria-hidden="true">
                  <DotArt name={PANELS[i % PANELS.length][0]} />
                </span>
                <h3>
                  <Ext href={w.href}>{w.title}</Ext>
                </h3>
                <p className="tags">
                  {w.by.map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                  {w.venue?.map((t) => (
                    <span key={t} className="tag is-venue">
                      {t}
                    </span>
                  ))}
                </p>
                <p>{w.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
