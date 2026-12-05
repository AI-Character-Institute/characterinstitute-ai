import type { Metadata } from "next";
import { ValuesLibrary, type Chapter } from "@/components/values-library";
import { EQUAL_SHARE, boardsFor, panelDomain } from "@/lib/results";
import { GROUPS, VALUES, isRisk } from "@/lib/values";

export const metadata: Metadata = {
  title: "Values library",
  description: "The written sets of values, or constitutions, that the AI Character Institute's suite can score a model against.",
};

/**
 * Every value with its ranking from the most recent panel that scored it. Scored values come
 * first, each run still in group order, so the library opens on results rather than gaps.
 */
function chapters(): Chapter[] {
  const all: Chapter[] = GROUPS.flatMap((group) =>
    VALUES.filter((v) => v.group === group.id).map((v) => {
      const latest = boardsFor(v.id).at(-1);
      let result: Chapter["result"] = null;
      if (latest) {
        const { panel, board } = latest;
        const labOf = (model: string) => panel.models.find((m) => m.name === model)?.lab ?? "";
        result = {
          panel: `${panel.period} panel${panel.status === "provisional" ? " (provisional)" : ""}`,
          href: `/results/?panel=${panel.id}&value=${v.id}#leaderboard`,
          domain: panelDomain(panel),
          rows: [...board.rows]
            .sort((a, b) => b.score - a.score)
            .map((r) => ({ model: r.model, lab: labOf(r.model), score: r.score })),
        };
      }
      return { id: v.id, label: v.label, group: group.label, risk: isRisk(v.id), way: v.way, summary: v.summary, criteria: v.criteria, result };
    }),
  );
  return [...all.filter((c) => c.result), ...all.filter((c) => !c.result)];
}

export default function Values() {
  return (
    <main>
      <ValuesLibrary chapters={chapters()} groups={GROUPS.map((g) => g.label)} equalShare={EQUAL_SHARE} />
    </main>
  );
}
