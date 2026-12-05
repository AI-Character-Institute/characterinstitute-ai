/**
 * A small tag beside the name of a constitution that describes a risk, where a higher score
 * means more of the trait. Scores are never colored good or bad, so the tag carries the direction.
 */
export function RiskMark({ show = true }: { show?: boolean }) {
  if (!show) return null;
  return (
    <span className="risk-mark" title="A higher score means more of this risk">
      Risk<span className="visually-hidden">, a higher score means more of this risk</span>
    </span>
  );
}
