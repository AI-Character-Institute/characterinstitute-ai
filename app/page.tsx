import Link from "next/link";
import type { CSSProperties } from "react";
import { WhyMark } from "@/components/why-mark";
import { Case } from "@/components/case";
import { Matrix, MatrixLegend } from "@/components/charts/matrix";
import { Leaderboard } from "@/components/explorer/leaderboard";
import { Trend } from "@/components/explorer/trend";
import { Ext } from "@/components/ext";
import { Figure } from "@/components/figure";
import { Portrait } from "@/components/portrait";
import { ScrollRow } from "@/components/scroll-row";
import { StrandIcon } from "@/components/strand-icon";
import { ValueTile } from "@/components/value-tile";
import { AFFILIATES, APPROACH, CONTACT_EMAIL, IMPACT, ORG, TEAM, WORK } from "@/lib/content";
import { hasPhoto } from "@/lib/photos";
import { COUNTS, PANELS, boardsFor } from "@/lib/results";
import { VALUES, value } from "@/lib/values";

/** Lines taken from three constitutions in the library, to show what a written set of values looks like. */
const PASSAGES: [string, number][] = [
  ["kindness", 3],
  ["taoism", 4],
  ["lockean-rights", 0],
];

/** The home rows read left to right: co-founders in this order, then everyone else by name. */
const FOUNDER_ORDER = ["lionel-levine", "sergei-smirnov", "jinzhou-wu", "avani-gupta"];
const FOUNDERS = FOUNDER_ORDER.map((slug) => TEAM.find((p) => p.slug === slug)!).filter(Boolean);
const BY_NAME = [...AFFILIATES].sort((a, b) => a.name.localeCompare(b.name));

export default function Home() {
  const info = Object.fromEntries(VALUES.filter((v) => boardsFor(v.id).length > 0).map((v) => [v.id, { label: v.label, summary: v.summary, way: v.way, risk: v.group === "risk" }]));
  const panel = PANELS.findLast((p) => p.status === "final") ?? PANELS[PANELS.length - 1];
  return (
    <main className="home">
      <section className="hero wrap">
        <div className="hero-top">
          <div className="hero-text">
            <h1 className="display">
              {/* ORG.descriptor, with its subject marked. */}
              Independent evaluation of <mark className="hl">AI character</mark>
            </h1>
            <p className="lead wide-only">{ORG.statement.join(" ")}</p>
            <p className="lead narrow-only">{ORG.statement[0]}</p>
          </div>
          <div className="hero-case">
            <Case />
            <p className="note">
              The {VALUES.length} written sets of values in our library, from single traits to whole traditions. Select a
              tile to read one.
            </p>
          </div>
        </div>
        <ul className="stats" aria-label="What we have measured">
          {[
            { n: COUNTS.panelModels, label: "frontier models", href: "/results/#leaderboard" },
            { n: COUNTS.values, label: `of ${VALUES.length} constitutions scored`, href: "/values/" },
            { n: COUNTS.historyModels, label: "releases tracked", href: "/results/#across-releases" },
            { n: COUNTS.labs, label: "lab reports", href: "/reports/" },
          ].map((s) => (
            <li key={s.label}>
              <Link href={s.href}>
                <strong>{s.n}</strong>
                <span>{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="band wrap why" aria-labelledby="why">
        <div className="why-panel">
          <figure className="why-mark">
            <WhyMark />
          </figure>
          <div className="why-body">
            <h2 id="why">Why we measure character</h2>
            <p className="why-line">
              Where no evaluation has looked, a model falls back on its character, the values and priorities it brings
              to every choice. Measuring them across models and releases shows what a model is disposed to do before the
              case that matters arrives. How well the first predicts the second is what we test.
            </p>
            <p className="more">
              <Link href="/about/#case">Read our case</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band wrap home-results" aria-labelledby="results">
        <h2 id="results">Results</h2>
        <Figure title="Leaderboard by constitution">
          <Leaderboard values={info} more={{ href: "/results/#leaderboard", label: "Full leaderboard" }} />
        </Figure>
        <Figure title="Kindness across two years of releases">
          <Trend compact />
        </Figure>
        <Figure title={`Scores across constitutions, ${panel.title}`} className="wide-only">
          <Matrix panel={panel} />
          <MatrixLegend />
        </Figure>
        <p className="more">
          <Link href="/results/">All results</Link>
        </p>
      </section>

      <section className="band wrap pair">
        <div className="pair-col" aria-labelledby="approach" role="region">
          <h2 id="approach">Approach</h2>
          <ol className="ledger">
            {APPROACH.map((a) => (
              <li key={a.id}>
                <h3>
                  <StrandIcon id={a.id} />
                  {a.term}
                </h3>
                <p className="ledger-gloss">{a.gloss}</p>
                <p className="status" data-status={a.status}>
                  {a.statusLabel}
                </p>
              </li>
            ))}
          </ol>
        </div>
        <div className="pair-col" aria-labelledby="impact" role="region">
          <h2 id="impact">Path to impact</h2>
          <ul className="impact">
            {IMPACT.map((item) => (
              <li key={item.audience}>
                <h3>{item.audience}</h3>
                <p>{item.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band wrap" aria-labelledby="written">
        <h2 id="written">Written values</h2>
        <ul className="passages">
          {PASSAGES.map(([id, i]) => {
            const v = value(id);
            const line = v.criteria[i].replace(/\.$/, "");
            return (
              <li key={id}>
                <ValueTile id={id} size={56} />
                <blockquote>
                  <p>{line}.</p>
                </blockquote>
                <p className="passage-source">
                  <Link href={`/values/#${id}`}>{v.label}</Link>, criterion {i + 1} of {v.criteria.length}
                </p>
              </li>
            );
          })}
        </ul>
        <p className="more">
          <Link href="/values/">All {VALUES.length} constitutions</Link>
        </p>
      </section>

      <section className="band wrap" aria-labelledby="team">
        <h2 id="team">Team</h2>
        <ScrollRow label="Team" className="people is-compact is-rows" style={{ "--cols": Math.ceil((FOUNDERS.length + BY_NAME.length) / 2) } as CSSProperties}>
          {FOUNDERS.map((person) => (
            <li key={person.slug}>
              <Ext href={person.href} className="person-link">
                <Portrait person={person} />
                <span className="person-name">{person.name}</span>
              </Ext>
              <span className="person-role">{person.role}</span>
              <span className="person-role person-aff">{person.affiliation}</span>
            </li>
          ))}
          {BY_NAME.map((a) => (
            <li key={a.slug}>
              {a.href ? (
                <Ext href={a.href} className="person-link">
                  <Portrait person={a} photo={hasPhoto(a.slug)} />
                  <span className="person-name">{a.name}</span>
                </Ext>
              ) : (
                <div className="person-link">
                  <Portrait person={a} photo={hasPhoto(a.slug)} />
                  <span className="person-name">{a.name}</span>
                </div>
              )}
              <span className="person-role">{a.role ?? "Affiliate"}</span>
            </li>
          ))}
        </ScrollRow>
        <p className="more">
          <Link href="/about/">About the Institute</Link>
        </p>
      </section>

      <section className="band wrap split" aria-labelledby="foundations">
        <h2 id="foundations">Research foundations</h2>
        <ul className="work">
          {WORK.filter((w) => w.foundation).map((w) => (
            <li key={w.title}>
              <h3>
                <Ext href={w.href}>{w.title}</Ext>
              </h3>
              <p className="tags work-context">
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
            </li>
          ))}
        </ul>
      </section>

      <section className="band wrap split is-last" aria-labelledby="contact">
        <h2 id="contact">Contact</h2>
        <p className="contact-mail">
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
      </section>
    </main>
  );
}
