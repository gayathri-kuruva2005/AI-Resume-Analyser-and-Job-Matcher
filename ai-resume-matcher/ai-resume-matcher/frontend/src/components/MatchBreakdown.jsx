// MatchBreakdown.jsx — explains how the match score was calculated
function MatchBreakdown({ match }) {
  return (
    <div className="breakdown">
      {match.parts
        .filter((p) => p.weight > 0)
        .map((p) => (
          <div key={p.key} className="breakdown-row">
            <div className="breakdown-head">
              <span>{p.label}</span>
              <span className="muted small">
                {Math.round(p.value * 100)}% × {Math.round(p.weight * 100)}% weight ={" "}
                <strong>{p.contribution.toFixed(1)} pts</strong>
              </span>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${Math.round(p.value * 100)}%` }} />
            </div>
            <p className="muted small">{p.detail}</p>
          </div>
        ))}
      <p className="note">
        Match score = sum of the points above = <strong>{match.matchScore}%</strong>. This measures how
        closely your resume's wording and skills line up with this job description. It is{" "}
        <strong>not</strong> a probability of getting an interview or being hired.
      </p>
    </div>
  );
}

export default MatchBreakdown;
