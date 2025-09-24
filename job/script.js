// script.js
// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = document.getElementById('analyzeBtn');
  const loaderText = document.getElementById('loaderText');
  const jobRole = document.getElementById('jobRole');
  const yourSkills = document.getElementById('yourSkills');
  const analysisOutput = document.getElementById('analysisOutput');
  const resultContainer = document.getElementById('resultContainer');
  const copyBtn = document.getElementById('copyAnalysisBtn');
  const downloadBtn = document.getElementById('downloadAnalysisBtn');

  analyzeBtn.addEventListener('click', async () => {
    const role = jobRole.value.trim();
    const skills = yourSkills.value.trim();

    if (!role || !skills) {
      alert('Please enter both the job role and your skills.');
      return;
    }

    resultContainer.classList.add('d-none');
    loaderText.classList.remove('d-none');
    analysisOutput.innerHTML = '';

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Evaluate if I am ready for the job role of "${role}". My background: ${skills}. Provide constructive feedback and suggest any improvements or missing skills.`
            }]
          }]
        })
      });

      const data = await response.json();
      const output = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not analyze at the moment. Please try again.';

      analysisOutput.innerText = output;
      resultContainer.classList.remove('d-none');
    } catch (err) {
      analysisOutput.innerText = '⚠️ Error retrieving analysis.';
      resultContainer.classList.remove('d-none');
    } finally {
      loaderText.classList.add('d-none');
    }
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(analysisOutput.innerText).then(() => {
      alert('Analysis copied to clipboard!');
    });
  });

  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([analysisOutput.innerText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'job-readiness-analysis.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});
