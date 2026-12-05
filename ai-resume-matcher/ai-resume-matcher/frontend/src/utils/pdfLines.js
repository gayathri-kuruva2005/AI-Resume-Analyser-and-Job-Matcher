// pdfLines.js
// PDF.js gives us many small pieces of text ("items"), each with a position.
// This function puts them back together into readable lines.
// (It is in its own file so it can be tested without a browser.)

export function itemsToLines(items) {
  // Keep only items that contain text, and remember their x/y position
  const pieces = items
    .filter((item) => typeof item.str === "string" && item.str.trim() !== "")
    .map((item) => ({
      text: item.str,
      x: item.transform[4],
      y: item.transform[5],
      width: item.width || 0,
      height: Math.abs(item.transform[3]) || 10,
    }));

  // Sort from top to bottom (bigger y = higher on the page), then left to right
  pieces.sort((a, b) => b.y - a.y || a.x - b.x);

  const lines = [];
  let current = null;

  for (const piece of pieces) {
    const sameLine = current && Math.abs(current.y - piece.y) < Math.max(2, piece.height * 0.4);
    if (!sameLine) {
      current = { y: piece.y, parts: [piece] };
      lines.push(current);
    } else {
      current.parts.push(piece);
    }
  }

  return lines.map((line) => {
    line.parts.sort((a, b) => a.x - b.x);
    let result = "";
    let lastEnd = null;
    for (const part of line.parts) {
      // add a space when there is a visible gap between two pieces
      if (lastEnd !== null && part.x - lastEnd > 1 && !result.endsWith(" ") && !part.text.startsWith(" ")) {
        result += " ";
      }
      result += part.text;
      lastEnd = part.x + part.width;
    }
    return result.replace(/\s+/g, " ").trim();
  });
}
