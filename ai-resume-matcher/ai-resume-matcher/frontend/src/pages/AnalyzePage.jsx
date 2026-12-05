// AnalyzePage.jsx — Step 1: upload resume, Step 2: paste job description, then Analyze.
import FileUpload from "../components/FileUpload.jsx";
import JobDescriptionInput from "../components/JobDescriptionInput.jsx";
import Loader from "../components/Loader.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";

function AnalyzePage({ file, onFileSelected, jobDescription, onJobDescriptionChange, onAnalyze, onLoadSample, loading, loadingMessage, error, onClearError }) {
  return (
    <div className="analyze-page">
      <section className="card">
        <div className="card-head">
          <span className="step">1</span>
          <div>
            <h2>Upload your resume</h2>
            <p className="muted small">The PDF is read inside your browser. It is never uploaded to any server.</p>
          </div>
        </div>
        <FileUpload file={file} onFileSelected={onFileSelected} disabled={loading} />
      </section>

      <section className="card">
        <div className="card-head">
          <span className="step">2</span>
          <div>
            <h2>
              Paste a job description <span className="optional">optional</span>
            </h2>
            <p className="muted small">Add one to get a match score, matched skills and missing skills.</p>
          </div>
        </div>
        <JobDescriptionInput value={jobDescription} onChange={onJobDescriptionChange} disabled={loading} />
      </section>

      <ErrorMessage message={error} onClose={onClearError} />

      <div className="actions">
        {loading ? (
          <Loader message={loadingMessage} />
        ) : (
          <>
            <button type="button" className="btn-primary" onClick={onAnalyze} disabled={!file}>
              {jobDescription.trim() ? "Analyze & match" : "Analyze resume"}
            </button>
            <button type="button" className="btn-secondary" onClick={onLoadSample}>
              Try the sample resume
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default AnalyzePage;
