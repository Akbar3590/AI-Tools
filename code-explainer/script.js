// Tool built for https://freeaitoolsonline.com/

const explainBtn = document.getElementById('explainBtn');
const clearBtn = document.getElementById('clearBtn');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const loader = document.getElementById('loader');
const codeInput = document.getElementById('codeInput');
const language = document.getElementById('language');
const depth = document.getElementById('depth');
const contextInput = document.getElementById('context');
const output = document.getElementById('output');

// Use secure key placeholder. overrideFetch.js on the site should replace/secure the key.
const API_KEY = "{{SECRET:GOOGLE_GEMINI_KEY}}";

// Build the prompt for the AI
function buildPrompt(code, lang, explainDepth, context) {
  let prompt = `You are an expert programmer and teacher. Explain the following code in plain language for a human reader.\n\n`;
  prompt += `Code language hint: ${lang}.\n`;
  prompt += `Explanation depth: ${explainDepth}.\n`;
  if (context) prompt += `Focus: ${context}.\n`;
  prompt += `\nHere is the code:\n-----CODE START-----\n${code}\n-----CODE END-----\n\n`;
  prompt += `Please provide a clear explanation. If the depth is 'line by line', explain each line. If 'detailed', explain logic, inputs, outputs, edge cases, and potential improvements. Use short paragraphs and bullet points when helpful.`;
  return prompt;
}

// Show loader helper
function showLoader(show) {
  if (show) loader.classList.remove('d-none');
  else loader.classList.add('d-none');
}

// Main explain function
explainBtn.addEventListener('click', async () => {
  const code = codeInput.value.trim();
  if (!code) {
    alert('Please paste some code to explain.');
    return;
  }

  const lang = language.value || 'auto';
  const explainDepth = depth.value || 'short';
  const context = contextInput.value.trim();

  const prompt = buildPrompt(code, lang, explainDepth, context);
  output.value = '';
  showLoader(true);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            role: 'user',
            parts: [{ text: prompt }]
          }]
        })
      }
    );

    const data = await res.json();
    // Pull text safely
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    output.value = text || 'No explanation returned. Try a shorter snippet or check the inputs.';
  } catch (err) {
    console.error(err);
    output.value = 'Error generating explanation. Try again later.';
  } finally {
    showLoader(false);
  }
});

// Clear inputs
clearBtn.addEventListener('click', () => {
  codeInput.value = '';
  output.value = '';
  contextInput.value = '';
});

// Copy to clipboard
copyBtn.addEventListener('click', () => {
  output.select();
  document.execCommand('copy');
  alert('Explanation copied to clipboard!');
});

// Download as text
downloadBtn.addEventListener('click', () => {
  const text = output.value || '';
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'code-explanation.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});
