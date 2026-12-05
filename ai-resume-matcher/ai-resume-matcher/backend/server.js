// server.js — the backend, using ONLY Node's built-in modules (no Express, no packages).
//
// What it does:
//   1. GET /api/health  -> tells the frontend the backend is running.
//   2. GET /api/info    -> basic info about the app (version, privacy note).
//   3. If the frontend has been built (frontend/dist exists), it also serves
//      the finished website, so you can run the whole app with ONE command.
//
// Resumes are NOT sent here. All PDF reading and analysis happens in the browser.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 5050;
const DIST_DIR = path.join(__dirname, "..", "frontend", "dist");

// File types we may serve, and the "Content-Type" header for each
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

// Helper: send a JSON response
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

// Helper: serve one file from frontend/dist
function serveStatic(req, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end(
      "Backend is running.\n\n" +
        "During development, open the frontend at http://localhost:5173\n" +
        "(run 'npm run dev' inside the frontend folder).\n\n" +
        "To serve the finished app from here instead, run 'npm run build' inside the frontend folder."
    );
  }

  // Remove the query string (?x=1) and decode %20 etc.
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";

  // Security: make sure the path stays inside the dist folder
  const filePath = path.normalize(path.join(DIST_DIR, urlPath));
  if (!filePath.startsWith(DIST_DIR)) {
    return sendJson(res, 403, { error: "Forbidden" });
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      // Unknown path -> send index.html (lets the React app handle it)
      return fs.readFile(path.join(DIST_DIR, "index.html"), (err2, html) => {
        if (err2) return sendJson(res, 404, { error: "Not found" });
        res.writeHead(200, { "Content-Type": MIME_TYPES[".html"] });
        res.end(html);
      });
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(content);
  });
}

// This function runs for EVERY request that reaches the server
const server = http.createServer((req, res) => {
  console.log(`${new Date().toLocaleTimeString()}  ${req.method} ${req.url}`);

  if (req.method === "GET" && req.url === "/api/health") {
    return sendJson(res, 200, {
      status: "ok",
      message: "Backend is running",
      time: new Date().toISOString(),
    });
  }

  if (req.method === "GET" && req.url === "/api/info") {
    return sendJson(res, 200, {
      name: "AI Resume Analyzer & Job Matcher",
      version: "1.0.0",
      processing: "All resume processing happens in your browser. Resumes are never uploaded.",
    });
  }

  if (req.url.startsWith("/api/")) {
    return sendJson(res, 404, { error: "API route not found" });
  }

  if (req.method === "GET") {
    return serveStatic(req, res);
  }

  sendJson(res, 405, { error: "Method not allowed" });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\nPort ${PORT} is already in use. Close the other program or terminal using it, then try again.\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(fs.existsSync(DIST_DIR)
    ? `Serving the built app at http://localhost:${PORT}`
    : "Frontend not built yet - use the Vite dev server at http://localhost:5173");
});
