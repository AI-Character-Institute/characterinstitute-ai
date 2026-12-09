import type { CSSProperties } from "react";
import { COLORWAYS, type ColorwayName } from "@/lib/glyphs";
import { LABS, labSlug } from "@/lib/results";

/** Labs with a mark in public/art/labs, the same marks ValueArena uses. */
const LOGOS = new Set(["anthropic", "baidu", "deepseek", "google", "meta", "microsoft", "mistral", "moonshot", "nvidia", "openai", "qwen", "xai", "zhipu"]);

/** The path of a lab's mark, or null for a lab without one. */
export const labLogoSrc = (lab: string) => {
  const slug = labSlug(lab);
  return LOGOS.has(slug) ? `/art/labs/${slug}.webp` : null;
};

/** A lab's mark beside one of its models. Labs without a mark get a quiet initial instead. */
export function LabLogo({ lab, size = 20 }: { lab: string; size?: number }) {
  const slug = labSlug(lab);
  if (!LOGOS.has(slug))
    return (
      <span className="lab-logo is-initial" style={{ width: size, height: size }} aria-hidden="true">
        {lab.charAt(0)}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="lab-logo" src={`/art/labs/${slug}.webp`} alt="" width={size} height={size} loading="lazy" decoding="async" aria-hidden="true" />
  );
}

/** The five tints, in turn down the list of labs so that neighbours differ. */
const TINTS: ColorwayName[] = ["sky", "celadon", "shell", "straw", "blush"];

/** A lab's tint: its place in the list of reports decides it, so a lab keeps its tint on every page. */
export const labWay = (lab: string): ColorwayName => {
  const i = LABS.findIndex((r) => r.lab === lab);
  return TINTS[(i < 0 ? 0 : i) % TINTS.length];
};

/** A lab's mark printed like a tile, on its pigment square. */
export function LabTile({ lab, size = 56 }: { lab: string; size?: number }) {
  return (
    <span className="lab-tile" style={{ "--ground": COLORWAYS[labWay(lab)].ground, width: size, height: size } as CSSProperties} aria-hidden="true">
      <LabLogo lab={lab} size={Math.round(size * 0.58)} />
    </span>
  );
}
