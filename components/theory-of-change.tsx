/**
 * The theory of change as a map: four stages, each a column of pills, joined by curves. One
 * route through it is traced in cinnabar to show how a single measurement reaches policy.
 * On a wide screen it is drawn as one figure. On a narrow one the stages stack as lists.
 */

type Node = { id: string; label: string; hl?: boolean };
type Stage = { n: string; title: string; nodes: Node[] };

const STAGES: Stage[] = [
  {
    n: "01",
    title: "Measure",
    nodes: [
      { id: "values", label: "Value evaluations", hl: true },
      { id: "long", label: "Long conversations" },
      { id: "agents", label: "Multi-agent settings" },
    ],
  },
  {
    n: "02",
    title: "Validate",
    nodes: [
      { id: "heldout", label: "Held-out threat models", hl: true },
      { id: "training", label: "Character training tests" },
      { id: "pressure", label: "Stress tests" },
    ],
  },
  {
    n: "03",
    title: "Publish",
    nodes: [
      { id: "boards", label: "Leaderboards" },
      { id: "reports", label: "Lab reports", hl: true },
      { id: "drift", label: "Drift across releases" },
      { id: "data", label: "Open data" },
    ],
  },
  {
    n: "04",
    title: "Impact",
    nodes: [
      { id: "labs", label: "Developers" },
      { id: "evals", label: "Evaluators" },
      { id: "policy", label: "Policymakers", hl: true },
      { id: "public", label: "The public" },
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

const ROUTE = new Set(["values>heldout", "heldout>reports", "reports>policy"]);

const W = 1200;
const H = 430;
const COL_X = [24, 330, 640, 930];
const PILL_H = 38;
const GAP = 52;
const MID = 250;
const pillWidth = (label: string) => Math.round(label.length * 8.1 + 50);

export function TheoryOfChange() {
  const pos = new Map<string, { x: number; y: number; w: number }>();
  STAGES.forEach((stage, s) => {
    const top = MID - ((stage.nodes.length - 1) * GAP) / 2;
    stage.nodes.forEach((node, i) => pos.set(node.id, { x: COL_X[s], y: top + i * GAP, w: pillWidth(node.label) }));
  });
  const curve = (a: string, b: string) => {
    const p = pos.get(a)!;
    const q = pos.get(b)!;
    const x1 = p.x + p.w;
    const x2 = q.x;
    const mx = (x1 + x2) / 2;
    return `M${x1},${p.y} C${mx},${p.y} ${mx},${q.y} ${x2},${q.y}`;
  };
  const dots = Array.from({ length: 84 }, (_, i) => i);
  const palette = ["var(--p-lapis)", "var(--p-ochre)", "var(--p-malachite)", "var(--p-cinnabar)", "var(--p-sky)", "var(--p-madder)"];

  return (
    <figure className="toc-map">
      <svg className="toc-map-wide" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Theory of change: measure character, validate it against held-out behavior, publish leaderboards and lab reports, and inform developers, evaluators, policymakers and the public.">
        <defs>
          <pattern id="toc-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0 H0 V48" fill="none" className="toc-grid-line" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#toc-grid)" />
        {STAGES.map((stage, s) => (
          <g key={stage.n}>
            <text x={COL_X[s]} y="42" className="toc-num">
              {stage.n}
            </text>
            <text x={COL_X[s]} y="78" className="toc-title">
              {stage.title}
            </text>
          </g>
        ))}
        {EDGES.filter(([a, b]) => !ROUTE.has(`${a}>${b}`)).map(([a, b]) => (
          <path key={`${a}>${b}`} d={curve(a, b)} className="toc-edge" />
        ))}
        {EDGES.filter(([a, b]) => ROUTE.has(`${a}>${b}`)).map(([a, b]) => (
          <path key={`${a}>${b}`} d={curve(a, b)} className="toc-edge is-route" />
        ))}
        {STAGES.flatMap((stage) =>
          stage.nodes.map((node) => {
            const p = pos.get(node.id)!;
            return (
              <g key={node.id} className={node.hl ? "toc-node is-route" : "toc-node"}>
                <rect x={p.x} y={p.y - PILL_H / 2} width={p.w} height={PILL_H} rx={PILL_H / 2} />
                <circle cx={p.x + 20} cy={p.y} r="4.5" />
                <text x={p.x + 34} y={p.y} dy="0.35em">
                  {node.label}
                </text>
              </g>
            );
          }),
        )}
        {dots.map((i) => (
          <circle key={i} cx={10 + i * 14.2} cy={H - 16} r="3.6" fill={palette[(i * 7 + (i % 5) * 3) % palette.length]} opacity={i % 9 === 4 ? 1 : 0.55} />
        ))}
      </svg>
      <ol className="toc-map-narrow">
        {STAGES.map((stage) => (
          <li key={stage.n}>
            <p className="toc-num">{stage.n}</p>
            <h3>{stage.title}</h3>
            <ul>
              {stage.nodes.map((node) => (
                <li key={node.id} className={node.hl ? "is-route" : undefined}>
                  {node.label}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <figcaption>The cinnabar route follows one measurement from an evaluation to a lab report that informs policy.</figcaption>
    </figure>
  );
}
