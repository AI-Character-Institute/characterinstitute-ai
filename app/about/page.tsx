import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Carousel, type Slide } from "@/components/carousel";
import { Ext } from "@/components/ext";
import { Portrait } from "@/components/portrait";
import { AFFILIATES, CONTACT_EMAIL, ORG, TEAM, WORK } from "@/lib/content";

export const metadata: Metadata = {
  title: "About",
  description: ORG.boilerplate,
};

/** Whether a portrait has been added for this person yet. Checked when the site is built. */
const hasPhoto = (slug: string) => existsSync(path.join(process.cwd(), "public", "team", `${slug}.webp`));

/** The argument, read left to right: what is missing, what we expect, and how we test it. */
const CASE: Slide[] = [
  {
    part: "Problem",
    title: "Evaluations follow named threats",
    body: "Alignment evaluations today are organized around named threat models such as scheming, reward hacking, power seeking and alignment faking. Each one needs its own evaluation, and the list can only contain failures that researchers have already imagined. As models grow more capable and act with more autonomy, a larger share of their behavior will fall in situations that no existing evaluation covers.",
  },
  {
    part: "Problem",
    title: "Character could fill the gap",
    body: "Developers and outside evaluators therefore lack a principled way to form expectations about untested behavior. We think the most promising candidate for closing that gap is a model\u2019s character, by which we mean the stable propensities and value priorities that shape its choices across contexts.",
  },
  {
    part: "Hypothesis",
    title: "A few traits may explain a lot",
    body: "Our working hypothesis is that a small number of character traits account for much of how a model behaves across threat models. If that holds, measuring those traits gives evidence about how the model will act in situations no one has tested. Mazeika et al. (2025) find that model preferences become more coherent with scale. Betley et al. (2026) show that a model\u2019s values can shape its answers without the model disclosing the influence. Chiu et al. (2026) find that value priorities measured in dilemmas predict risky behavior on a separate benchmark.",
  },
  {
    part: "Hypothesis",
    title: "The traits have to be found",
    body: "The same evidence suggests that the relevant traits have to be found empirically. In the Chiu et al. results, prioritizing truthfulness was associated with lower rates of power seeking and alignment faking, while prioritizing care, a value that sounds benign, was associated with higher rates of deception. We therefore select traits by how well they predict behavior, and we expect honesty, deference to oversight and the stability of a model\u2019s values to matter more than general benevolence.",
  },
  {
    part: "Approach",
    title: "Measurement",
    body: "Our work begins with measurement, where we assemble existing character and value evaluations into one open suite and audit them for reliability across prompts, overlap with one another, and sensitivity to whether the model recognizes that it is being evaluated.",
  },
  {
    part: "Approach",
    title: "Validation",
    body: "Validation, which we see as our main contribution, asks whether character measurements predict behavior on threat models held out from the analysis and whether they add predictive power beyond model capability and developer identity. On open-weight models we also change a single trait through character training and measure the resulting change in misaligned behavior, which lets us separate causal effects from correlation.",
  },
  {
    part: "Approach",
    title: "Stress-testing",
    body: "Stress-testing addresses the fact that static evaluations describe a model at a single moment. We study how character holds up under pressure from other agents, over long-horizon tasks and across successive rounds of self-modification, which are the settings where our team\u2019s existing research is concentrated.",
  },
  {
    part: "Approach",
    title: "Specification audits",
    body: "Audits of whether a model conforms to its developer\u2019s published specification address a different question, and we regard that work as complementary to ours.",
  },
];

/** From a measurement to a change in what labs build, one step at a time. */
const CHANGE: Slide[] = [
  {
    part: "Measure",
    title: "Evaluate character",
    body: "We benchmark models in long single-agent conversations, across varied scenarios such as everyday dilemmas and clashing values, and in multi-agent simulations. Many models judge each answer and EigenTrust combines their judgments, as in EigenBench, so no single judge decides what a value means.",
  },
  {
    part: "Measure",
    title: "Predict deception from character",
    body: "Values such as honesty and epistemic humility have been linked to less deception and reward hacking. We relate each model\u2019s character to its deceptive tendencies and aim to predict deception from character evaluations alone.",
  },
  {
    part: "Publish",
    title: "Release leaderboards and reports",
    body: "We publish leaderboards and reports on the latest frontier models, so anyone can see how their character compares.",
  },
  {
    part: "Publish",
    title: "Track drift across versions",
    body: "We follow each developer\u2019s models from release to release and show where their values move.",
  },
  {
    part: "Inform",
    title: "Build public awareness",
    body: "Honesty and kindness are values the public can judge, and labs want their models seen to have them. Public comparison tells labs which traits their models lack and gives them a reason to improve.",
  },
  {
    part: "Inform",
    title: "Inform labs and policy",
    body: "The same evidence shows which traits reduce deception and other loss of control risks. In future it can help policymakers and regulators push labs toward broadly beneficial values.",
  },
];

export default function About() {
  return (
    <main>
      <header className="manifesto">
        <div className="wrap">
          <p className="manifesto-kicker">About the Institute</p>
          <h1>We measure the character of AI models to anticipate what they will do where no test has looked.</h1>
          <div className="manifesto-body">
            <p>{ORG.statement[0]}</p>
            <p>{ORG.boilerplate}</p>
          </div>
        </div>
      </header>

      <section className="quote-band wrap" aria-label="Why character">
        <figure>
          <blockquote>
            <p>Most people can bear adversity. But if you wish to know what a man really is, give him power.</p>
          </blockquote>
          <figcaption>Robert G. Ingersoll, in tribute to Abraham Lincoln</figcaption>
        </figure>
        <p className="quote-band-note">
          As models gain power over us, the question becomes whether they will stay kind. A person who has kept good
          character through many situations is trusted a little more in the next one. We think the same can hold for a
          model that keeps its character across long conversations, varied scenarios and other agents.
        </p>
      </section>

      <section className="band wrap is-first" aria-labelledby="case">
        <h2 id="case">Our case</h2>
        <Carousel label="Our case, from problem to approach" slides={CASE} />
      </section>

      <section className="band wrap" aria-labelledby="change">
        <h2 id="change">Theory of change</h2>
        <Carousel label="Theory of change" slides={CHANGE} />
      </section>

      <section className="band wrap" aria-labelledby="landscape">
        <h2 id="landscape">Landscape</h2>
        <ul className="cards" data-count={2}>
          <li className="card">
            <h3>Constitutions do not cover every case</h3>
            <p>
              Training a model on a constitution or model spec instills rules and some notion of values, but no
              document anticipates every situation. When a rule and a value pull apart, what the model does depends on
              its character. Soldiers who refused orders to fire on civilians used moral judgment that no order
              contained.
            </p>
          </li>
          <li className="card">
            <h3>No one measures character independently</h3>
            <p>
              Labs increasingly train for character and may keep their own value evaluations, but the public and
              governments cannot see them. Related efforts such as SPEC check whether a model follows its own
              constitution. To our knowledge no independent organization evaluates the character and values of AI
              models, and that is the bridge we aim to be.
            </p>
          </li>
        </ul>
      </section>

      <section className="band wrap" aria-labelledby="impact">
        <h2 id="impact">Path to impact</h2>
        <ul className="cards" data-count={3}>
          <li className="card">
            <h3>Developers</h3>
            <p>
              For developers, evidence about which traits predict misalignment offers a concrete target for character
              training and a reason to invest in it. Stress-test results point to specific gaps, such as traits that
              erode under multi-agent pressure or drift across training generations, that a developer can then work to
              close.
            </p>
          </li>
          <li className="card">
            <h3>Evaluators and safety researchers</h3>
            <p>
              For evaluators and safety researchers, our validity results indicate which character evaluations carry
              real information about behavior. A validated character profile could then serve as one line of evidence
              in a safety case, and it would be most useful for situations that direct misalignment evaluations do not
              reach.
            </p>
          </li>
          <li className="card">
            <h3>Policymakers and the public</h3>
            <p>
              For policymakers and the public, character is easier to reason about than technical threat models. We
              publish reproducible reports that track each model&rsquo;s character across versions and under pressure,
              which gives outside observers a basis for comparing developers and for asking them to improve.
            </p>
          </li>
        </ul>
      </section>

      <section className="band wrap" id="team" aria-labelledby="h-team">
        <h2 id="h-team">Team</h2>
        <ul className="people">
          {TEAM.map((person) => (
            <li key={person.slug}>
              <Portrait person={person} />
              <h3 className="person-name">{person.name}</h3>
              <p className="person-role">{person.role}</p>
              <p className="person-bio">{person.bio}</p>
              <p className="person-links">
                {person.links.map((link) => (
                  <Ext key={link.label} href={link.href}>
                    {link.label}
                  </Ext>
                ))}
              </p>
            </li>
          ))}
          {AFFILIATES.map((a) => (
            <li key={a.slug}>
              <Portrait person={a} photo={hasPhoto(a.slug)} />
              <h3 className="person-name">{a.name}</h3>
              <p className="person-role">Affiliate</p>
              {a.href && (
                <p className="person-links">
                  <Ext href={a.href}>Website</Ext>
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="band wrap split" id="work" aria-labelledby="h-work">
        <h2 id="h-work">Prior work</h2>
        <ul className="work">
          {WORK.map((w) => (
            <li key={w.title}>
              <h3>
                <Ext href={w.href}>{w.title}</Ext>
              </h3>
              <p className="work-context">{w.context}</p>
              <p>{w.summary}</p>
              {w.links.length > 1 && (
                <p className="person-links">
                  {w.links.map((link) => (
                    <Ext key={link.label} href={link.href}>
                      {link.label}
                    </Ext>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="band wrap split is-last" id="contact" aria-labelledby="h-contact">
        <h2 id="h-contact">Contact</h2>
        <div>
          <p className="contact-mail">
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
          <p className="prose contact-note">
            We would like to hear from model spec and alignment teams at labs, from people working on AI standards and
            policy, and from researchers who want to contribute a benchmark or a constitution to the suite.
          </p>
        </div>
      </section>
    </main>
  );
}
