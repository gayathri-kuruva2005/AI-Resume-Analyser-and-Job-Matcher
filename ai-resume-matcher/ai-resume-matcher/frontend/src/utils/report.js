// report.js
// Builds a plain-text report and lets the user download it as a .txt file.

import { SECTION_LABELS } from "./resumeAnalyzer.js";

const line = (char = "-") => char.repeat(60);
const pct = (value) => `${Math.round(value * 100)}%`;

export function buildReport({ fileName, analysis, match, createdAt }) {
  const out = [];
  out.push(line("="));
  out.push("RESUME ANALYSIS REPORT");
  out.push(line("="));
  out.push(`File:      ${fileName}`);
  out.push(`Generated: ${new Date(createdAt).toLocaleString()}`);
  out.push(`Words:     ${analysis.wordCount}`);
  out.push("");

  out.push("RESUME COMPLETENESS SCORE: " + `${analysis.completenessScore}/100`);
  out.push(line());
  for (const check of analysis.completenessChecks) {
    out.push(`[${check.passed ? "x" : " "}] ${check.label} (${check.passed ? check.points : 0}/${check.points})`);
  }
  out.push("");

  out.push("SECTIONS");
  out.push(line());
  out.push("Found:   " + (analysis.detectedSections.map((k) => SECTION_LABELS[k]).join(", ") || "none"));
  out.push("Missing: " + (analysis.missingSections.map((k) => SECTION_LABELS[k]).join(", ") || "none"));
  out.push("");

  out.push("CONTACT DETAILS");
  out.push(line());
  for (const [key, value] of Object.entries(analysis.contact)) {
    out.push(`${key.padEnd(9)} ${value || "not found"}`);
  }
  out.push("");

  out.push(`SKILLS FOUND (${analysis.skills.length})`);
  out.push(line());
  for (const [category, names] of Object.entries(analysis.skillsByCategory)) {
    out.push(`${category}: ${names.join(", ")}`);
  }
  out.push("");

  if (analysis.education.degrees.length || analysis.education.gpa) {
    out.push("EDUCATION");
    out.push(line());
    if (analysis.education.degrees.length) out.push("Degrees: " + analysis.education.degrees.join(", "));
    if (analysis.education.gpa) out.push("Grade:   " + analysis.education.gpa);
    out.push("");
  }

  if (match) {
    out.push(`JOB MATCH SCORE: ${match.matchScore}% (${match.matchLabel.label})`);
    out.push(line());
    for (const part of match.parts) {
      if (part.weight === 0) continue;
      out.push(`${part.label}: ${pct(part.value)} x weight ${part.weight} = ${part.contribution.toFixed(1)} points`);
      out.push(`   ${part.detail}`);
    }
    out.push("");
    out.push("Matched skills: " + (match.matchedSkills.map((s) => s.name).join(", ") || "none"));
    out.push("Missing skills: " + (match.missingSkills.map((s) => s.name).join(", ") || "none"));
    out.push("Matched keywords: " + (match.matchedKeywords.map((k) => k.word).join(", ") || "none"));
    out.push("Missing keywords: " + (match.missingKeywords.map((k) => k.word).join(", ") || "none"));
    out.push("");
    out.push("JOB-SPECIFIC RECOMMENDATIONS");
    out.push(line());
    match.recommendations.forEach((r, i) => out.push(`${i + 1}. ${r}`));
    out.push("");
  }

  out.push("RESUME IMPROVEMENT SUGGESTIONS");
  out.push(line());
  if (analysis.suggestions.length === 0) out.push("No major issues found.");
  analysis.suggestions.forEach((s, i) => out.push(`${i + 1}. [${s.priority.toUpperCase()}] ${s.text}`));
  out.push("");

  out.push(line("="));
  out.push("NOTE: These scores come from transparent rules and keyword matching");
  out.push("(TF-IDF + cosine similarity). They are NOT a probability of being");
  out.push("hired. Use them as a checklist, not a verdict.");
  out.push(line("="));
  return out.join("\n");
}

export function downloadTextFile(content, fileName) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
