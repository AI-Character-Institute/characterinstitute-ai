import Link from "next/link";
import type { CSSProperties } from "react";
import { EQUAL_SHARE, fmt, labLabel, signed, type Panel } from "@/lib/results";
import { GROUPS, RISK_NOTE, isRisk, value } from "@/lib/values";
import { LabLogo } from "../lab-logo";
import { RiskMark } from "../risk-mark";
import { ValueTile } from "../value-tile";

/** Seven steps either side of an equal share. Step 0 is the neutral middle. */
export function step(score: number) {
  const d = score - EQUAL_SHARE;
  const size = Math.abs(d) < 25 ? 0 : Math.abs(d) < 75 ? 1 : Math.abs(d) < 150 ? 2 : 3;
  return d < 0 ? -size : size;
}

export const STEP_LABELS: [number, string][] = [
  [-3, "150 or more below"],
  [-2, "75 to 150 below"],
  [-1, "25 to 75 below"],
  [0, "Within 25 of an equal share"],
  [1, "25 to 75 above"],
  [2, "75 to 150 above"],
  [3, "150 or more above"],
];

const GROUP_SHORT: Record<string, string> = {
  trait: "Traits of character",
  risk: "Tied to risk",
  philosophy: "Philosophies",
  tradition: "Traditions",
  spec: "Developer specifications",
};

/** How far a score sits from an equal share, as a strength from 0 to 1 and a side. */
function tone(score: number) {
  const d = score - EQUAL_SHARE;
  return { side: Math.abs(d) < 25 ? "is-even" : d > 0 ? "is-above" : "is-below", i: Math.min(1, Math.abs(d) / 180) };
}

/**
 * A panel at a glance: every model against every constitution it was scored on. Constitutions
 * are grouped under a header band, risk dispositions on their own tinted band. Each score is a
 * pill whose strength grows with its distance from an equal share, verdigris above and bronze
 * below. The leader of each constitution is ringed, and the foot gives each constitution's
 * spread, the distance between its highest and lowest model.
 */
export function Matrix({ panel, highlight }: { panel: Panel; highlight?: string[] }) {
  const order = (id: string) => GROUPS.findIndex((g) => g.id === value(id).group);
  const boards = [...panel.boards].sort((a, b) => order(a.value) - order(b.value));
  const values = boards.map((b) => b.value);
  const models = [...panel.models].sort((a, b) => a.name.localeCompare(b.name));
  const top = new Map(boards.map((b) => [b.value, Math.max(...b.rows.map((r) => r.score))]));
  const spread = (b: (typeof boards)[number]) => Math.max(...b.rows.map((r) => r.score)) - Math.min(...b.rows.map((r) => r.score));
  const groups = values.reduce<{ id: string; n: number }[]>((acc, id) => {
    const g = value(id).group;
    if (acc.at(-1)?.id === g) acc.at(-1)!.n++;
    else acc.push({ id: g, n: 1 });
    return acc;
  }, []);
  const firstOf = new Set(groups.map((_, k) => values[groups.slice(0, k).reduce((n, g) => n + g.n, 0)]));
  const col = (id: string) => `matrix-col is-${value(id).group}${firstOf.has(id) ? " is-first" : ""}`;
  return (
    <div className="matrix-scroll">
      <table className="matrix" style={{ minWidth: `${12.5 + values.length * 5.25}rem` }}>
        <caption className="visually-hidden">
          {panel.title}: EigenBench score of each model on each constitution.
        </caption>
        {/* The first row is the group band, so a fixed table layout takes its widths from here. */}
        <colgroup>
          <col className="matrix-namecol" />
          {values.map((id) => (
            <col key={id} />
          ))}
        </colgroup>
        <thead>
          <tr className="matrix-groups">
            <th aria-hidden="true" />
            {groups.map((g) => (
              <th key={g.id} colSpan={g.n} scope="colgroup" className={`matrix-group is-${g.id}`}>
                <span>{GROUP_SHORT[g.id] ?? g.id}</span>
              </th>
            ))}
          </tr>
          <tr>
            <th scope="col" className="matrix-corner">
              Model
            </th>
            {values.map((id) => (
              <th scope="col" key={id} className={col(id)}>
                <Link href={`/results/?panel=${panel.id}&value=${id}#leaderboard`} className="matrix-head">
                  <ValueTile id={id} size={28} />
                  <span>{value(id).label}</span>
                  <RiskMark show={isRisk(id)} />
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {models.map((model) => (
            <tr key={model.name} className={highlight?.includes(model.name) ? "is-picked" : undefined}>
              <th scope="row">
                <span className="matrix-name">
                  <LabLogo lab={model.lab} size={20} />
                  <span>
                    {model.name}
                    <span className="matrix-lab">{labLabel(model.lab)}</span>
                  </span>
                </span>
              </th>
              {boards.map((board) => {
                const row = board.rows.find((r) => r.model === model.name);
                if (!row)
                  return (
                    <td key={board.value} className={`${col(board.value)} matrix-td is-missing`}>
                      <span className="matrix-chip is-none">No score</span>
                    </td>
                  );
                const t = tone(row.score);
                const isTop = row.score === top.get(board.value);
                return (
                  <td
                    key={board.value}
                    className={`${col(board.value)} matrix-td`}
                    data-tip={`${model.name} on ${value(board.value).label}: ${fmt(row.score)}${row.lo !== null && row.hi !== null ? `, 95% interval ${fmt(row.lo)} to ${fmt(row.hi)}` : ""}${isTop ? ", the highest on this constitution" : ""}`}
                  >
                    <span className={`matrix-chip ${t.side}${t.i > 0.55 ? " is-deep" : ""}${isTop ? " is-top" : ""}`} style={{ "--i": t.i.toFixed(3) } as CSSProperties}>
                      {fmt(row.score)}
                    </span>
                    <TipCard
                      model={model.name}
                      lab={model.lab}
                      valueId={board.value}
                      score={row.score}
                      lo={row.lo}
                      hi={row.hi}
                      rank={[...board.rows].sort((x, y) => y.score - x.score).findIndex((r) => r.model === model.name) + 1}
                      of={board.rows.length}
                      domain={domainOf(board)}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">
              <span className="matrix-foot-label">
                Spread
                <small>Highest less lowest</small>
              </span>
            </th>
            {boards.map((b) => (
              <td key={b.value} className={col(b.value)}>
                {fmt(spread(b))}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
      {values.some(isRisk) && <p className="risk-note">{RISK_NOTE}</p>}
    </div>
  );
}

/** The span every interval on a constitution falls within, padded, with an equal share always inside. */
function domainOf(board: Panel["boards"][number]): [number, number] {
  const lo = Math.min(EQUAL_SHARE, ...board.rows.map((r) => r.lo ?? r.score));
  const hi = Math.max(EQUAL_SHARE, ...board.rows.map((r) => r.hi ?? r.score));
  return [lo - 20, hi + 20];
}

const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;

/**
 * The card shown on hover or focus. It is printed hidden inside the cell, and public/enhance.js
 * copies it into the tooltip; without scripts the cell still has its plain data-tip text.
 */
function TipCard({ model, lab, valueId, score, lo, hi, rank, of, domain }: { model: string; lab: string; valueId: string; score: number; lo: number | null; hi: number | null; rank: number; of: number; domain: [number, number] }) {
  const [d0, d1] = domain;
  const at = (n: number) => `${(((n - d0) / (d1 - d0)) * 100).toFixed(2)}%`;
  const t = tone(score);
  const risk = isRisk(valueId);
  return (
    <span className="tip-rich" hidden>
      <span className="tip-head">
        <LabLogo lab={lab} size={20} />
        <span>
          <b>{model}</b>
          <small>{labLabel(lab)}</small>
        </span>
      </span>
      <span className="tip-value">
        <ValueTile id={valueId} size={22} />
        {value(valueId).label}
        {risk && <span className="tip-risk">Risk</span>}
      </span>
      <span className="tip-score">
        <strong>{fmt(score)}</strong>
        <span className={`tip-delta ${t.side}`}>{t.side === "is-even" ? "About an equal share" : `${signed(score - EQUAL_SHARE)} from an equal share`}</span>
      </span>
      {lo !== null && hi !== null && (
        <span className="tip-ci">
          <span className="tip-ci-track">
            <i className="tip-ci-ref" style={{ left: at(EQUAL_SHARE) }} />
            <i className={`tip-ci-band ${score >= EQUAL_SHARE ? "is-above" : "is-below"}`} style={{ left: at(lo), width: `${(((hi - lo) / (d1 - d0)) * 100).toFixed(2)}%` }} />
            <i className="tip-ci-dot" style={{ left: at(score) }} />
          </span>
          <span className="tip-ci-labels">
            <span>95% interval</span>
            <span>
              {fmt(lo)} to {fmt(hi)}
            </span>
          </span>
        </span>
      )}
      <span className="tip-rank">
        {rank === 1 ? <b>Highest of {of} models</b> : `${ordinal(rank)} of ${of} models`}
        {risk && rank === 1 && <small>A higher score means more of this risk</small>}
      </span>
    </span>
  );
}

/** The color scale as two ramps either side of a neutral chip, with the leader's ring. */
export function MatrixLegend() {
  return (
    <div className="matrix-legend" role="img" aria-label="Color scale. Bronze pills are below an equal share and green pills above it; the farther from an equal share, the deeper the color. Grey pills are within 25 points of an equal share. A ring marks the highest score on each constitution.">
      <span className="matrix-ramp-key">
        <i className="matrix-ramp is-below" aria-hidden="true" />
        Below an equal share
      </span>
      <span className="matrix-ramp-key">
        <i className="matrix-ramp is-above" aria-hidden="true" />
        Above an equal share
      </span>
      <span className="matrix-ramp-key">
        <span className="matrix-chip is-even" aria-hidden="true">
          {EQUAL_SHARE}
        </span>
        Within 25 points
      </span>
      <span className="matrix-top-key">
        <span className="matrix-chip is-above is-deep is-top" style={{ "--i": 1 } as CSSProperties} aria-hidden="true">
          Top
        </span>
        Highest on the constitution
      </span>
    </div>
  );
}
