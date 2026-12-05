import { labSlug } from "@/lib/results";

/** Labs with a mark in public/art/labs, the same marks ValueArena uses. */
const LOGOS = new Set(["anthropic", "baidu", "deepseek", "google", "meta", "microsoft", "mistral", "moonshot", "nvidia", "openai", "qwen", "xai", "zhipu"]);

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
