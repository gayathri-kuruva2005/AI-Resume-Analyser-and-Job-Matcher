// pdfExtractor.js
// Reads a PDF file INSIDE THE BROWSER using PDF.js (free, open source, by Mozilla).
// The resume never leaves the user's computer.

import * as pdfjsLib from "pdfjs-dist";
// "?url" tells Vite to give us the URL of the worker file.
// PDF.js uses this "worker" to parse PDFs in the background.
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { itemsToLines } from "./pdfLines.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export const MAX_FILE_SIZE_MB = 5;

// Check the file before we even try to read it.
// Returns an error message, or null if the file is OK.
export function validatePdfFile(file) {
  if (!file) return "Please choose a PDF file.";
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isPdf) return "Only PDF files are supported. Please upload a .pdf resume.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024)
    return `This file is larger than ${MAX_FILE_SIZE_MB} MB. Please upload a smaller PDF.`;
  return null;
}

// Main function: File -> { text, pageCount, wordCount }
// Throws an Error with a friendly message if something goes wrong.
export async function extractTextFromPdf(file) {
  const validationError = validatePdfFile(file);
  if (validationError) throw new Error(validationError);

  const data = new Uint8Array(await file.arrayBuffer());

  const loadingTask = pdfjsLib.getDocument({ data });
  let pdf;
  try {
    pdf = await loadingTask.promise;
  } catch (err) {
    if (err?.name === "PasswordException") {
      throw new Error("This PDF is password-protected. Please remove the password and try again.");
    }
    throw new Error("This file could not be read as a PDF. It may be damaged or not a real PDF.");
  }

  const pageCount = pdf.numPages;
  const pageTexts = [];
  try {
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      pageTexts.push(itemsToLines(content.items).join("\n"));
    }
  } finally {
    await loadingTask.destroy(); // free memory used by PDF.js
  }

  const text = pageTexts.join("\n\n").trim();
  const letters = (text.match(/[a-zA-Z]/g) || []).length;

  // A scanned PDF is just pictures of text, so PDF.js finds (almost) no letters.
  if (letters < 100) {
    throw new Error(
      "We could not find readable text in this PDF. It is probably a scanned image " +
        "or exported as a picture. Please upload a text-based PDF (for example, " +
        "export your resume from Word or Google Docs using 'Save as PDF')."
    );
  }

  return {
    text,
    pageCount,
    wordCount: text.split(/\s+/).filter(Boolean).length,
  };
}
