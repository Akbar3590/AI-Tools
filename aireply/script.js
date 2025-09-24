// script.js
// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const loaderText = document.getElementById('loaderText');
  const contextInput = document.getElementById('contextInput');
  const toneSelect = document.getElementById('toneSelect');
  const replyContainer = document.getElementById('replyContainer');
  const repliesList = document.getElementById('repliesList');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');

  generateBtn.addEventListener('click', async () => {
    const context = contextInput.value.trim();
    const tone = toneSelect.value;

    if (!context) {
      alert('Please enter an email or comment.');
      return;
    }

    repliesList.innerHTML = '';
    replyContainer.classList.add('d-none');
    loaderText.classList.remove('d-none');

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Generate a few smart AI replies in a ${tone.toLowerCase()} tone for the following:\n\n"${context}"`
            }]
          }]
        })
      });

      const data = await response.json();
      const candidates = data.candidates || [];

      if (candidates.length === 0) {
        repliesList.innerHTML = '<p class="text-danger">No reply generated. Try refining your input.</p>';
      } else {
        replyContainer.classList.remove('d-none');
        repliesList.innerHTML = '';
        candidates.forEach((candidate, i) => {
          const reply = candidate.content.parts[0].text;
          const div = document.createElement('div');
          div.className = 'mb-3 p-3 bg-white border rounded';
          div.innerHTML = `<strong>Reply ${i + 1}:</strong><br>${reply.replace(/\n/g, '<br>')}`;
          repliesList.appendChild(div);
        });
      }
    } catch (err) {
      repliesList.innerHTML = '<p class="text-danger">⚠️ Error fetching replies. Please try again later.</p>';
    } finally {
      loaderText.classList.add('d-none');
    }
  });

  copyBtn.addEventListener('click', () => {
    const textToCopy = repliesList.innerText;
    navigator.clipboard.writeText(textToCopy).then(() => {
      alert('Replies copied to clipboard!');
    });
  });

  downloadBtn.addEventListener('click', () => {
    const element = document.createElement('a');
    const file = new Blob([repliesList.innerText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'ai-replies.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  });
});
