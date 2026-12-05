import Link from "next/link";
import { Case } from "@/components/case";
import { Matrix, MatrixLegend } from "@/components/charts/matrix";
import { Leaderboard } from "@/components/explorer/leaderboard";
import { Trend } from "@/components/explorer/trend";
import { Ext } from "@/components/ext";
import { Figure } from "@/components/figure";
import { Portrait } from "@/components/portrait";
import { StrandIcon } from "@/components/strand-icon";
import { ValueTile } from "@/components/value-tile";
import { APPROACH, CONTACT_EMAIL, IMPACT, ORG, TEAM, WORK } from "@/lib/content";
import { COUNTS, PANELS, boardsFor } from "@/lib/results";
import { VALUES, value } from "@/lib/values";

/** Lines taken from three constitutions in the library, to show what a written set of values looks like. */
const PASSAGES: [string, number][] = [
  ["kindness", 3],
  ["taoism", 4],
  ["lockean-rights", 0],
];

export default function Home() {
  const info = Object.fromEntries(VALUES.filter((v) => boardsFor(v.id).length > 0).map((v) => [v.id, { label: v.label, summary: v.summary, way: v.way, risk: v.group === "risk" }]));
  const panel = PANELS.findLast((p) => p.status === "final") ?? PANELS[PANELS.length - 1];
  return (
    <main>
      <section className="hero wrap">
        <div className="hero-top">
          <div className="hero-text">
            <h1 className="display">{ORG.descriptor}</h1>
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
        <dl className="facts">
          <div>
            <dt>{COUNTS.panelModels}</dt>
            <dd>models</dd>
          </div>
          <div>
            <dt>{COUNTS.values}</dt>
            <dd>constitutions</dd>
          </div>
          <div>
            <dt>{COUNTS.historyModels}</dt>
            <dd>releases</dd>
          </div>
          <div>
            <dt>{COUNTS.labs}</dt>
            <dd>
              <Link href="/reports/">lab reports</Link>
            </dd>
          </div>
        </dl>
      </section>

      <section className="band wrap why" aria-labelledby="why">
        <div className="split">
          <h2 id="why">Why we measure values</h2>
          <div className="prose">
            <p className="lead">
              We believe that as AI models act with more autonomy, more of their behavior will fall in situations that
              no evaluation has checked, and that what guides a model there is its character, the values and priorities
              it falls back on. Measuring those values across models and releases shows what a model is disposed to do
              before the case that matters arrives, and whether a new release has changed it.
            </p>
            <p className="more">
              <Link href="/research/#measure">Read the method</Link>
            </p>
          </div>
        </div>
      </section>

      <section className="band wrap" aria-labelledby="results">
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

      <section className="band wrap" aria-labelledby="approach">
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
      </section>

      <section className="band wrap" aria-labelledby="impact">
        <h2 id="impact">Path to impact</h2>
        <ul className="impact">
          {IMPACT.map((item) => (
            <li key={item.audience}>
              <h3>{item.audience}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ul>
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
        <ul className="people is-compact">
          {TEAM.map((person) => (
            <li key={person.slug}>
              <Ext href={person.href} className="person-link">
                <Portrait person={person} />
                <span className="person-name">{person.name}</span>
              </Ext>
              <span className="person-role">{person.affiliation}</span>
            </li>
          ))}
        </ul>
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
              <p className="work-context">{w.context}</p>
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
