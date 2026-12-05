// CompletenessBreakdown.jsx — shows every rule behind the completeness score
function CompletenessBreakdown({ checks }) {
  return (
    <ul className="checklist">
      {checks.map((c) => (
        <li key={c.label} className={c.passed ? "pass" : "fail"}>
          <span className="check-icon" aria-hidden="true">{c.passed ? "✓" : "✕"}</span>
          <span className="check-label">{c.label}</span>
          <span className="check-points">
            {c.passed ? c.points : 0}/{c.points}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default CompletenessBreakdown;
