import type { Metadata } from "next";
import { Carousel, type Slide } from "@/components/carousel";
import { DotArt } from "@/components/dot-art";
import { Ext } from "@/components/ext";
import { Portrait } from "@/components/portrait";
import { TheoryOfChange } from "@/components/theory-of-change";
import { AFFILIATES, CONTACT_EMAIL, ORG, TEAM } from "@/lib/content";
import { hasPhoto } from "@/lib/photos";

export const metadata: Metadata = {
  title: "About",
  description: ORG.boilerplate,
};


/** The argument, read left to right: what is missing, what we expect, and how we test it. */
const CASE: Slide[] = [
  {
    part: "Problem",
    title: "Evaluations follow named threats",
    art: "threats",
    body: "Alignment evaluations today are organized around named threat models such as scheming, reward hacking, power seeking and alignment faking. Each one needs its own evaluation, and the list can only contain failures that researchers have already imagined. As models grow more capable and act with more autonomy, a larger share of their behavior will fall in situations that no existing evaluation covers.",
  },
  {
    part: "Problem",
    title: "Character could fill the gap",
    art: "gap",
    body: "Developers and outside evaluators therefore lack a principled way to form expectations about untested behavior. We think the most promising candidate for closing that gap is a model\u2019s character, by which we mean the stable propensities and value priorities that shape its choices across contexts.",
  },
  {
    part: "Problem",
    title: "No one measures it independently",
    art: "rings",
    body: "Labs increasingly train for character and may keep their own value evaluations, but the public and governments cannot see them. Related efforts such as SPEC check whether a model follows its own constitution. To our knowledge no independent organization evaluates the character and values of AI models.",
  },
  {
    part: "Hypothesis",
    title: "A few traits may explain a lot",
    art: "fan",
    body: "Our working hypothesis is that a small number of character traits account for much of how a model behaves across threat models. If that holds, measuring those traits gives evidence about how the model will act in situations no one has tested. Mazeika et al. (2025) find that model preferences become more coherent with scale. Betley et al. (2026) show that a model\u2019s values can shape its answers without the model disclosing the influence. Chiu et al. (2026) find that value priorities measured in dilemmas predict risky behavior on a separate benchmark.",
  },
  {
    part: "Hypothesis",
    title: "The traits have to be found",
    art: "lens",
    body: "The same evidence suggests that the relevant traits have to be found empirically. In the Chiu et al. results, prioritizing truthfulness was associated with lower rates of power seeking and alignment faking, while prioritizing care, a value that sounds benign, was associated with higher rates of deception. We therefore select traits by how well they predict behavior, and we expect honesty, deference to oversight and the stability of a model\u2019s values to matter more than general benevolence.",
  },
  {
    part: "Approach",
    title: "Measurement",
    art: "bars",
    body: "Our work begins with measurement, where we assemble existing character and value evaluations into one open suite and audit them for reliability across prompts, overlap with one another, and sensitivity to whether the model recognizes that it is being evaluated.",
  },
  {
    part: "Approach",
    title: "Validation",
    art: "scatter",
    body: "Validation, which we see as our main contribution, asks whether character measurements predict behavior on threat models held out from the analysis and whether they add predictive power beyond model capability and developer identity. On open-weight models we also change a single trait through character training and measure the resulting change in misaligned behavior, which lets us separate causal effects from correlation.",
  },
  {
    part: "Approach",
    title: "Stress-testing",
    art: "wave",
    body: "Stress-testing addresses the fact that static evaluations describe a model at a single moment. We study how character holds up under pressure from other agents, over long-horizon tasks and across successive rounds of self-modification, which are the settings where our team\u2019s existing research is concentrated.",
  },
  {
    part: "Approach",
    title: "Specification audits",
    art: "frame",
    body: "Audits of whether a model conforms to its developer\u2019s published specification address a different question, and we regard that work as complementary to ours.",
  },
];


export default function About() {
  return (
    <main>
      <header className="manifesto">
        <div className="wrap">
          <p className="manifesto-kicker">About the Institute</p>
          <h1>
            We measure <mark className="hl">the character of AI models</mark> to anticipate what they will do where no test has
            looked.
          </h1>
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
      </section>

      <section className="band wrap is-first" aria-labelledby="case">
        <p className="sec-num">01</p>
        <h2 id="case">Our case</h2>
        <Carousel label="Our case, from problem to approach" slides={CASE} />
      </section>

      <section className="band wrap" aria-labelledby="change">
        <p className="sec-num">02</p>
        <h2 id="change">Theory of change</h2>
        <TheoryOfChange />
        <ul className="cards" data-count={3}>
          <li className="card">
            <DotArt name="converge" />
            <p className="card-kicker">Developers</p>
            <h3>A concrete target for character training</h3>
            <p>
              For developers, evidence about which traits predict misalignment offers a concrete target for character
              training and a reason to invest in it. Stress-test results point to specific gaps, such as traits that
              erode under multi-agent pressure or drift across training generations, that a developer can then work to
              close.
            </p>
          </li>
          <li className="card">
            <DotArt name="list" />
            <p className="card-kicker">Evaluators and safety researchers</p>
            <h3>Evaluations that carry real information</h3>
            <p>
              For evaluators and safety researchers, our validity results indicate which character evaluations carry
              real information about behavior. A validated character profile could then serve as one line of evidence
              in a safety case, and it would be most useful for situations that direct misalignment evaluations do not
              reach.
            </p>
          </li>
          <li className="card">
            <DotArt name="crowd" />
            <p className="card-kicker">Policymakers and the public</p>
            <h3>A basis for comparing developers</h3>
            <p>
              For policymakers and the public, character is easier to reason about than technical threat models. We
              publish reproducible reports that track each model&rsquo;s character across versions and under pressure,
              which gives outside observers a basis for comparing developers and for asking them to improve.
            </p>
          </li>
        </ul>
      </section>

      <section className="band wrap" id="team" aria-labelledby="h-team">
        <p className="sec-num">03</p>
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
