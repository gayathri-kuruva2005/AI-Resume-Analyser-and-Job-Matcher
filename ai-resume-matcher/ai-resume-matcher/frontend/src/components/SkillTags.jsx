// SkillTags.jsx — a list of small "chips"
function SkillTags({ items, variant = "neutral", emptyText = "None" }) {
  if (!items || items.length === 0) return <p className="muted small">{emptyText}</p>;
  return (
    <ul className="tags">
      {items.map((item) => (
        <li key={item} className={`tag tag-${variant}`}>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default SkillTags;
