// App.jsx — the main component. It holds the app's state and switches between tabs.
import { useEffect, useState } from "react";
import BackendStatus from "./components/BackendStatus.jsx";
import AnalyzePage from "./pages/AnalyzePage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import HowItWorksPage from "./pages/HowItWorksPage.jsx";
import { extractTextFromPdf, validatePdfFile } from "./utils/pdfExtractor.js";
import { analyzeResume } from "./utils/resumeAnalyzer.js";
import { matchResumeToJob, validateJobDescription } from "./utils/jobMatcher.js";
import { buildReport, downloadTextFile } from "./utils/report.js";
import {
  addToHistory,
  clearHistory,
  getHistory,
  getLastJobDescription,
  getTheme,
  saveLastJobDescription,
  saveTheme,
} from "./utils/storage.js";

const TABS = [
  { id: "analyze", label: "Analyze" },
  { id: "dashboard", label: "Dashboard" },
  { id: "how", label: "How it works" },
];

function App() {
  const [tab, setTab] = useState("analyze");
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState(getLastJobDescription);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(getHistory);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState("");
  const [theme, setTheme] = useState(getTheme);

  // Remember the theme and apply it to the page
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  // Remember the last job description
  useEffect(() => {
    saveLastJobDescription(jobDescription);
  }, [jobDescription]);

  function handleFileSelected(selected) {
    const problem = validatePdfFile(selected);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setFile(selected);
  }

  // Loads the sample resume (public/sample-resume.pdf) and sample job description
  async function handleLoadSample() {
    try {
      setError("");
      const [pdfResponse, jdResponse] = await Promise.all([fetch("/sample-resume.pdf"), fetch("/sample-job-description.txt")]);
      if (!pdfResponse.ok || !jdResponse.ok) throw new Error();
      const blob = await pdfResponse.blob();
      setFile(new File([blob], "sample-resume.pdf", { type: "application/pdf" }));
      setJobDescription(await jdResponse.text());
    } catch {
      setError("Could not load the sample files. Make sure they exist in frontend/public.");
    }
  }

  async function handleAnalyze() {
    setError("");
    if (!file) {
      setError("Please upload a PDF resume first.");
      return;
    }
    const hasJob = jobDescription.trim().length > 0;
    if (hasJob) {
      const jdProblem = validateJobDescription(jobDescription);
      if (jdProblem) {
        setError(jdProblem);
        return;
      }
    }

    setLoading(true);
    try {
      setLoadingMessage("Reading your PDF…");
      const { text } = await extractTextFromPdf(file);

      setLoadingMessage("Analyzing resume…");
      // Small pause so the loading message is visible and the UI can update
      await new Promise((resolve) => setTimeout(resolve, 150));
      const analysis = analyzeResume(text);

      let match = null;
      if (hasJob) {
        setLoadingMessage("Matching with the job description…");
        match = matchResumeToJob(text, jobDescription, analysis.skills);
      }

      const newResult = {
        fileName: file.name,
        resumeText: text,
        analysis,
        match,
        createdAt: Date.now(),
      };
      setResult(newResult);
      setHistory(
        addToHistory({
          id: `${newResult.createdAt}`,
          fileName: file.name,
          createdAt: newResult.createdAt,
          completenessScore: analysis.completenessScore,
          matchScore: match ? match.matchScore : null,
        })
      );
      setTab("dashboard");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.message || "Something went wrong while analyzing the resume.");
    } finally {
      setLoading(false);
      setLoadingMessage("");
    }
  }

  function handleDownload() {
    if (!result) return;
    const report = buildReport(result);
    const baseName = result.fileName.replace(/\.pdf$/i, "");
    downloadTextFile(report, `${baseName}-analysis-report.txt`);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28"><rect x="5" y="2" width="22" height="28" rx="4" fill="currentColor" /><rect x="10" y="9" width="12" height="2.5" rx="1.2" fill="#fff" /><rect x="10" y="15" width="12" height="2.5" rx="1.2" fill="#fff" /><rect x="10" y="21" width="8" height="2.5" rx="1.2" fill="#fff" /></svg>
          </span>
          <div>
            <h1>Resume Analyzer &amp; Job Matcher</h1>
            <p className="muted small">Free · runs locally · no sign-up</p>
          </div>
        </div>
        <div className="topbar-right">
          <BackendStatus />
          <button
            type="button"
            className="icon-button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle dark mode"
            title="Toggle dark mode"
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>
        </div>
      </header>

      <nav className="tabs" aria-label="Main">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
            aria-current={tab === t.id ? "page" : undefined}
          >
            {t.label}
            {t.id === "dashboard" && result && <span className="tab-dot" aria-hidden="true" />}
          </button>
        ))}
      </nav>

      <main>
        {tab === "analyze" && (
          <AnalyzePage
            file={file}
            onFileSelected={handleFileSelected}
            jobDescription={jobDescription}
            onJobDescriptionChange={setJobDescription}
            onAnalyze={handleAnalyze}
            onLoadSample={handleLoadSample}
            loading={loading}
            loadingMessage={loadingMessage}
            error={error}
            onClearError={() => setError("")}
          />
        )}
        {tab === "dashboard" && (
          <DashboardPage
            result={result}
            history={history}
            onClearHistory={() => setHistory(clearHistory())}
            onDownload={handleDownload}
            onGoToAnalyze={() => setTab("analyze")}
          />
        )}
        {tab === "how" && <HowItWorksPage />}
      </main>

      <footer className="footer muted small">
        Scores come from transparent rules, TF-IDF and cosine similarity. They are not a probability of being hired.
      </footer>
    </div>
  );
}

export default App;
