// DashboardPage.jsx — all results in one place
import ScoreRing from "../components/ScoreRing.jsx";
import SkillTags from "../components/SkillTags.jsx";
import SuggestionList from "../components/SuggestionList.jsx";
import CompletenessBreakdown from "../components/CompletenessBreakdown.jsx";
import MatchBreakdown from "../components/MatchBreakdown.jsx";
import ResumeDetails from "../components/ResumeDetails.jsx";
import RecentAnalyses from "../components/RecentAnalyses.jsx";

function DashboardPage({ result, history, onClearHistory, onDownload, onGoToAnalyze }) {
  if (!result) {
    return (
      <div className="card empty-state">
        <h2>No analysis yet</h2>
        <p className="muted">Upload a resume on the Analyze tab to see your dashboard.</p>
        <button type="button" className="btn-primary" onClick={onGoToAnalyze}>
          Go to Analyze
        </button>
        <section className="mt-lg">
          <h3>Recent analyses</h3>
          <RecentAnalyses history={history} onClear={onClearHistory} />
        </section>
      </div>
    );
  }

  const { analysis, match, fileName, resumeText } = result;

  return (
    <div className="dashboard">
      <div className="dashboard-bar">
        <div>
          <h2>Results for {fileName}</h2>
          <p className="muted small">
            {analysis.wordCount} words · {analysis.skills.length} skills recognised
          </p>
        </div>
        <div className="bar-actions">
          <button type="button" className="btn-secondary" onClick={onGoToAnalyze}>
            {match ? "Try another job" : "Add a job description"}
          </button>
          <button type="button" className="btn-primary" onClick={onDownload}>
            Download report (.txt)
          </button>
        </div>
      </div>

      {/* ---------- Score cards ---------- */}
      <div className="score-row">
        <div className="card score-card">
          <ScoreRing score={analysis.completenessScore} label="Resume completeness" caption="Based on 11 transparent checks" />
        </div>
        <div className="card score-card">
          {match ? (
            <ScoreRing score={match.matchScore} label="Job match" caption={match.matchLabel.label} tone={match.matchLabel.tone} />
          ) : (
            <div className="score-placeholder">
              <ScoreRing score={null} label="Job match" caption="No job description added" tone="none" />
            </div>
          )}
        </div>
        <div className="card score-card stats">
          <div className="stat"><span className="stat-number">{analysis.detectedSections.length}/7</span><span className="muted small">sections found</span></div>
          <div className="stat"><span className="stat-number">{match ? match.matchedSkills.length : "—"}</span><span className="muted small">matched skills</span></div>
          <div className="stat"><span className="stat-number">{match ? match.missingSkills.length : "—"}</span><span className="muted small">missing skills</span></div>
          <div className="stat"><span className="stat-number">{analysis.suggestions.length}</span><span className="muted small">suggestions</span></div>
        </div>
      </div>

      {/* ---------- Job match ---------- */}
      {match && (
        <div className="grid-2">
          <section className="card">
            <h3>Skills: job vs resume</h3>
            <h4>Matched skills ({match.matchedSkills.length})</h4>
            <SkillTags items={match.matchedSkills.map((s) => s.name)} variant="good" emptyText="No job skills found in your resume." />
            <h4 className="mt">Missing skills ({match.missingSkills.length})</h4>
            <SkillTags items={match.missingSkills.map((s) => s.name)} variant="bad" emptyText="None — your resume covers every recognised job skill." />
            <h4 className="mt">Your other skills ({match.extraSkills.length})</h4>
            <SkillTags items={match.extraSkills} emptyText="None" />
          </section>

          <section className="card">
            <h3>Keyword overlap</h3>
            <p className="muted small">The {match.keywords.length} most frequent important words in the job description.</p>
            <h4>Found in your resume ({match.matchedKeywords.length})</h4>
            <SkillTags items={match.matchedKeywords.map((k) => k.word)} variant="good" emptyText="None" />
            <h4 className="mt">Not found ({match.missingKeywords.length})</h4>
            <SkillTags items={match.missingKeywords.map((k) => k.word)} variant="bad" emptyText="None" />
          </section>

          <section className="card">
            <h3>How your match score was calculated</h3>
            <MatchBreakdown match={match} />
          </section>

          <section className="card">
            <h3>Job-specific recommendations</h3>
            <ol className="suggestions plain">
              {match.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ol>
          </section>
        </div>
      )}

      {/* ---------- Resume quality ---------- */}
      <div className="grid-2">
        <section className="card">
          <h3>Improvement suggestions</h3>
          <SuggestionList suggestions={analysis.suggestions} />
        </section>
        <section className="card">
          <h3>Completeness checks</h3>
          <CompletenessBreakdown checks={analysis.completenessChecks} />
        </section>
      </div>

      <section className="card">
        <h3>Extracted information</h3>
        <ResumeDetails analysis={analysis} resumeText={resumeText} />
      </section>

      <section className="card">
        <h3>Recent analyses</h3>
        <RecentAnalyses history={history} onClear={onClearHistory} />
      </section>
    </div>
  );
}

export default DashboardPage;
