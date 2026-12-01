import type { Strand } from "@/lib/content";

const ink = "var(--ink)";
const key = { fill: "none", stroke: "var(--accent)", strokeWidth: 1.8 } as const;

/**
 * Small diagrams for the three parts of the work, drawn in the vocabulary of
 * the mark: a solid disc for the character a model shows, and a keyline.
 */
export function StrandIcon({ id }: { id: Strand["id"] }) {
  return (
    <svg className="strand-icon" viewBox="0 0 56 56" width={56} height={56} aria-hidden="true" focusable="false">
      {id === "measurement" && (
        <>
          {/* A disc read against a scale. */}
          <circle cx="26" cy="23" r="13.5" fill={ink} />
          <circle cx="30" cy="19" r="13.5" {...key} />
          <path d="M6 47H50M6 42V47M17 44V47M28 42V47M39 44V47M50 42V47" fill="none" stroke={ink} strokeWidth="2.2" />
        </>
      )}
      {id === "validation" && (
        <>
          {/* What is measured, and the behavior it should predict. */}
          <circle cx="15" cy="28" r="11" fill={ink} />
          <path d="M28.5 28H34.5" stroke="var(--accent)" strokeWidth="1.8" strokeDasharray="2 2" />
          <circle cx="44" cy="28" r="9" {...key} strokeDasharray="2.6 2.6" />
        </>
      )}
      {id === "stress" && (
        <>
          {/* The same disc with pressure on every side. */}
          <circle cx="28" cy="28" r="12" fill={ink} />
          <circle cx="28" cy="28" r="16.5" {...key} />
          <path d="M28 2V9.5M28 46.5V54M2 28H9.5M46.5 28H54" stroke={ink} strokeWidth="2.4" />
        </>
      )}
    </svg>
  );
}
