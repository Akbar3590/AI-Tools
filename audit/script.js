// Tool built for https://freeaitoolsonline.com/

document.getElementById('generateBtn').addEventListener('click', async function () {
  const platforms = document.getElementById('platforms').value.trim();
  const brand = document.getElementById('brand').value.trim();
  const goals = document.getElementById('goals').value.trim();
  const audience = document.getElementById('audience').value.trim();
  const competitors = document.getElementById('competitors').value.trim();
  const notes = document.getElementById('notes').value.trim();

  const loader = document.getElementById('loader');
  loader.classList.remove('d-none');
  document.getElementById('output').value = "";

  // Build prompt text
  let prompt = `Conduct a comprehensive social media audit for the following details:\n`;
  prompt += `Platforms: ${platforms}\n`;
  prompt += `Brand Name: ${brand}\n`;
  prompt += `Goals: ${goals}\n`;
  prompt += `Target Audience: ${audience}\n`;
  if (competitors) prompt += `Competitors: ${competitors}\n`;
  if (notes) prompt += `Additional Notes: ${notes}\n`;
  prompt += `Provide an analysis of strengths, weaknesses, engagement trends, audience demographics, and actionable recommendations.`;

  try {
    // Call Gemini 2.0 Flash API
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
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
    document.getElementById('output').value = "Error generating prompt: " + error.message;
  }
});

// Copy to clipboard
document.getElementById('copyBtn').addEventListener('click', function () {
  const output = document.getElementById('output');
  output.select();
  document.execCommand('copy');
  alert('Prompt copied to clipboard!');
});

// Download as text file
document.getElementById('downloadBtn').addEventListener('click', function () {
  const text = document.getElementById('output').value;
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'social-media-audit.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
