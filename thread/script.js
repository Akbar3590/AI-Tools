// Tool built for https://freeaitoolsonline.com/

document.getElementById('generateBtn').addEventListener('click', async function () {
  const topic = document.getElementById('topic').value.trim();
  const tone = document.getElementById('tone').value;
  const audience = document.getElementById('audience').value;
  const length = document.getElementById('length').value;
  const keywords = document.getElementById('keywords').value.trim();

  const loader = document.getElementById('loader');
  loader.classList.remove('d-none');
  document.getElementById('output').value = "";

  let prompt = `Create a ${length} tweet thread about "${topic}".\n`;
  prompt += `Tone: ${tone}.\n`;
  prompt += `Target Audience: ${audience}.\n`;
  if (keywords) prompt += `Include these keywords or hashtags: ${keywords}.\n`;
  prompt += `Make the thread engaging, with hooks, value-driven points, and a conclusion that encourages interaction.`;

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            role: "user",
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await response.json();
    loader.classList.add('d-none');

    if (data.candidates && data.candidates.length > 0) {
      document.getElementById('output').value = data.candidates[0].content.parts[0].text;
    } else {
      document.getElementById('output').value = "No response from AI. Please try again.";
    }
  } catch (error) {
    loader.classList.add('d-none');
    document.getElementById('output').value = "Error generating thread: " + error.message;
  }
});

// Copy to clipboard
document.getElementById('copyBtn').addEventListener('click', function () {
  const output = document.getElementById('output');
  output.select();
  document.execCommand('copy');
  alert('Thread copied to clipboard!');
});

// Download as text file
document.getElementById('downloadBtn').addEventListener('click', function () {
  const text = document.getElementById('output').value;
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'tweet-thread.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
