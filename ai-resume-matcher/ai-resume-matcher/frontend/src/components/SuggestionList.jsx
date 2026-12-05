// SuggestionList.jsx — improvement suggestions with priority labels
function SuggestionList({ suggestions }) {
  if (!suggestions.length) {
    return <p className="muted">No major issues found by the rule checks. Nice work!</p>;
  }
  return (
    <ol className="suggestions">
      {suggestions.map((s, i) => (
        <li key={i}>
          <span className={`priority priority-${s.priority}`}>{s.priority}</span>
          <span>{s.text}</span>
        </li>
      ))}
    </ol>
  );
}

export default SuggestionList;
