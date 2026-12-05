// FileUpload.jsx — drag-and-drop or click to choose a PDF
import { useRef, useState } from "react";
import { MAX_FILE_SIZE_MB } from "../utils/pdfExtractor.js";

function FileUpload({ file, onFileSelected, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function handleFiles(fileList) {
    if (fileList && fileList[0]) onFileSelected(fileList[0]);
  }

  return (
    <div
      className={`dropzone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
      onClick={() => !disabled && inputRef.current.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !disabled && inputRef.current.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!disabled) handleFiles(e.dataTransfer.files);
      }}
      role="button"
      tabIndex={0}
      aria-label="Upload your resume PDF"
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = ""; // lets you choose the same file again
        }}
      />
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M14 2v6h6M12 18v-6M9 15l3-3 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {file ? (
        <>
          <strong className="file-name">{file.name}</strong>
          <span className="muted">{(file.size / 1024).toFixed(0)} KB · click or drop to replace</span>
        </>
      ) : (
        <>
          <strong>Drop your resume PDF here, or click to browse</strong>
          <span className="muted">Text-based PDF, up to {MAX_FILE_SIZE_MB} MB</span>
        </>
      )}
    </div>
  );
}

export default FileUpload;
