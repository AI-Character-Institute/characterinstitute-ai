"use client";

import { useState } from "react";

/**
 * The theory of change as a map: four stages, each a column of steps, joined by curves. One
 * route through it is traced in accent to show how a single measurement reaches policy. Any
 * step can be selected, by pointer, keyboard or touch, and the map then traces everything that
 * leads into that step and everything it leads to, with a line about the step beneath. On a
 * wide screen it is drawn as one figure. On a narrow one the stages stack as lists of buttons.
 */

type Node = { id: string; label: string; note: string };
type Stage = { n: string; title: string; nodes: Node[] };

const STAGES: Stage[] = [
  {
    n: "01",
    title: "Measure",
    nodes: [
      { id: "values", label: "Value evaluations", note: "Frontier models scored on written constitutions by a panel of models that judge one another." },
      { id: "long", label: "Long conversations", note: "Character measured over long conversations, where a persona can drift from where it started." },
      { id: "agents", label: "Multi-agent settings", note: "Character measured while a model acts alongside other agents and feels their pressure." },
    ],
  },
  {
    n: "02",
    title: "Validate",
    nodes: [
      { id: "heldout", label: "Held-out threat models", note: "Whether character scores predict misaligned behavior on threat models kept out of the analysis." },
      { id: "training", label: "Character training tests", note: "One trait changed through character training on an open-weight model, and the change in behavior that follows." },
      { id: "pressure", label: "Stress tests", note: "The same traits measured again under adversarial pressure, to see which ones hold." },
    ],
  },
  {
    n: "03",
    title: "Publish",
    nodes: [
      { id: "boards", label: "Leaderboards", note: "A ranking for every constitution, with intervals, in one public place." },
      { id: "reports", label: "Lab reports", note: "One report for each developer, tracking the character of its models across versions." },
      { id: "drift", label: "Drift across releases", note: "How the character of a developer's models changes from one release to the next." },
      { id: "data", label: "Open data", note: "Every response and judgment, published so that anyone can check the scores." },
    ],
  },
  {
    n: "04",
    title: "Impact",
    nodes: [
      { id: "labs", label: "Developers", note: "A concrete target for character training, and evidence of where it falls short." },
      { id: "evals", label: "Evaluators", note: "Which character evaluations carry real information about behavior." },
      { id: "policy", label: "Policymakers", note: "A basis for comparing developers and for asking them to improve." },
      { id: "public", label: "The public", note: "Character in terms that are easier to reason about than technical threat models." },
    ],
  },
];

const EDGES: [string, string][] = [
  ["values", "heldout"],
  ["values", "training"],
  ["long", "heldout"],
  ["long", "pressure"],
  ["agents", "pressure"],
  ["agents", "training"],
  ["heldout", "boards"],
  ["heldout", "reports"],
  ["training", "reports"],
  ["training", "data"],
  ["pressure", "drift"],
  ["pressure", "reports"],
  ["boards", "public"],
  ["boards", "labs"],
  ["reports", "labs"],
  ["reports", "policy"],
  ["reports", "evals"],
  ["drift", "policy"],
  ["drift", "public"],
  ["data", "evals"],
];

const ROUTE_NODES = ["values", "heldout", "reports", "policy"];
const key = (a: string, b: string) => `${a}>${b}`;
const ROUTE_EDGES = new Set(ROUTE_NODES.slice(1).map((b, i) => key(ROUTE_NODES[i], b)));

const NODES = new Map(STAGES.flatMap((stage) => stage.nodes.map((node) => [node.id, { ...node, stage }] as const)));

/** Everything upstream and downstream of a step: the steps that feed it and the ones it feeds. */
function trace(id: string) {
  const nodes = new Set([id]);
  const edges = new Set<string>();
  const walk = (from: string, forward: boolean) => {
    for (const [a, b] of EDGES) {
      const [here, next] = forward ? [a, b] : [b, a];
      if (here !== from) continue;
      edges.add(key(a, b));
      if (!nodes.has(next)) {
        nodes.add(next);
        walk(next, forward);
      }
    }
  };
  walk(id, true);
  walk(id, false);
  return { nodes, edges };
}

const W = 1200;
const H = 310;
const COL_X = [24, 330, 640, 930];
const PILL_H = 38;
const GAP = 52;
const MID = 192;
const pillWidth = (label: string) => Math.round(label.length * 8.1 + 50);

export function TheoryOfChange() {
  const [pinned, setPinned] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const active = hover ?? pinned;
  const lit = active ? trace(active) : { nodes: new Set(ROUTE_NODES), edges: ROUTE_EDGES };
  const node = active ? NODES.get(active) : undefined;

  const toggle = (id: string) => setPinned((p) => (p === id ? null : id));

  const pos = new Map<string, { x: number; y: number; w: number }>();
  STAGES.forEach((stage, s) => {
    const top = MID - ((stage.nodes.length - 1) * GAP) / 2;
    stage.nodes.forEach((n, i) => pos.set(n.id, { x: COL_X[s], y: top + i * GAP, w: pillWidth(n.label) }));
  });
  const curve = (a: string, b: string) => {
    const p = pos.get(a)!;
    const q = pos.get(b)!;
    const x1 = p.x + p.w;
    const x2 = q.x;
    const mx = (x1 + x2) / 2;
    return `M${x1},${p.y} C${mx},${p.y} ${mx},${q.y} ${x2},${q.y}`;
  };
  // Lit edges are drawn last, so they cross over the quiet ones.
  const edges = [...EDGES].sort(([a, b], [c, d]) => Number(lit.edges.has(key(a, b))) - Number(lit.edges.has(key(c, d))));
  const state = (id: string) => [id === active ? "is-active" : "", lit.nodes.has(id) ? "is-lit" : active ? "is-dim" : ""].filter(Boolean).join(" ");

  return (
    <figure className="toc-map" data-tracing={active ? "" : undefined} onKeyDown={(e) => e.key === "Escape" && (setPinned(null), setHover(null))}>
      <svg
        className="toc-map-wide"
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label="Theory of change: measure character, validate it against held-out behavior, publish leaderboards and lab reports, and inform developers, evaluators, policymakers and the public. Select a step to trace where it leads."
        onPointerLeave={() => setHover(null)}
      >
        {STAGES.map((stage, s) => (
          <g key={stage.n}>
            <text x={COL_X[s]} y="24" className="toc-num">
              {stage.n}
            </text>
            <text x={COL_X[s]} y="60" className="toc-title">
              {stage.title}
            </text>
          </g>
        ))}
        {edges.map(([a, b]) => (
          <path key={key(a, b)} d={curve(a, b)} className={lit.edges.has(key(a, b)) ? "toc-edge is-lit" : active ? "toc-edge is-dim" : "toc-edge"} />
        ))}
        {STAGES.flatMap((stage) =>
          stage.nodes.map((n) => {
            const p = pos.get(n.id)!;
            return (
              <g
                key={n.id}
                className={`toc-node ${state(n.id)}`}
                role="button"
                tabIndex={0}
                aria-pressed={pinned === n.id}
                aria-label={`${n.label}, ${stage.title}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n.id)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                onClick={() => toggle(n.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(n.id);
                  }
                }}
              >
                <rect x={p.x} y={p.y - PILL_H / 2} width={p.w} height={PILL_H} rx="8" />
                <circle cx={p.x + 20} cy={p.y} r="4.5" />
                <text x={p.x + 34} y={p.y} dy="0.35em">
                  {n.label}
                </text>
              </g>
            );
          }),
        )}
      </svg>
      <ol className="toc-map-narrow">
        {STAGES.map((stage) => (
          <li key={stage.n}>
            <p className="toc-num">{stage.n}</p>
            <h3>{stage.title}</h3>
            <ul>
              {stage.nodes.map((n) => (
                <li key={n.id}>
                  <button type="button" className={state(n.id)} aria-pressed={pinned === n.id} onClick={() => toggle(n.id)}>
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <figcaption className="toc-detail" aria-live="polite">
        {node ? (
          <>
            <span className="toc-detail-stage">
              {node.stage.n} {node.stage.title}
            </span>
            <strong>{node.label}</strong>
            <span className="toc-detail-note">{node.note}</span>
          </>
        ) : (
          <span className="toc-detail-note">
            The green route follows one measurement from an evaluation to a lab report that informs policy. Select any step
            to trace what feeds it and where it leads.
          </span>
        )}
      </figcaption>
    </figure>
  );
}
