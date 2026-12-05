// BackendStatus.jsx — small pill that shows whether the Node backend is reachable.
import { useEffect, useState } from "react";

function BackendStatus() {
  const [status, setStatus] = useState("checking");

  // Ask the backend if it is alive (does not change state before the request)
  async function ping() {
    try {
      const response = await fetch("/api/health");
      return response.ok ? "online" : "offline";
    } catch {
      return "offline";
    }
  }

  // Runs when the user clicks the pill
  async function check() {
    setStatus("checking");
    setStatus(await ping());
  }

  // Runs once when the page loads
  useEffect(() => {
    let cancelled = false;
    ping().then((result) => {
      if (!cancelled) setStatus(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const text = { checking: "Checking backend…", online: "Backend online", offline: "Backend offline" }[status];

  return (
    <button
      type="button"
      className={`status-pill status-${status}`}
      onClick={check}
      title="The backend only reports its health. Your resume is processed in your browser. Click to re-check."
    >
      <span className="dot" aria-hidden="true" />
      {text}
    </button>
  );
}

export default BackendStatus;
