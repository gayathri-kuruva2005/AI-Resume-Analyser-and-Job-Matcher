// storage.js
// Saves small things in the browser's localStorage (free, stays on this computer).
// We wrap every call in try/catch because localStorage can be blocked
// (private browsing, strict privacy settings) and the app must still work.

const KEYS = {
  history: "resumeMatcher.history",
  lastJob: "resumeMatcher.lastJobDescription",
  theme: "resumeMatcher.theme",
};
const MAX_HISTORY = 5;

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable or full — ignore, the app still works without it.
  }
}

// Recent analyses: we store only a SHORT summary, never the full resume text.
export function getHistory() {
  return read(KEYS.history, []);
}

export function addToHistory(entry) {
  const history = [entry, ...getHistory()].slice(0, MAX_HISTORY);
  write(KEYS.history, history);
  return history;
}

export function clearHistory() {
  write(KEYS.history, []);
  return [];
}

export const getLastJobDescription = () => read(KEYS.lastJob, "");
export const saveLastJobDescription = (text) => write(KEYS.lastJob, text);

export const getTheme = () => read(KEYS.theme, "light");
export const saveTheme = (theme) => write(KEYS.theme, theme);
