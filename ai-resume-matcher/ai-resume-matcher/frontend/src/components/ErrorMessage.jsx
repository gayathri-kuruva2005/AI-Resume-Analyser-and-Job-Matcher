// ErrorMessage.jsx — shows an error in a red box (renders nothing if no error)
function ErrorMessage({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      <span>{message}</span>
      {onClose && (
        <button type="button" className="alert-close" onClick={onClose} aria-label="Dismiss error">
          ×
        </button>
      )}
    </div>
  );
}

export default ErrorMessage;
