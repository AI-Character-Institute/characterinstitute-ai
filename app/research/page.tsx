import type { Metadata } from "next";
import Link from "next/link";
import { Ext } from "@/components/ext";
import { PriorWeb, type WebPerson } from "@/components/prior-web";
import { COLORWAYS } from "@/lib/glyphs";
import { hasPhoto } from "@/lib/photos";
import { AFFILIATES, SOURCES, TEAM, WORK } from "@/lib/content";

/** Team members among a publication's authors, by name, so their names open their pages. */
const MEMBER: Record<string, string> = Object.fromEntries([...TEAM, ...AFFILIATES].map((p) => [p.name, p.slug]));
MEMBER["Lionel Levine's lab"] = "lionel-levine";

/** The same people as nodes of the web: their page, their tint and their portrait. */
const WEB_PEOPLE: Record<string, WebPerson> = Object.fromEntries(
  Object.entries(MEMBER).map(([name, slug]) => {
    const p = [...TEAM, ...AFFILIATES].find((x) => x.slug === slug)!;
    return [name, { name, slug, ground: COLORWAYS[p.way].ground, photo: hasPhoto(slug) }];
  }),
);

export const metadata: Metadata = {
  title: "Research",
  description: "The research behind the AI Character Institute's measurements, and the prior work it builds on.",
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
          <PriorWeb work={WORK} people={WEB_PEOPLE} />
          <ol className="pubs">
            {WORK.map((w) => (
              <li key={w.title} className="pub">
                <h3 className="pub-title">
                  <Ext href={w.href}>{w.title}</Ext>
                </h3>
                <p className="pub-by">
                  {w.by.map((t, i) => (
                    <span key={t}>
                      {i > 0 && ", "}
                      {MEMBER[t] ? <Link href={`/team/${MEMBER[t]}/`}>{t}</Link> : t}
                    </span>
                  ))}
                </p>
                {w.venue && <p className="pub-venue">{w.venue.join(", ")}</p>}
                <p className="pub-summary">{w.summary}</p>
                <p className="pub-links">
                  {w.links.map((l) => (
                    <Ext key={l.label} href={l.href}>
                      {l.label}
                    </Ext>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
