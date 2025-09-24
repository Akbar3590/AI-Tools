document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('generateBtn');
  const outputSection = document.getElementById('result');
  const outputDiv = document.getElementById('interviewOutput');

  btn.addEventListener('click', async () => {
    const interviewer = document.getElementById('interviewer').value.trim();
    const interviewee = document.getElementById('interviewee').value.trim();
    const job = document.getElementById('job').value.trim();

    if (!interviewer || !interviewee || !job) {
      outputSection.classList.remove('d-none');
      outputDiv.innerHTML = "❌ Please fill in all the fields.";
      return;
    }

    // Show loading state
    outputSection.classList.remove('d-none');
    outputDiv.innerHTML = "<span class='text-secondary'>⏳ Generating interview... please wait.</span>";

    try {
      const prompt = `
        Simulate a professional interview between ${interviewer} and ${interviewee} applying for the position of ${job}.
        Include at least 5 questions and realistic answers.
        Format:
        Interviewer: [question]
        Interviewee: [answer]
      `;

      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={{SECRET:GOOGLE_GEMINI_KEY}}', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ Unable to generate interview.";
      outputDiv.innerText = text;
    } catch (error) {
      outputDiv.innerText = "❌ Error generating interview. Please try again later.";
    }
  });

    // Copy Button
    document.getElementById('copyBtn').addEventListener('click', () => {
    const outputText = document.getElementById('interviewOutput').innerText;

    if (!outputText.trim()) {
        alert("❌ There's nothing to copy.");
        return;
    }

    navigator.clipboard.writeText(outputText).then(() => {
        alert("✅ Copied to clipboard!");
    }).catch(() => {
        alert("⚠️ Failed to copy. Please try again.");
    });
    });


  // Download Button
  document.getElementById('downloadBtn').addEventListener('click', () => {
    const blob = new Blob([document.getElementById('interviewOutput').innerText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'interview.txt';
    link.click();
  });
});
