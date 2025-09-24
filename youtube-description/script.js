// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const loader = document.getElementById('loader');
  const output = document.getElementById('output');
  const outputContainer = document.getElementById('outputContainer');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  generateBtn.addEventListener('click', async () => {
    const topic = document.getElementById('videoInput').value.trim();
    if (!topic) {
      alert('Please enter your video topic or content details.');
      return;
    }

    loader.classList.remove('d-none');
    outputContainer.classList.add('d-none');
    output.innerHTML = '';

    try {
      const prompt = `Write a professional, engaging YouTube video description for the following topic: "${topic}". 
Include relevant hashtags, a strong call-to-action, and keep it under 1000 characters.`;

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
      output.innerHTML = `<div class="alert alert-danger">Error generating description. Please try again later.</div>`;
      outputContainer.classList.remove('d-none');
    } finally {
      loader.classList.add('d-none');
    }
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(output.innerText).then(() => {
      const original = copyBtn.innerText;
      copyBtn.innerText = 'Copied!';
      copyBtn.classList.remove('btn-outline-primary');
      copyBtn.classList.add('btn-success');
      setTimeout(() => {
        copyBtn.innerText = original;
        copyBtn.classList.remove('btn-success');
        copyBtn.classList.add('btn-outline-primary');
      }, 2000);
    });
  });

  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([output.innerText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'youtube-description.txt';
    a.click();
    URL.revokeObjectURL(url);
  });
});
