// resumeAnalyzer.js
// Rule-based resume analysis. No AI model is used here — just clear rules
// that you can read, understand and change.

import { extractSkills, groupSkillsByCategory } from "./skills.js";
import { countWords } from "./textProcessing.js";

// Words that usually start a resume section (headings)
const SECTION_HEADINGS = {
  summary: ["summary", "professional summary", "profile", "objective", "career objective", "about me", "about"],
  education: ["education", "academic background", "academics", "educational qualifications", "academic qualifications", "qualifications"],
  experience: ["experience", "work experience", "professional experience", "employment", "employment history", "internship", "internships", "work history", "internship experience"],
  projects: ["projects", "academic projects", "personal projects", "key projects", "project", "project experience"],
  skills: ["skills", "technical skills", "key skills", "core skills", "skills summary", "technologies", "tech stack", "core competencies"],
  certifications: ["certifications", "certification", "certificates", "courses", "licenses and certifications", "certifications and courses"],
  achievements: ["achievements", "awards", "honors", "honours", "accomplishments", "awards and achievements", "extracurricular activities", "activities", "leadership", "positions of responsibility"],
};

// Human-friendly names for each section
export const SECTION_LABELS = {
  summary: "Summary / Objective",
  education: "Education",
  experience: "Experience",
  projects: "Projects",
  skills: "Skills",
  certifications: "Certifications",
  achievements: "Achievements / Activities",
};

// Is this line a section heading? Returns the section key or null.
function detectHeading(line) {
  const clean = line
    .toLowerCase()
    .replace(/[^a-z&\s]/g, " ")
    .replace(/&/g, "and")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean || clean.split(" ").length > 5) return null; // headings are short
  for (const [key, names] of Object.entries(SECTION_HEADINGS)) {
    if (names.includes(clean)) return key;
  }
  return null;
}

// Split the resume into sections using the headings we find.
export function splitIntoSections(text) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const sections = { header: [] };
  let currentKey = "header";

  for (const line of lines) {
    // Case 1: "Technical Skills: React, Node.js" -> heading + content on one line
    const inline = line.match(/^([A-Za-z &]{3,40}):\s*(.+)$/);
    const inlineHeading = inline ? detectHeading(inline[1]) : null;
    if (inlineHeading) {
      currentKey = inlineHeading;
      if (!sections[currentKey]) sections[currentKey] = [];
      sections[currentKey].push(inline[2]);
      continue;
    }

    // Case 2: the whole line is a heading, e.g. "EDUCATION"
    const heading = detectHeading(line);
    if (heading) {
      currentKey = heading;
      if (!sections[currentKey]) sections[currentKey] = [];
    } else {
      if (!sections[currentKey]) sections[currentKey] = [];
      sections[currentKey].push(line);
    }
  }
  return sections;
}

// Find email, phone and profile links
export function extractContactInfo(text) {
  const email = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  // Phone: any run of digits/spaces/dashes/brackets that contains 10–13 digits
  const phoneCandidates = text.match(/\+?\(?\d[\d\s().-]{8,18}\d/g) || [];
  const linkedin = text.match(/(https?:\/\/)?(www\.)?linkedin\.com\/[^\s|,]+/i);
  const github = text.match(/(https?:\/\/)?(www\.)?github\.com\/[^\s|,]+/i);
  const website = text.match(/https?:\/\/(?!(www\.)?(linkedin|github)\.com)[^\s|,]+|[a-z0-9-]+\.(vercel\.app|netlify\.app|github\.io)[^\s|,]*/i);

  const phoneNumber =
    phoneCandidates
      .map((c) => c.trim())
      .find((c) => {
        const digits = c.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 13 && !/\b(19|20)\d{2}\s*-\s*(19|20)\d{2}\b/.test(c);
      }) || null;

  return {
    email: email ? email[0] : null,
    phone: phoneNumber,
    linkedin: linkedin ? linkedin[0] : null,
    github: github ? github[0] : null,
    website: website ? website[0] : null,
  };
}

// Pull out degree names and CGPA/GPA/percentage from the education section
export function extractEducation(sectionLines, fullText) {
  const source = sectionLines.length ? sectionLines.join("\n") : fullText;
  const degreeRegex =
    /\b(B\.?\s?Tech|M\.?\s?Tech|B\.?E\.?|M\.?E\.?|B\.?Sc|M\.?Sc|B\.?C\.?A|M\.?C\.?A|B\.?Com|M\.?Com|B\.?B\.?A|M\.?B\.?A|Ph\.?D|Bachelor(?:'s)?(?: of [A-Za-z ]+)?|Master(?:'s)?(?: of [A-Za-z ]+)?|Diploma|Intermediate|Higher Secondary|Senior Secondary|SSC|HSC|CBSE|12th|10th|Class XII|Class X)\b/gi;
  const degrees = [...new Set((source.match(degreeRegex) || []).map((d) => d.trim()))];

  const gpa = source.match(/\b(CGPA|GPA|SGPA)\s*[:-]?\s*(\d{1,2}(\.\d{1,2})?)(\s*\/\s*\d{1,2}(\.\d)?)?/i);
  const percentage = source.match(/\b(\d{2}(\.\d{1,2})?)\s?%/);

  return {
    degrees,
    gpa: gpa ? gpa[0].replace(/\s+/g, " ") : null,
    percentage: percentage ? percentage[0] : null,
    lines: sectionLines.slice(0, 8),
  };
}

// Count bullet points / lines that contain numbers (impact metrics)
function countMetrics(lines) {
  return lines.filter((l) => /\d+(\.\d+)?\s?(%|\+|x\b|k\b|users|clients|ms\b|seconds|hours|lakh|crore|million)/i.test(l)).length;
}

const ACTION_VERBS = [
  "built", "developed", "designed", "implemented", "created", "led", "optimized", "improved",
  "reduced", "increased", "deployed", "automated", "engineered", "launched", "integrated",
  "architected", "analyzed", "delivered", "migrated", "streamlined", "managed", "collaborated",
];
const WEAK_PHRASES = ["responsible for", "worked on", "helped with", "duties included", "involved in", "assisted in"];

// ------------------------------------------------------------------
// The main analysis function. Takes resume text, returns a full report.
// ------------------------------------------------------------------
export function analyzeResume(text) {
  const sections = splitIntoSections(text);
  const contact = extractContactInfo(text);
  const skills = extractSkills(text);
  const wordCount = countWords(text);
  const lowerText = text.toLowerCase();

  const has = (key) => Array.isArray(sections[key]) && sections[key].length > 0;
  const detectedSections = Object.keys(SECTION_LABELS).filter(has);
  const missingSections = Object.keys(SECTION_LABELS).filter((k) => !has(k));

  const education = extractEducation(sections.education || [], text);
  const experienceLines = sections.experience || [];
  const projectLines = sections.projects || [];
  const workLines = [...experienceLines, ...projectLines];

  const metricsCount = countMetrics(workLines);
  const actionVerbsUsed = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(text));
  const weakPhrasesUsed = WEAK_PHRASES.filter((p) => lowerText.includes(p));

  // ---------------- Completeness score (out of 100) ----------------
  // Every rule and its points are listed here so the score is transparent.
  const checks = [
    { label: "Email address", points: 10, passed: !!contact.email },
    { label: "Phone number", points: 5, passed: !!contact.phone },
    { label: "LinkedIn, GitHub or portfolio link", points: 5, passed: !!(contact.linkedin || contact.github || contact.website) },
    { label: "Summary / objective section", points: 10, passed: has("summary") },
    { label: "Education section", points: 15, passed: has("education") },
    { label: "Experience / internship section", points: 15, passed: has("experience") },
    { label: "Projects section", points: 15, passed: has("projects") },
    { label: "Skills section", points: 10, passed: has("skills") },
    { label: "At least 8 recognised skills", points: 5, passed: skills.length >= 8 },
    { label: "Certifications or achievements", points: 5, passed: has("certifications") || has("achievements") },
    { label: "Length between 300 and 1000 words", points: 5, passed: wordCount >= 300 && wordCount <= 1000 },
  ];
  const completenessScore = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);

  // ---------------- Suggestions ----------------
  const suggestions = [];
  const add = (priority, text) => suggestions.push({ priority, text });

  if (!contact.email) add("high", "Add a professional email address at the top of your resume.");
  if (!contact.phone) add("medium", "Add a phone number so recruiters can reach you quickly.");
  if (!contact.linkedin) add("medium", "Add your LinkedIn profile URL.");
  if (!contact.github && skills.some((s) => s.category !== "Soft Skills"))
    add("low", "Add a GitHub link so reviewers can see your code.");
  if (!has("summary")) add("medium", "Add a 2–3 line summary describing your focus area, key skills and the role you want.");
  if (!has("education")) add("high", "Add an Education section with your degree, institution, years and CGPA/percentage.");
  if (!has("experience")) add("high", "Add an Experience or Internship section. If you have none yet, highlight projects, freelance work or volunteering.");
  if (!has("projects")) add("high", "Add a Projects section with 2–4 projects: what you built, the tech stack and the result.");
  if (!has("skills")) add("high", "Add a dedicated Skills section grouped by category (Languages, Frameworks, Tools).");
  if (skills.length < 8) add("medium", `Only ${skills.length} recognised skills were found. List the technologies you genuinely know.`);
  if (!has("certifications") && !has("achievements"))
    add("low", "Consider adding certifications, awards, hackathons or leadership roles.");
  if (workLines.length > 0 && metricsCount < 2)
    add("high", "Quantify your impact with numbers (e.g. 'reduced load time by 40%', 'served 500+ users').");
  if (weakPhrasesUsed.length > 0)
    add("medium", `Replace weak phrases (${weakPhrasesUsed.map((p) => `"${p}"`).join(", ")}) with strong action verbs such as "built", "led" or "optimized".`);
  if (actionVerbsUsed.length < 4)
    add("medium", "Start bullet points with action verbs (built, designed, implemented, optimized, deployed).");
  if (wordCount < 300) add("medium", `Your resume has about ${wordCount} words. Add more detail to projects and experience (aim for 300–1000 words).`);
  if (wordCount > 1000) add("medium", `Your resume has about ${wordCount} words. Consider trimming to the most relevant content (1–2 pages).`);
  if (!education.gpa && !education.percentage && has("education"))
    add("low", "If your grades are good, mention your CGPA or percentage in the Education section.");

  const order = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => order[a.priority] - order[b.priority]);

  return {
    wordCount,
    contact,
    skills,
    skillsByCategory: groupSkillsByCategory(skills),
    sections,
    detectedSections,
    missingSections,
    education,
    experience: experienceLines.slice(0, 12),
    projects: projectLines.slice(0, 12),
    metricsCount,
    actionVerbsUsed,
    weakPhrasesUsed,
    completenessScore,
    completenessChecks: checks,
    suggestions,
  };
}
