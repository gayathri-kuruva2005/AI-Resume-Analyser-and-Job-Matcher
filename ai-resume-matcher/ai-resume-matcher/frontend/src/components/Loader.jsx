// Loader.jsx — a spinner with a message
function Loader({ message = "Working…" }) {
  return (
    <div className="loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export default Loader;
