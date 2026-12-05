// JobDescriptionInput.jsx — textarea for pasting a job description
import { countWords } from "../utils/textProcessing.js";
import { MIN_JD_WORDS } from "../utils/jobMatcher.js";

function JobDescriptionInput({ value, onChange, disabled }) {
  const words = countWords(value);
  return (
    <div className="field">
      <textarea
        id="jd"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste the full job description here (responsibilities, requirements, skills)…"
        rows={10}
        disabled={disabled}
      />
      <div className="field-footer">
        <span className={words > 0 && words < MIN_JD_WORDS ? "warn" : "muted"}>
          {words} words{words > 0 && words < MIN_JD_WORDS ? ` · at least ${MIN_JD_WORDS} needed` : ""}
        </span>
        {value && (
          <button type="button" className="link-button" onClick={() => onChange("")} disabled={disabled}>
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default JobDescriptionInput;
