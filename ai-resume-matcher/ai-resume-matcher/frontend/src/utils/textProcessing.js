// textProcessing.js
// Small helpers for cleaning text and splitting it into words ("tokens").
// Everything here is plain JavaScript — no libraries, no internet.

// Common English words that carry little meaning for matching.
export const STOP_WORDS = new Set(
  `a about above after again against all also am an and any are as at be because been
  before being below between both but by can could did do does doing down during each
  etc few for from further get gets had has have having he her here hers herself him
  himself his how i if in into is it its itself just like may me might more most must my
  myself no nor not now of off on once only or other our ours ourselves out over own per
  same shall she should so some such than that the their theirs them themselves then there
  these they this those through to too under until up upon us very via was we well were
  what when where which while who whom why will with within without would you your yours
  yourself yourselves
  ability able across along always among another apply applicant applicants candidate
  candidates company day days etc every good great ideal including join looking must new
  opportunity plus position preferred required requirements responsibilities role team
  using work working year years strong excellent knowledge understanding experience
  experienced skills skill job description qualifications qualification minimum bonus
  e g i e one two three least based related relevant equivalent within will
  familiarity fundamentals basic nice closely thousands field hands proficiency proficient
  ensure etc must-have good-to-have`
    .split(/\s+/)
    .filter(Boolean)
);

// Lower-case the text and replace odd characters with spaces,
// but keep characters used in tech names: + # . (C++, C#, Node.js)
export function normalizeText(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// A tiny "stemmer": turns similar word forms into one form,
// e.g. "developing", "developed", "develops" -> "develop".
// It is deliberately simple and predictable.
export function stem(word) {
  if (word.length <= 3 || /[^a-z]/.test(word)) return word; // leave "node.js", "c++" alone
  let w = word;
  if (w.endsWith("ies") && w.length > 4) w = w.slice(0, -3) + "y";
  else if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2);
  else if (/(ches|shes|sses|xes)$/.test(w)) w = w.slice(0, -2);
  else if (w.endsWith("s") && !w.endsWith("ss") && w.length > 3) w = w.slice(0, -1);
  // drop a final "e" so "collaborate" and "collaborated" become the same stem
  if (w.endsWith("e") && w.length > 4) w = w.slice(0, -1);
  return w;
}

// Split text into meaningful tokens: lower-case, no stop words,
// no pure numbers, at least 2 characters.
// Returns objects so we can remember the original word for display.
export function tokenize(text) {
  const words = normalizeText(text)
    .replace(/-/g, " ") // "full-stack" -> "full stack"
    .split(" ")
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, "")) // trim dots/dashes at the edges
    .filter((w) => w.length >= 2 && !/^[0-9.]+$/.test(w) && !STOP_WORDS.has(w));

  return words.map((word) => ({ word, stem: stem(word) }));
}

// Count words in a piece of text
export function countWords(text) {
  const matches = (text || "").trim().match(/\S+/g);
  return matches ? matches.length : 0;
}

// Escape a string so it can be used safely inside a RegExp
export function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
