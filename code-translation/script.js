// Tool built for https://freeaitoolsonline.com/
// Code Translation Tool script

// Element references
const translateBtn = document.getElementById('translateBtn');
const examplesBtn = document.getElementById('examplesBtn');
const codeInput = document.getElementById('codeInput');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const loader = document.getElementById('loader');
const translatedCode = document.getElementById('translatedCode');
const outputActions = document.getElementById('outputActions');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const formatBtn = document.getElementById('formatBtn');
const clearBtn = document.getElementById('clearBtn');

// Simple examples
const EXAMPLES = [
  {
    code: `def greet(name):\n    return f"Hello {name}"`,
    source: 'python',
    target: 'javascript'
  },
  {
    code: `function sum(a, b) {\n  return a + b;\n}`,
    source: 'javascript',
    target: 'python'
  },
  {
    code: `SELECT id, name FROM users WHERE active = 1;`,
    source: '',
    target: 'php'
  }
];

// helper show/hide loader
function showLoader(show) {
  if (show) loader.classList.remove('d-none'); else loader.classList.add('d-none');
}

// examples fill
examplesBtn.addEventListener('click', () => {
  const ex = EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
  codeInput.value = ex.code;
  sourceLang.value = ex.source || '';
  targetLang.value = ex.target || 'javascript';
});

// clear
clearBtn.addEventListener('click', () => {
  codeInput.value = '';
  translatedCode.textContent = '';
  outputActions.style.display = 'none';
});

// copy
copyBtn.addEventListener('click', async () => {
  const text = translatedCode.textContent.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.innerText = 'Copied';
    setTimeout(() => copyBtn.innerText = 'Copy Code', 1500);
  } catch (err) {
    copyBtn.innerText = 'Copy Failed';
    setTimeout(() => copyBtn.innerText = 'Copy Code', 1500);
  }
});

// download
downloadBtn.addEventListener('click', () => {
  const text = translatedCode.textContent.trim();
  if (!text) return;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'translated_code.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// format output - naive whitespace trimming or you can integrate a formatter later
formatBtn.addEventListener('click', () => {
  let code = translatedCode.textContent;
  if (!code) return;
  // simple trim and normalize line endings
  code = code.replace(/\r\n/g, '\n').replace(/\t/g, '    ').trim();
  translatedCode.textContent = code;
});

// main translation flow
translateBtn.addEventListener('click', async () => {
  const code = codeInput.value.trim();
  const src = sourceLang.value;
  const tgt = targetLang.value;
  translatedCode.textContent = '';
  outputActions.style.display = 'none';

  if (!code) {
    translatedCode.innerHTML = '<span class="text-danger">Please paste code to translate.</span>';
    return;
  }

  showLoader(true);

  try {
    const apiKey = "{{SECRET:GOOGLE_GEMINI_KEY}}";

    // Construct a clear prompt asking for idiomatic translation and notes
    const prompt = [
      `You are a helpful programming assistant. Translate the following code from ${src || 'an auto detected language'} to ${tgt}.`,
      `Provide only the translated code and then a short Notes section separated by a comment block if any important changes or caveats exist.`,
      `Do not add unrelated commentary. Keep the code runnable using common standard libraries for the target language.`,
      ``,
      `Source code:`,
      code
    ].join('\n');

    const payload = {
      contents: [{ parts: [{ text: prompt }] }]
    };

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    showLoader(false);

    // extract text robustly
    let generated = '';
    if (data && data.candidates && Array.isArray(data.candidates) && data.candidates[0] && data.candidates[0].content && Array.isArray(data.candidates[0].content.parts)) {
      generated = data.candidates[0].content.parts.map(p => p.text).join('\n');
    } else if (data && data.output && Array.isArray(data.output)) {
      generated = data.output.map(o => o.text || '').join('\n');
    }

    generated = (generated || '').trim();

    if (!generated) {
      translatedCode.textContent = 'No translation returned. Try simplifying the input or change target language.';
      return;
    }

    // Display translation and show actions
    translatedCode.textContent = generated;
    outputActions.style.display = 'flex';

  } catch (err) {
    showLoader(false);
    translatedCode.innerHTML = '<span class="text-danger">An error occurred while translating. Please try again.</span>';
    console.error(err);
  }
});
