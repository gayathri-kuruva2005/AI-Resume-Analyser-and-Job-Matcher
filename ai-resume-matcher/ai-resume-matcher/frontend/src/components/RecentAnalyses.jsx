// RecentAnalyses.jsx — the last few analyses saved in localStorage
function RecentAnalyses({ history, onClear }) {
  if (!history.length) return <p className="muted small">Your recent analyses will appear here (saved only in this browser).</p>;
  return (
    <>
      <table className="history">
        <thead>
          <tr>
            <th>Date</th>
            <th>Resume</th>
            <th>Completeness</th>
            <th>Match</th>
          </tr>
        </thead>
        <tbody>
          {history.map((h) => (
            <tr key={h.id}>
              <td>{new Date(h.createdAt).toLocaleDateString()}</td>
              <td className="truncate" title={h.fileName}>{h.fileName}</td>
              <td>{h.completenessScore}/100</td>
              <td>{h.matchScore === null ? "—" : `${h.matchScore}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="link-button" onClick={onClear}>
        Clear history
      </button>
    </>
  );
}

export default RecentAnalyses;
