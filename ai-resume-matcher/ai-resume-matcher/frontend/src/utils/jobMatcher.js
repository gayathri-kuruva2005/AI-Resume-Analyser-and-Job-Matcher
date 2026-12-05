// jobMatcher.js
// Compares a resume with a job description and explains the score.
//
// MATCH SCORE (0–100) = weighted average of three parts:
//   1. Skill coverage   (50%) — share of the job's recognised skills found in the resume
//   2. Keyword coverage (30%) — share of the job's top 20 keywords found in the resume
//   3. Text similarity  (20%) — TF-IDF cosine similarity of the whole texts
//
// If the job description has no recognised skills, part 1 is skipped and
// the weights become 60% keywords + 40% similarity.
//
// IMPORTANT: this is a keyword-based estimate of how well the wording lines up.
// It is NOT a probability of getting hired.

import { extractSkills } from "./skills.js";
import { buildTfidfVectors, cosineSimilarity, termFrequencies } from "./tfidf.js";
import { countWords } from "./textProcessing.js";

export const MIN_JD_WORDS = 30;
const TOP_KEYWORDS = 20;

export function validateJobDescription(jd) {
  const words = countWords(jd);
  if (words === 0) return "Please paste a job description.";
  if (words < MIN_JD_WORDS)
    return `The job description is too short (${words} words). Paste at least ${MIN_JD_WORDS} words for a meaningful comparison.`;
  return null;
}

// Pick the most frequent meaningful words in the job description
function jobKeywords(jdText, skillNamesLower) {
  const { counts, display } = termFrequencies(jdText);
  return [...counts.entries()]
    .filter(([stem]) => stem.length > 2 && !skillNamesLower.has(display.get(stem)))
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, TOP_KEYWORDS)
    .map(([stem, count]) => ({ stem, word: display.get(stem), count }));
}

export function getMatchLabel(score) {
  if (score >= 65) return { label: "Strong match", tone: "good" };
  if (score >= 40) return { label: "Moderate match", tone: "medium" };
  return { label: "Low match", tone: "low" };
}

export function matchResumeToJob(resumeText, jdText, resumeSkills) {
  // ---------- 1. Skills ----------
  const jdSkills = extractSkills(jdText);
  const resumeSkillNames = new Set((resumeSkills || extractSkills(resumeText)).map((s) => s.name));

  const matchedSkills = jdSkills.filter((s) => resumeSkillNames.has(s.name));
  const missingSkills = jdSkills.filter((s) => !resumeSkillNames.has(s.name));
  const jdSkillNames = new Set(jdSkills.map((s) => s.name));
  const extraSkills = [...resumeSkillNames].filter((n) => !jdSkillNames.has(n));

  const skillCoverage = jdSkills.length ? matchedSkills.length / jdSkills.length : null;

  // ---------- 2. Keywords ----------
  const resumeTf = termFrequencies(resumeText);
  const skillWords = new Set(jdSkills.map((s) => s.name.toLowerCase()));
  const keywords = jobKeywords(jdText, skillWords);
  const matchedKeywords = keywords.filter((k) => resumeTf.counts.has(k.stem));
  const missingKeywords = keywords.filter((k) => !resumeTf.counts.has(k.stem));
  const keywordCoverage = keywords.length ? matchedKeywords.length / keywords.length : 0;

  // ---------- 3. TF-IDF cosine similarity ----------
  const { vectors } = buildTfidfVectors([resumeText, jdText]);
  const similarity = cosineSimilarity(vectors[0], vectors[1]);

  // ---------- Final score ----------
  const weights = skillCoverage === null
    ? { skills: 0, keywords: 0.6, similarity: 0.4 }
    : { skills: 0.5, keywords: 0.3, similarity: 0.2 };

  const parts = [
    { key: "skills", label: "Skill coverage", value: skillCoverage ?? 0, weight: weights.skills,
      detail: jdSkills.length ? `${matchedSkills.length} of ${jdSkills.length} job skills found in your resume` : "No recognised skills in the job description — not used" },
    { key: "keywords", label: "Keyword coverage", value: keywordCoverage, weight: weights.keywords,
      detail: `${matchedKeywords.length} of ${keywords.length} top job keywords found in your resume` },
    { key: "similarity", label: "Text similarity (TF-IDF cosine)", value: similarity, weight: weights.similarity,
      detail: `Cosine similarity = ${similarity.toFixed(3)} (0 = nothing in common, 1 = identical wording)` },
  ].map((p) => ({ ...p, contribution: p.value * p.weight * 100 }));

  const matchScore = Math.round(parts.reduce((sum, p) => sum + p.contribution, 0));

  // ---------- Recommendations ----------
  const recommendations = [];
  if (missingSkills.length) {
    recommendations.push(
      `The job mentions these skills that were not found in your resume: ${missingSkills.slice(0, 8).map((s) => s.name).join(", ")}. ` +
        "If you genuinely have them, add them to your Skills section and show where you used them."
    );
    recommendations.push("For skills you do not have yet, consider a short course or a small project before applying to similar roles.");
  }
  if (missingKeywords.length) {
    recommendations.push(
      `Important job keywords missing from your resume: ${missingKeywords.slice(0, 8).map((k) => k.word).join(", ")}. ` +
        "Use the job's own wording where it honestly describes your work."
    );
  }
  if (similarity < 0.2)
    recommendations.push("The overall wording is quite different from the job description. Tailor your summary and project bullets to this role.");
  if (matchedSkills.length)
    recommendations.push(`Highlight your matching skills (${matchedSkills.slice(0, 6).map((s) => s.name).join(", ")}) near the top of your resume.`);
  recommendations.push("Never add skills or experience you do not have — interviewers will ask about them.");

  return {
    matchScore,
    matchLabel: getMatchLabel(matchScore),
    parts,
    jdSkills,
    matchedSkills,
    missingSkills,
    extraSkills,
    keywords,
    matchedKeywords,
    missingKeywords,
    similarity,
    recommendations,
  };
}
