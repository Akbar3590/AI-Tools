// script.js
// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateSpeechBtn');
  const loaderText = document.getElementById('loaderText');
  const speechTopic = document.getElementById('speechTopic');
  const speechTone = document.getElementById('speechTone');
  const audienceType = document.getElementById('audienceType');
  const speechOutput = document.getElementById('speechOutput');
  const speechContainer = document.getElementById('speechContainer');
  const copyBtn = document.getElementById('copySpeechBtn');
  const downloadBtn = document.getElementById('downloadSpeechBtn');

  generateBtn.addEventListener('click', async () => {
    const topic = speechTopic.value.trim();
    const tone = speechTone.value;
    const audience = audienceType.value.trim();

    if (!topic || !audience) {
      alert('Please enter both topic and audience.');
      return;
    }

    speechOutput.innerHTML = '';
    speechContainer.classList.add('d-none');
    loaderText.classList.remove('d-none');

    try {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key={{SECRET:GOOGLE_GEMINI_KEY}}', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Write a ${tone.toLowerCase()} speech on the topic "${topic}" for an audience of ${audience}. Keep it engaging and well-structured.`
            }]
          }]
        })
      });

      const data = await response.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Speech could not be generated. Try again.';

      speechOutput.innerText = reply;
      speechContainer.classList.remove('d-none');
    } catch (err) {
      speechOutput.innerText = '⚠️ Error generating speech.';
      speechContainer.classList.remove('d-none');
    } finally {
      loaderText.classList.add('d-none');
    }
  });

  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(speechOutput.innerText).then(() => {
      alert('Speech copied to clipboard!');
    });
  });

  downloadBtn.addEventListener('click', () => {
    const blob = new Blob([speechOutput.innerText], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'speech.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});
