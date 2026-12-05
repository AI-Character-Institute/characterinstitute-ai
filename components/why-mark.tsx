import { useId } from "react";

/**
 * The idea behind the mark, labeled. The disc is a model's character as we measure it, and the
 * keyline out of register is its behavior where no test has looked. Each part carries its own
 * label. On hover the keyline and its label move into register with the disc, as the mark does: the first
 * predicting the second is what the Institute tests.
 */
export function WhyMark() {
  const clip = useId();
  return (
    <svg className="why-figure" viewBox="0 0 300 214" role="img" aria-label="A solid disc labeled character, as we measure it, and an outline of the same disc set up and to the right, labeled behavior where no test has looked.">
      <defs>
        <clipPath id={clip}>
          <circle cx="92" cy="126" r="54" />
        </clipPath>
      </defs>
      <circle className="why-keyline" cx="128" cy="90" r="54" fill="none" stroke="var(--accent)" strokeWidth="3" />
      <circle cx="92" cy="126" r="54" fill="var(--ink)" />
      <g clipPath={`url(#${clip})`}>
        <circle className="why-keyline" cx="128" cy="90" r="54" fill="none" stroke="var(--sheet)" strokeWidth="3" />
      </g>

      {/* The keyline's label travels with it. */}
      <g className="why-keyline">
        <path d="M168 50 L184 36" className="why-leader" />
        <text x="190" y="30" className="why-label">
          Behavior where
        </text>
        <text x="190" y="47" className="why-label">
          no test has looked
        </text>
      </g>

      <path d="M56 165 L56 186" className="why-leader" />
      <text x="20" y="204" className="why-label">
        Character, as we measure it
      </text>
    </svg>
  );
}
