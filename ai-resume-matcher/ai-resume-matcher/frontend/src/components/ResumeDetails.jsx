// ResumeDetails.jsx — shows what was extracted from the resume
import { SECTION_LABELS } from "../utils/resumeAnalyzer.js";
import SkillTags from "./SkillTags.jsx";

function ContactRow({ label, value }) {
  return (
    <div className="kv">
      <span className="muted">{label}</span>
      <span className={value ? "" : "muted"}>{value || "Not found"}</span>
    </div>
  );
}

function LinesPreview({ lines, empty }) {
  if (!lines || lines.length === 0) return <p className="muted small">{empty}</p>;
  return (
    <ul className="lines">
      {lines.map((l, i) => (
        <li key={i}>{l.replace(/^[-•●▪*]\s*/, "")}</li>
      ))}
    </ul>
  );
}

function ResumeDetails({ analysis, resumeText }) {
  const { contact, education, skillsByCategory } = analysis;
  return (
    <div className="details-grid">
      <div>
        <h4>Contact</h4>
        <ContactRow label="Email" value={contact.email} />
        <ContactRow label="Phone" value={contact.phone} />
        <ContactRow label="LinkedIn" value={contact.linkedin} />
        <ContactRow label="GitHub" value={contact.github} />
        <ContactRow label="Website" value={contact.website} />
      </div>

      <div>
        <h4>Sections</h4>
        <SkillTags items={analysis.detectedSections.map((k) => SECTION_LABELS[k])} variant="good" emptyText="No standard section headings found" />
        <h4 className="mt">Missing sections</h4>
        <SkillTags items={analysis.missingSections.map((k) => SECTION_LABELS[k])} variant="bad" emptyText="None — all standard sections found" />
      </div>

      <div className="span-2">
        <h4>Skills by category ({analysis.skills.length})</h4>
        {Object.keys(skillsByCategory).length === 0 && <p className="muted small">No recognised skills found.</p>}
        {Object.entries(skillsByCategory).map(([category, names]) => (
          <div key={category} className="category">
            <span className="category-name">{category}</span>
            <SkillTags items={names} />
          </div>
        ))}
      </div>

      <div>
        <h4>Education</h4>
        {education.degrees.length > 0 && <p><strong>{education.degrees.join(", ")}</strong></p>}
        {education.gpa && <p>{education.gpa}</p>}
        {!education.gpa && education.percentage && <p>{education.percentage}</p>}
        <LinesPreview lines={education.lines} empty="No education section detected." />
      </div>

      <div>
        <h4>Experience</h4>
        <LinesPreview lines={analysis.experience} empty="No experience section detected." />
      </div>

      <div className="span-2">
        <h4>Projects</h4>
        <LinesPreview lines={analysis.projects} empty="No projects section detected." />
      </div>

      <details className="span-2 raw-text">
        <summary>Show extracted text ({analysis.wordCount} words)</summary>
        <pre>{resumeText}</pre>
      </details>
    </div>
  );
}

export default ResumeDetails;
