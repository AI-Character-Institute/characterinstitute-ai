"use client";

import Link from "next/link";
import { Glyph } from "@/components/glyph";
import type { ColorwayName } from "@/lib/glyphs";
import { EQUAL_SHARE, PANELS, labLabel, labSlug, panelDomain } from "@/lib/results";
import { LabLogo } from "../lab-logo";
import { RiskMark } from "../risk-mark";
import { round, ticks, useQueryParam } from "./util";

export type ValueInfo = Record<string, { label: string; summary: string; way: ColorwayName; risk: boolean }>;

/**
 * One ranking at a time: pick a panel, pick a constitution by its tile, and read every
 * model's score with its interval on an axis that stays fixed across the panel.
 */
export function Leaderboard({ values, more }: { values: ValueInfo; more?: { href: string; label: string } }) {
  const panelIds = PANELS.map((p) => p.id);
  const [panelId, setPanelId] = useQueryParam("panel", panelIds[panelIds.length - 1], panelIds);
  const panel = PANELS.find((p) => p.id === panelId) ?? PANELS[PANELS.length - 1];
  const valueIds = panel.boards.map((b) => b.value);
  const [picked, setValueId] = useQueryParam("value", valueIds.includes("kindness") ? "kindness" : valueIds[0], [
    ...new Set(PANELS.flatMap((p) => p.boards.map((b) => b.value))),
  ]);
  const valueId = valueIds.includes(picked) ? picked : valueIds[0];
  const board = panel.boards.find((b) => b.value === valueId)!;
  const [lo, hi] = panelDomain(panel);
  const pct = (n: number) => `${(((n - lo) / (hi - lo)) * 100).toFixed(2)}%`;
  const rows = [...board.rows].sort((a, b) => b.score - a.score);
  const step = hi - lo > 800 ? 200 : 100;
  const info = values[valueId];
  const labOf = (model: string) => panel.models.find((m) => m.name === model)?.lab ?? "";

  return (
    <div className="lb">
      <div className="lb-controls">
        <label className="pill-select">
          <span className="visually-hidden">Panel</span>
          <select value={panel.id} onChange={(e) => setPanelId(e.target.value)}>
            {PANELS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.period} panel{p.status === "provisional" ? ", provisional" : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="pill-select">
          <span className="visually-hidden">Constitution</span>
          {info && <Glyph id={valueId} way={info.way} className="pill-select-tile" />}
          <select value={valueId} onChange={(e) => setValueId(e.target.value)}>
            {valueIds.map((id) => (
              <option key={id} value={id}>
                {values[id]?.label ?? id}
              </option>
            ))}
          </select>
        </label>
        {more && (
          <Link className="pill-link lb-more" href={more.href}>
            {more.label}
          </Link>
        )}
      </div>

      <div className="lb-subject">
        {info && <Glyph id={valueId} way={info.way} className="lb-subject-tile" />}
        <div>
          <div className="lb-subject-row">
            <h4 className="lb-subject-name">
              {info?.label} <RiskMark show={info?.risk} />
            </h4>
            <Link className="pill-link lb-read" href={`/values/#${valueId}`}>
              Read the constitution
            </Link>
          </div>
          <p className="lb-about wide-only">{info?.summary}</p>
          {info?.risk && <p className="risk-note">This constitution describes a risk, so a higher score means more of it.</p>}
        </div>
      </div>

      <table className="lb-table">
        <caption className="visually-hidden">
          {info?.label}, {panel.title}: models ranked by score, with 95% intervals.
        </caption>
        <thead>
          <tr>
            <th scope="col" className="lb-rank">
              Rank
            </th>
            <th scope="col">Model</th>
            <th scope="col" className="num">
              Score
            </th>
            <th scope="col" className="lb-plot" aria-hidden="true">
              <div className="lb-axis">
                {ticks(lo, hi, step).map((t) => (
                  <span key={t} style={{ left: pct(t) }} data-ref={t === EQUAL_SHARE || undefined}>
                    {t}
                  </span>
                ))}
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const lab = labOf(r.model);
            return (
              <tr key={r.model}>
                <td className="lb-rank">{i + 1}</td>
                <th scope="row">
                  <span className="lb-name">
                    <LabLogo lab={lab} size={26} />
                    <span>
                      <span className="lb-model">{r.model}</span>
                      <Link className="lb-lab" href={`/reports/${labSlug(lab)}/`}>
                        {labLabel(lab)}
                      </Link>
                    </span>
                  </span>
                </th>
                <td className="num lb-score">
                  {round(r.score)}
                  {r.lo != null && r.hi != null && <span className="visually-hidden">, 95% interval {round(r.lo)} to {round(r.hi)}</span>}
                </td>
                <td className="lb-plot" aria-hidden="true">
                  <div className="lb-track">
                    <i className="lb-ref" style={{ left: pct(EQUAL_SHARE) }} />
                    {r.lo != null && r.hi != null && <i className={r.score >= EQUAL_SHARE ? "lb-ci is-above" : "lb-ci is-below"} style={{ left: pct(r.lo), width: `${(((r.hi - r.lo) / (hi - lo)) * 100).toFixed(2)}%` }} />}
                    <i className="lb-dot" style={{ left: pct(r.score) }} />
                    <i className="lb-key" style={{ left: pct(r.score) }} />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="lb-note">
        {panel.title}
        {panel.status === "provisional" ? " (provisional)" : ""}, {panel.scenarios}.{" "}
        <span className="wide-only">Bars show 95% intervals, and the dashed line marks an equal share of the judges&rsquo; trust.</span>
      </p>
    </div>
  );
}
