// Tool built for https://freeaitoolsonline.com/

async function generateUsername() {
  const keyword = document.getElementById('keyword').value.trim();
  const platform = document.getElementById('platform').value.trim();
  const style = document.getElementById('style').value.trim();
  const maxLength = document.getElementById('maxLength').value.trim();
  const symbols = document.getElementById('symbols').checked;

  if (!keyword) {
    alert("Please enter a keyword or vibe.");
    return;
  }

  let prompt = `Generate 10 unique aesthetic usernames based on the keyword: "${keyword}".`;

  if (platform) prompt += ` The usernames should be suitable for ${platform}.`;
  if (style) prompt += ` Use a ${style.toLowerCase()} style.`;
  if (symbols) prompt += ` You may include underscores or aesthetic symbols if appropriate.`;
  if (maxLength) prompt += ` Each username should be under ${maxLength} characters.`;

  prompt += ` Make sure they are creative, usable, and visually appealing. Return as a plain list.`;

  document.getElementById('loader').classList.remove('d-none');
  document.getElementById('resultBox').classList.add('d-none');
  document.getElementById('outputContainer').innerHTML = '';

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await response.json();
    const rawOutput = data.candidates?.[0]?.content?.parts?.[0]?.text || '';

    const usernameList = rawOutput
      .split(/[\n•\-–]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);

    if (usernameList.length === 0) {
      document.getElementById('outputContainer').innerHTML = `<div class="text-danger">No usernames generated.</div>`;
    } else {
      const outputHTML = usernameList.map(name => `<span class="username-pill">${name}</span>`).join('');
      document.getElementById('outputContainer').innerHTML = outputHTML;

      // Also add to textarea for copy/download fallback
      document.getElementById('output').value = usernameList.join('\n');
    }

    document.getElementById('resultBox').classList.remove('d-none');
  } catch (error) {
    console.error(error);
    alert("Something went wrong. Please try again.");
  } finally {
    document.getElementById('loader').classList.add('d-none');
  }
}

function copyText() {
  const text = document.getElementById('output');
  text.select();
  text.setSelectionRange(0, 99999);
  document.execCommand("copy");
  alert("Copied to clipboard!");
}

function downloadText() {
  const text = document.getElementById('output').value;
  const blob = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "aesthetic-usernames.txt";
  link.click();
}
