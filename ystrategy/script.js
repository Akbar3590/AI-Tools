// Tool built for https://freeaitoolsonline.com/
document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const loader = document.getElementById('loader');
  const output = document.getElementById('output');
  const outputContainer = document.getElementById('outputContainer');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  generateBtn.addEventListener('click', async () => {
    const brand = document.getElementById('brandInput').value.trim();
    if (!brand) {
      alert('Please enter a brand or business description.');
      return;
    }

    loader.classList.remove('d-none');
    outputContainer.classList.add('d-none');
    output.innerHTML = '';

    try {
      const prompt = `Create a professional social media strategy for: "${brand}". Include the following:
1. Goals
2. Platforms to focus on
3. Posting frequency
4. Content ideas
5. Engagement tactics
Keep it concise and structured.`;

      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Something went wrong. Try again.";
      output.innerHTML = `
        <div class="alert alert-secondary text-start" style="font-size: 1.25rem;">
          ${rawText.replace(/\n/g, '<br>')}
        </div>
      `;
      outputContainer.classList.remove('d-none');
    } catch (error) {
      output.innerHTML = '<div class="alert alert-danger">Error generating strategy. Please try again later.</div>';
      outputContainer.classList.remove('d-none');
    } finally {
      loader.classList.add('d-none');
    }
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(output.innerText).then(() => {
      copyBtn.innerText = 'Copied!';
      setTimeout(() => copyBtn.innerText = 'Copy', 2000);
    });
  });

  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([output.innerText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'social-media-strategy.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
});
