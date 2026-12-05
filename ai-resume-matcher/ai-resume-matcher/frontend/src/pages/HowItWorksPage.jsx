// HowItWorksPage.jsx — honest explanation of the algorithms
function HowItWorksPage() {
  return (
    <div className="card prose">
      <h2>How it works</h2>
      <p>
        This app uses <strong>transparent rules and classic text-matching algorithms</strong>, not
        generative AI. Everything runs in your browser, so your resume is never sent anywhere.
      </p>

      <h3>1. Reading the PDF</h3>
      <p>
        <strong>PDF.js</strong> (an open-source library by Mozilla) reads the text inside your PDF.
        Scanned PDFs are only images of text, so there is nothing to read. In that case the app tells
        you to export a text-based PDF instead. Two-column layouts may have their columns merged
        line by line.
      </p>

      <h3>2. Resume analysis</h3>
      <ul>
        <li><strong>Sections</strong> are found by looking for common headings such as "Education", "Projects" or "Technical Skills".</li>
        <li><strong>Skills</strong> are matched against a predefined list of about 130 skills in 8 categories, including common spellings ("Node.js", "nodejs").</li>
        <li><strong>Contact details</strong> (email, phone, LinkedIn, GitHub) are found with regular expressions.</li>
        <li>The <strong>completeness score</strong> adds up points from 11 checks. You can see each check on the dashboard.</li>
      </ul>

      <h3>3. Job matching</h3>
      <p>The match score is a weighted average of three parts:</p>
      <ul>
        <li><strong>Skill coverage (50%)</strong>: how many of the job's recognised skills appear in your resume.</li>
        <li><strong>Keyword coverage (30%)</strong>: how many of the job description's 20 most frequent important words appear in your resume. Words are lightly "stemmed", so "developed" counts the same as "develop".</li>
        <li>
          <strong>Text similarity (20%)</strong>: <em>TF-IDF</em> gives every word a weight. The weight is higher when a word
          is frequent in one document but not common to both. <em>Cosine similarity</em> then measures how alike the two
          weighted word lists are, from 0 (nothing in common) to 1 (identical).
        </li>
      </ul>
      <p>If the job description has no recognised skills, the weights become 60% keywords and 40% similarity.</p>

      <h3>What the scores are not</h3>
      <p>
        The scores measure how closely your resume's wording lines up with the job description. They
        are <strong>not</strong> a probability of being shortlisted or hired, and real recruiters and
        applicant tracking systems each work differently. Use the results as a checklist, and only
        add skills you really have.
      </p>
    </div>
  );
}

export default HowItWorksPage;
