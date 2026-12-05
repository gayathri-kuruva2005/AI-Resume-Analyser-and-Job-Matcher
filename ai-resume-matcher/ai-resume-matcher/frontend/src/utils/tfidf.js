// tfidf.js
// TF-IDF and cosine similarity, written in plain JavaScript (no library needed).
//
// TF  (term frequency):    how often a word appears in ONE document.
// IDF (inverse doc. freq.): how rare a word is across ALL documents.
//                           Words that appear everywhere get a lower weight.
// TF-IDF = TF × IDF        -> a "weight" for every word in a document.
//
// Cosine similarity compares two documents' TF-IDF vectors:
// 1.0 = same word distribution, 0.0 = no words in common.

import { tokenize } from "./textProcessing.js";

// Count how many times each stem appears. Also remember a readable word for each stem.
export function termFrequencies(text) {
  const counts = new Map();
  const display = new Map();
  const tokens = tokenize(text);
  for (const { word, stem } of tokens) {
    counts.set(stem, (counts.get(stem) || 0) + 1);
    if (!display.has(stem)) display.set(stem, word);
  }
  return { counts, display, total: tokens.length };
}

// Build TF-IDF vectors for a list of texts.
// We use "smoothed" IDF: idf = ln((1 + N) / (1 + df)) + 1
// so a word that appears in every document still keeps weight 1 (not 0).
// This matters because we usually compare only 2 documents.
export function buildTfidfVectors(texts) {
  const docs = texts.map(termFrequencies);
  const N = docs.length;

  // df = in how many documents does each word appear?
  const df = new Map();
  for (const doc of docs) {
    for (const term of doc.counts.keys()) df.set(term, (df.get(term) || 0) + 1);
  }

  const idf = new Map();
  for (const [term, count] of df) idf.set(term, Math.log((1 + N) / (1 + count)) + 1);

  const vectors = docs.map((doc) => {
    const vector = new Map();
    for (const [term, count] of doc.counts) {
      const tf = count / (doc.total || 1);
      vector.set(term, tf * idf.get(term));
    }
    return vector;
  });

  return { vectors, docs, idf };
}

// Cosine similarity between two vectors (Maps of term -> weight)
export function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (const [term, weight] of a) {
    normA += weight * weight;
    if (b.has(term)) dot += weight * b.get(term);
  }
  for (const weight of b.values()) normB += weight * weight;
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// The most important words in a document (highest TF-IDF weight)
export function topTerms(vector, display, limit = 20) {
  return [...vector.entries()]
    .sort((x, y) => y[1] - x[1])
    .slice(0, limit)
    .map(([stem, weight]) => ({ stem, word: display.get(stem) || stem, weight }));
}
