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
      alert('Please enter a brand or product description.');
      return;
    }

    loader.classList.remove('d-none');
    outputContainer.classList.add('d-none');
    output.value = '';

    try {
      const prompt = `Generate a short, catchy slogan for the following brand or product: "${brand}". Provide only 4 slogan without quotes or explanation.`;
      
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });

   const data = await response.json();
const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Something went wrong. Try again.";

// Format slogans into individual blocks with larger font
const slogans = rawText.split(/\n+/).filter(line => line.trim() !== '');
output.innerHTML = slogans.map(line => `
  <div class="alert alert-secondary fw-semibold text-center" style="border-radius: 8px; font-size: 2rem; color:green;">
    ${line.trim()}
  </div>
`).join('');
outputContainer.classList.remove('d-none');

    } catch (error) {
      output.value = 'Error generating slogan. Please try again later.';
      outputContainer.classList.remove('d-none');
    } finally {
      loader.classList.add('d-none');
    }
  });

copyBtn.addEventListener('click', () => {
  navigator.clipboard.writeText(output.innerText).then(() => {
    // Change button text to "Copied!"
    const originalText = copyBtn.innerText;
    copyBtn.innerText = 'Copied!';
    copyBtn.classList.remove('btn-outline-primary');
    copyBtn.classList.add('btn-success');

    // Revert after 2 seconds
    setTimeout(() => {
      copyBtn.innerText = originalText;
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
  a.download = 'slogan.txt';
  a.click();
  URL.revokeObjectURL(url);
});

});