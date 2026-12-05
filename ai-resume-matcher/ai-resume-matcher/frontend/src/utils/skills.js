// skills.js
// A predefined list of skills, grouped into categories.
// Each skill has a display name and "aliases" — the different ways
// people write it (e.g. "Node.js", "nodejs", "node js").
//
// Want the app to recognise a new skill? Just add it here.

import { escapeRegExp, normalizeText } from "./textProcessing.js";

export const SKILL_CATEGORIES = {
  "Programming Languages": [
    { name: "JavaScript", aliases: ["javascript", "js", "es6", "ecmascript"] },
    { name: "TypeScript", aliases: ["typescript"] },
    { name: "Python", aliases: ["python"] },
    { name: "Java", aliases: ["java"] },
    { name: "C", aliases: ["c", "c language", "c programming"] },
    { name: "C++", aliases: ["c++", "cpp"] },
    { name: "C#", aliases: ["c#", "csharp", "c sharp"] },
    { name: "Go", aliases: ["golang", "go lang"] },
    { name: "Rust", aliases: ["rust"] },
    { name: "Kotlin", aliases: ["kotlin"] },
    { name: "Swift", aliases: ["swift"] },
    { name: "PHP", aliases: ["php"] },
    { name: "Ruby", aliases: ["ruby"] },
    { name: "R", aliases: ["r programming", "r language", "rstudio"] },
    { name: "Scala", aliases: ["scala"] },
    { name: "Dart", aliases: ["dart"] },
    { name: "MATLAB", aliases: ["matlab"] },
    { name: "Bash/Shell", aliases: ["bash", "shell scripting", "shell script"] },
  ],
  Frontend: [
    { name: "HTML", aliases: ["html", "html5"] },
    { name: "CSS", aliases: ["css", "css3"] },
    { name: "React", aliases: ["react", "react.js", "reactjs", "react js"] },
    { name: "Next.js", aliases: ["next.js", "nextjs", "next js"] },
    { name: "Angular", aliases: ["angular", "angularjs", "angular.js"] },
    { name: "Vue.js", aliases: ["vue", "vue.js", "vuejs"] },
    { name: "Redux", aliases: ["redux", "redux toolkit"] },
    { name: "Tailwind CSS", aliases: ["tailwind", "tailwindcss", "tailwind css"] },
    { name: "Bootstrap", aliases: ["bootstrap"] },
    { name: "Sass", aliases: ["sass", "scss"] },
    { name: "jQuery", aliases: ["jquery"] },
    { name: "Vite", aliases: ["vite"] },
    { name: "Webpack", aliases: ["webpack"] },
    { name: "Responsive Design", aliases: ["responsive design", "responsive web design"] },
    { name: "React Native", aliases: ["react native"] },
    { name: "Flutter", aliases: ["flutter"] },
  ],
  Backend: [
    { name: "Node.js", aliases: ["node.js", "nodejs", "node js", "node"] },
    { name: "Express.js", aliases: ["express.js", "expressjs", "express js"] },
    { name: "Django", aliases: ["django"] },
    { name: "Flask", aliases: ["flask"] },
    { name: "FastAPI", aliases: ["fastapi"] },
    { name: "Spring Boot", aliases: ["spring boot", "springboot", "spring framework"] },
    { name: ".NET", aliases: [".net", "dotnet", "asp.net"] },
    { name: "REST APIs", aliases: ["rest api", "rest apis", "restful", "restful api", "restful apis"] },
    { name: "GraphQL", aliases: ["graphql"] },
    { name: "Microservices", aliases: ["microservices", "microservice"] },
    { name: "JWT", aliases: ["jwt", "json web token", "json web tokens"] },
    { name: "OAuth", aliases: ["oauth", "oauth2", "oauth 2.0"] },
    { name: "WebSockets", aliases: ["websocket", "websockets", "socket.io"] },
  ],
  Databases: [
    { name: "SQL", aliases: ["sql"] },
    { name: "MySQL", aliases: ["mysql"] },
    { name: "PostgreSQL", aliases: ["postgresql", "postgres"] },
    { name: "MongoDB", aliases: ["mongodb", "mongo db", "mongoose"] },
    { name: "SQLite", aliases: ["sqlite"] },
    { name: "Redis", aliases: ["redis"] },
    { name: "Firebase", aliases: ["firebase", "firestore"] },
    { name: "Oracle DB", aliases: ["oracle", "pl/sql", "plsql"] },
    { name: "DynamoDB", aliases: ["dynamodb"] },
    { name: "Cassandra", aliases: ["cassandra"] },
    { name: "Elasticsearch", aliases: ["elasticsearch", "elastic search"] },
    { name: "Prisma", aliases: ["prisma"] },
  ],
  "Cloud & DevOps": [
    { name: "AWS", aliases: ["aws", "amazon web services", "ec2", "s3", "lambda"] },
    { name: "Azure", aliases: ["azure", "microsoft azure"] },
    { name: "Google Cloud", aliases: ["gcp", "google cloud", "google cloud platform"] },
    { name: "Docker", aliases: ["docker", "dockerfile", "containerization"] },
    { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
    { name: "CI/CD", aliases: ["ci/cd", "ci cd", "continuous integration", "continuous deployment", "github actions", "jenkins"] },
    { name: "Linux", aliases: ["linux", "ubuntu", "unix"] },
    { name: "Nginx", aliases: ["nginx"] },
    { name: "Terraform", aliases: ["terraform"] },
    { name: "Vercel", aliases: ["vercel"] },
    { name: "Netlify", aliases: ["netlify"] },
  ],
  "Data, AI & ML": [
    { name: "Machine Learning", aliases: ["machine learning", "ml"] },
    { name: "Deep Learning", aliases: ["deep learning", "neural network", "neural networks", "cnn", "rnn", "lstm"] },
    { name: "NLP", aliases: ["nlp", "natural language processing"] },
    { name: "Computer Vision", aliases: ["computer vision", "opencv", "image processing"] },
    { name: "Generative AI / LLMs", aliases: ["llm", "llms", "large language models", "generative ai", "genai", "prompt engineering", "rag"] },
    { name: "TensorFlow", aliases: ["tensorflow", "keras"] },
    { name: "PyTorch", aliases: ["pytorch", "torch"] },
    { name: "scikit-learn", aliases: ["scikit-learn", "sklearn", "scikit learn"] },
    { name: "Pandas", aliases: ["pandas"] },
    { name: "NumPy", aliases: ["numpy"] },
    { name: "Data Analysis", aliases: ["data analysis", "data analytics", "exploratory data analysis", "eda"] },
    { name: "Data Visualization", aliases: ["data visualization", "matplotlib", "seaborn", "plotly", "d3.js", "d3"] },
    { name: "Power BI", aliases: ["power bi", "powerbi"] },
    { name: "Tableau", aliases: ["tableau"] },
    { name: "Excel", aliases: ["excel", "ms excel", "microsoft excel"] },
    { name: "Statistics", aliases: ["statistics", "statistical analysis", "probability"] },
    { name: "Big Data", aliases: ["big data", "hadoop", "spark", "pyspark", "apache spark"] },
  ],
  "Tools & Practices": [
    { name: "Git", aliases: ["git", "version control"] },
    { name: "GitHub", aliases: ["github"] },
    { name: "GitLab", aliases: ["gitlab"] },
    { name: "Postman", aliases: ["postman"] },
    { name: "Jira", aliases: ["jira"] },
    { name: "Figma", aliases: ["figma"] },
    { name: "VS Code", aliases: ["vs code", "vscode", "visual studio code"] },
    { name: "Agile/Scrum", aliases: ["agile", "scrum", "kanban", "sprint planning"] },
    { name: "Unit Testing", aliases: ["unit testing", "unit tests", "jest", "mocha", "junit", "pytest", "vitest"] },
    { name: "Test Automation", aliases: ["selenium", "cypress", "playwright", "test automation"] },
    { name: "Data Structures & Algorithms", aliases: ["data structures", "algorithms", "dsa", "data structures and algorithms"] },
    { name: "OOP", aliases: ["oop", "oops", "object oriented programming", "object-oriented programming", "object oriented"] },
    { name: "System Design", aliases: ["system design", "low level design", "high level design"] },
    { name: "Cloudinary", aliases: ["cloudinary"] },
  ],
  "Soft Skills": [
    { name: "Communication", aliases: ["communication", "communication skills"] },
    { name: "Teamwork", aliases: ["teamwork", "team player", "collaboration", "collaborative"] },
    { name: "Leadership", aliases: ["leadership", "led a team", "team lead"] },
    { name: "Problem Solving", aliases: ["problem solving", "problem-solving", "analytical skills"] },
    { name: "Time Management", aliases: ["time management"] },
    { name: "Adaptability", aliases: ["adaptability", "adaptable", "fast learner", "quick learner"] },
  ],
};

// Build each regular expression ONCE (faster than rebuilding every time).
// The "boundaries" make sure "java" does NOT match inside "javascript",
// and "react" does NOT match inside "reactive".
const SKILL_PATTERNS = [];
for (const [category, skills] of Object.entries(SKILL_CATEGORIES)) {
  for (const skill of skills) {
    const pattern = skill.aliases.map((a) => escapeRegExp(a)).join("|");
    const regex = new RegExp(
      `(?<![a-z0-9+#./])(?:${pattern})(?![a-z0-9+#]|\\.[a-z0-9])`,
      "g"
    );
    SKILL_PATTERNS.push({ name: skill.name, category, regex });
  }
}

// Find every known skill in a piece of text.
// Returns: [{ name, category, count }]
export function extractSkills(text) {
  const normalized = normalizeText(text).replace(/\s*\/\s*/g, "/");
  // also keep a version with "/" turned into spaces, so "html/css" finds both
  const spaced = normalized.replace(/\//g, " ");
  const found = [];

  for (const { name, category, regex } of SKILL_PATTERNS) {
    regex.lastIndex = 0;
    const count1 = (normalized.match(regex) || []).length;
    regex.lastIndex = 0;
    const count2 = (spaced.match(regex) || []).length;
    const count = Math.max(count1, count2);
    if (count > 0) found.push({ name, category, count });
  }
  return found;
}

// Group a list of skills by their category: { "Frontend": ["React", ...], ... }
export function groupSkillsByCategory(skills) {
  const groups = {};
  for (const skill of skills) {
    if (!groups[skill.category]) groups[skill.category] = [];
    groups[skill.category].push(skill.name);
  }
  return groups;
}
