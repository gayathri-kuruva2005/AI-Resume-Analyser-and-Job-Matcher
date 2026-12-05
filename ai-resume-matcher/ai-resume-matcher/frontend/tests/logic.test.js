// logic.test.js — automatic tests for the analysis logic.
// Uses Node's BUILT-IN test runner (no extra packages). Run with:  npm test

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { extractSkills } from "../src/utils/skills.js";
import { analyzeResume, extractContactInfo } from "../src/utils/resumeAnalyzer.js";
import { matchResumeToJob, validateJobDescription } from "../src/utils/jobMatcher.js";
import { buildTfidfVectors, cosineSimilarity } from "../src/utils/tfidf.js";
import { stem, tokenize } from "../src/utils/textProcessing.js";
import { buildReport } from "../src/utils/report.js";

const SAMPLE_RESUME = `Ananya Rao
ananya.rao@example.com | +91 98765 43210 | github.com/ananya-demo
SUMMARY
Computer Science student focused on full-stack web development.
EDUCATION
B.Tech in Computer Science, Example Institute 2022 - 2026
CGPA: 8.4/10
EXPERIENCE
Web Developer Intern
- Built 12 REST API endpoints using Node.js and Express.js, serving 2,000+ users.
- Developed React components, reducing load time by 35%.
PROJECTS
Campus Event Portal (React, Node.js, MongoDB)
- Implemented registration for 800+ students and deployed on Vercel.
TECHNICAL SKILLS
JavaScript, Java, C++, SQL, Python, HTML, CSS, Git, GitHub, PostgreSQL
CERTIFICATIONS
Responsive Web Design`;

const SAMPLE_JD = readFileSync(new URL("../public/sample-job-description.txt", import.meta.url), "utf8");

test("skills: finds aliases and respects word boundaries", () => {
  const names = extractSkills("I use ReactJS, nodejs and JavaScript daily").map((s) => s.name);
  assert.ok(names.includes("React"));
  assert.ok(names.includes("Node.js"));
  assert.ok(names.includes("JavaScript"));
  assert.ok(!names.includes("Java"), "'Java' must not match inside 'JavaScript'");
});

test("skills: handles symbols like C++ and C#", () => {
  const names = extractSkills("Languages: C++, C#, Go lang").map((s) => s.name);
  assert.ok(names.includes("C++"));
  assert.ok(names.includes("C#"));
  assert.ok(names.includes("Go"));
});

test("contact: email and phone, but not year ranges", () => {
  const c = extractContactInfo("a.b@mail.com | +91 98765 43210");
  assert.equal(c.email, "a.b@mail.com");
  assert.equal(c.phone, "+91 98765 43210");
  assert.equal(extractContactInfo("B.Tech 2022 - 2026 2023 - 2027").phone, null);
});

test("stemming: similar word forms share a stem", () => {
  assert.equal(stem("developed"), stem("developing"));
  assert.equal(stem("collaborate"), stem("collaborated"));
  assert.equal(stem("node.js"), "node.js");
  assert.ok(tokenize("the and of").length === 0, "stop words removed");
});

test("cosine similarity: identical = 1, unrelated = 0", () => {
  const same = buildTfidfVectors(["react node developer", "react node developer"]);
  assert.ok(Math.abs(cosineSimilarity(same.vectors[0], same.vectors[1]) - 1) < 1e-9);
  const diff = buildTfidfVectors(["react node developer", "chef kitchen recipes"]);
  assert.equal(cosineSimilarity(diff.vectors[0], diff.vectors[1]), 0);
});

test("resume analysis: sections, skills and score", () => {
  const a = analyzeResume(SAMPLE_RESUME);
  for (const s of ["summary", "education", "experience", "projects", "skills", "certifications"]) {
    assert.ok(a.detectedSections.includes(s), `should detect ${s}`);
  }
  assert.equal(a.education.gpa, "CGPA: 8.4/10");
  assert.ok(a.skills.length >= 10);
  assert.ok(a.completenessScore >= 80 && a.completenessScore <= 100);
});

test("resume analysis: empty-ish resume gets low score and suggestions", () => {
  const a = analyzeResume("John Doe\nI like computers.");
  assert.ok(a.completenessScore < 20);
  assert.ok(a.suggestions.some((s) => s.priority === "high"));
  assert.ok(a.missingSections.includes("projects"));
});

test("job matching: score in range with matched and missing skills", () => {
  const m = matchResumeToJob(SAMPLE_RESUME, SAMPLE_JD);
  assert.ok(m.matchScore >= 0 && m.matchScore <= 100);
  assert.ok(m.matchedSkills.some((s) => s.name === "React"));
  assert.ok(m.missingSkills.some((s) => s.name === "Docker"));
  const total = m.parts.reduce((sum, p) => sum + p.contribution, 0);
  assert.equal(m.matchScore, Math.round(total), "score must equal the sum of its parts");
});

test("job matching: better resume scores higher", () => {
  const weak = matchResumeToJob("I am a chef who cooks Italian food in a busy kitchen every day.", SAMPLE_JD);
  const strong = matchResumeToJob(SAMPLE_RESUME, SAMPLE_JD);
  assert.ok(strong.matchScore > weak.matchScore);
});

test("validation: job description must be long enough", () => {
  assert.ok(validateJobDescription(""));
  assert.ok(validateJobDescription("React developer"));
  assert.equal(validateJobDescription(SAMPLE_JD), null);
});

test("report: contains scores and the honesty note", () => {
  const analysis = analyzeResume(SAMPLE_RESUME);
  const match = matchResumeToJob(SAMPLE_RESUME, SAMPLE_JD, analysis.skills);
  const report = buildReport({ fileName: "r.pdf", analysis, match, createdAt: Date.now() });
  assert.ok(report.includes("RESUME COMPLETENESS SCORE"));
  assert.ok(report.includes(`JOB MATCH SCORE: ${match.matchScore}%`));
  assert.ok(report.includes("NOT a probability"));
});
