# AI Resume Analyzer & Job Matcher

A free, local web app that reads a PDF resume, analyzes it, and compares it with a job description.

- **100% free.** No API keys, no accounts, no credit card, no paid services.
- **Private.** Your resume is read inside your browser with PDF.js and is never uploaded anywhere.
- **Transparent.** Every score is calculated by rules you can read in `frontend/src/utils/`.

> The analysis uses rule-based checks, keyword matching, TF-IDF and cosine similarity.
> It is **not** generative AI, and the match score is **not** a probability of getting hired.

---

## Features

| Area | What it does |
|---|---|
| Resume analyzer | Upload a PDF, extract text, detect sections, skills (about 130 in 8 categories), contact details, education and CGPA, projects and experience |
| Completeness score | 0–100 from 11 visible checks, plus a list of missing sections |
| Suggestions | Prioritized tips (high / medium / low), e.g. "quantify your impact" or "replace weak phrases" |
| Job matcher | Paste a job description to get a match %, matched and missing skills, keyword overlap and recommendations |
| Dashboard | Score rings, skill chips, score breakdown, extracted info, recent analyses |
| Report | Download a full `.txt` report |
| Extras | Dark mode, mobile layout, sample resume button, scanned-PDF detection, localStorage history |

## Project structure

```
ai-resume-matcher/
├── package.json              helper scripts (run from this folder)
├── README.md
├── backend/
│   ├── package.json
│   └── server.js             Node built-in http module: /api/health, /api/info, serves the built app
├── sample-data/
│   ├── sample-resume.pdf     a fictional resume for testing
│   └── sample-job-description.txt
└── frontend/
    ├── package.json
    ├── vite.config.js        dev server + /api proxy to the backend
    ├── index.html
    ├── public/               favicon + sample files (used by "Try the sample resume")
    ├── tests/
    │   └── logic.test.js     automatic tests (Node's built-in test runner)
    └── src/
        ├── main.jsx          React entry point
        ├── App.jsx           app state, tabs, analyze flow
        ├── App.css           all styles (light + dark)
        ├── pages/
        │   ├── AnalyzePage.jsx
        │   ├── DashboardPage.jsx
        │   └── HowItWorksPage.jsx
        ├── components/       small reusable UI pieces
        └── utils/
            ├── pdfExtractor.js    PDF.js text extraction + validation
            ├── pdfLines.js        rebuilds lines from PDF text pieces
            ├── textProcessing.js  normalize, tokenize, stop words, stemming
            ├── skills.js          skill dictionary + skill extraction
            ├── resumeAnalyzer.js  sections, contact, education, score, suggestions
            ├── tfidf.js           TF-IDF vectors + cosine similarity
            ├── jobMatcher.js      match score + recommendations
            ├── report.js          .txt report builder + download
            └── storage.js         localStorage helpers
```

## Requirements

- **Node.js 20.19+ or 22.12+** (check with `node -v`)
- VS Code (or any editor) and a modern browser

## Run it (development mode: two terminals)

```bash
# 1) install frontend packages (first time only)
cd frontend
npm install

# 2) Terminal 1: start the frontend
npm run dev
```

```bash
# 3) Terminal 2: start the backend (from the project folder)
cd backend
node server.js
```

Open **http://localhost:5173**.

## Run it (one command, after building)

```bash
cd frontend
npm run build
cd ../backend
node server.js
```

Open **http://localhost:5050**. The backend serves the finished app.

## Test it

```bash
cd frontend
npm test
```

You should see 11 tests passing (`# pass 11`, `# fail 0`).

## How the scores work

**Completeness (0–100):** email 10, phone 5, profile link 5, summary 10, education 15,
experience 15, projects 15, skills section 10, 8+ skills 5, certifications/achievements 5,
300–1000 words 5.

**Match score (0–100) =**
- 50% × skill coverage (job skills found in resume ÷ job skills), plus
- 30% × keyword coverage (top-20 job keywords found ÷ 20), plus
- 20% × TF-IDF cosine similarity of the two texts.

If the job description has no recognised skills: 60% keywords + 40% similarity.

## Limitations

- **Scanned PDFs** (images of text) can't be read. The app detects this and asks for a text-based PDF.
  Free OCR (for example Tesseract.js) is a possible future addition, but it is slow and less accurate.
- **Two-column resumes** may have their columns merged line by line, which can confuse section detection.
- Skills are detected only if they appear in the dictionary in `frontend/src/utils/skills.js`. Add more there.
- Keyword matching doesn't understand meaning. "Built APIs" and "backend development" are different words to it.

## Customize

- Add skills: `frontend/src/utils/skills.js`
- Change score weights: `frontend/src/utils/jobMatcher.js` (top of the file) and `resumeAnalyzer.js` (`checks`)
- Change colors: the variables at the top of `frontend/src/App.css`

## Troubleshooting

| Problem | Fix |
|---|---|
| `'npm' is not recognized` | Install Node.js LTS from nodejs.org, then restart VS Code |
| PowerShell: "running scripts is disabled" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use Command Prompt |
| "Backend offline" pill | Start the backend (`node server.js` in `backend`). The analysis still works without it |
| `Port 5050 is already in use` | Close the other terminal running the backend, or use `PORT=5051 node server.js` and update `vite.config.js` |
| Port 5173 in use | Vite will pick 5174, so open the URL it prints |
| `vite: not found` / missing module | Run `npm install` inside `frontend` |
| "We could not find readable text" | The PDF is scanned. Export your resume from Word or Google Docs as PDF |

## License

MIT. Free to use and modify.
