// ScoreRing.jsx — circular progress ring showing a score from 0 to 100
function ScoreRing({ score, label, caption, tone }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const safeScore = Math.max(0, Math.min(100, score ?? 0));
  const offset = circumference * (1 - safeScore / 100);
  const autoTone = safeScore >= 65 ? "good" : safeScore >= 40 ? "medium" : "low";

  return (
    <div className={`score-ring tone-${tone || autoTone}`}>
      <svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label={`${label}: ${safeScore} out of 100`}>
        <circle cx="60" cy="60" r={radius} className="ring-track" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className="ring-value"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
        />
        <text x="60" y="58" textAnchor="middle" className="ring-number">
          {score === null || score === undefined ? "—" : safeScore}
        </text>
        <text x="60" y="78" textAnchor="middle" className="ring-unit">
          {score === null || score === undefined ? "" : "/ 100"}
        </text>
      </svg>
      <div className="ring-label">{label}</div>
      {caption && <div className="ring-caption">{caption}</div>}
    </div>
  );
}

export default ScoreRing;
