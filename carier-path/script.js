// script.js
// Tool built for https://freeaitoolsonline.com/

document.getElementById('generateBtn').addEventListener('click', async () => {
  const career = document.getElementById('careerInput').value.trim();
  const output = document.getElementById('careerOutput');
  const resultSection = document.getElementById('resultSection');
  const loader = document.getElementById('loaderText');

  if (!career) {
    alert('Please enter a career field.');
    return;
  }

  loader.classList.remove('d-none');
  resultSection.classList.add('d-none');
  output.innerText = '';

  const prompt = `
You are a Career Advisor AI. Provide a detailed breakdown for the career path: "${career}".
Return the response in this format:

1. **Career Overview**  
(Explain what this job is and its purpose)

2. **Key Skills Required**  
(List key skills: technical + soft)

3. **Career Progression**  
(Show common growth path: Entry → Mid → Senior → Expert roles)

4. **Salary Range**  
(Give average salary ranges for India, US, and global if applicable)

5. **Top Learning Resources**  
(Provide 3-5 online courses/platforms)

6. **Popular Job Titles**  
(List 5 roles related to this career)
`;

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={{SECRET:GOOGLE_GEMINI_KEY}}", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Something went wrong. Try again.';
    output.innerText = reply;
    resultSection.classList.remove('d-none');
  } catch (err) {
    output.innerText = "❌ Failed to fetch data. Check your internet or API key.";
    resultSection.classList.remove('d-none');
  }

  loader.classList.add('d-none');
});

// Copy Button
document.getElementById('copyBtn').addEventListener('click', () => {
  const text = document.getElementById('careerOutput').innerText;
  navigator.clipboard.writeText(text);
  alert("Copied to clipboard!");
});

// Download Button
document.getElementById('downloadBtn').addEventListener('click', () => {
  const text = document.getElementById('careerOutput').innerText;
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'career-path.txt';
  link.click();
});
