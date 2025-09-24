// Tool built for https://freeaitoolsonline.com/
// SQL Query Explainer functionality

// Element refs
const explainBtn = document.getElementById('explainBtn');
const examplesBtn = document.getElementById('examplesBtn');
const sqlInput = document.getElementById('sqlInput');
const dialectSelect = document.getElementById('dialect');
const includeExplainPlan = document.getElementById('includeExplainPlan');
const loader = document.getElementById('loader');
const explanationEl = document.getElementById('explanation');
const outputActions = document.getElementById('outputActions');
const copyExplBtn = document.getElementById('copyExplBtn');
const downloadExplBtn = document.getElementById('downloadExplBtn');

// Example SQL snippets
const EXAMPLES = [
  `select id, name, sum(amount) as total from orders where created_at between '2024-01-01' and '2024-12-31' group by id, name order by total desc;`,
  `update users set last_login = now() where id = 123;`,
  `select u.id, u.email, count(o.id) as orders from users u left join orders o on u.id = o.user_id where u.active = true group by u.id, u.email;`
];

// helper: show/hide loader
function showLoader(show) {
  if (show) loader.classList.remove('d-none'); else loader.classList.add('d-none');
}

// fill example
examplesBtn.addEventListener('click', () => {
  const ex = EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
  sqlInput.value = ex;
});

// copy explanation
copyExplBtn.addEventListener('click', async () => {
  const text = explanationEl.textContent.trim();
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    copyExplBtn.innerText = 'Copied';
    setTimeout(() => copyExplBtn.innerText = 'Copy Explanation', 1500);
  } catch (e) {
    copyExplBtn.innerText = 'Copy Failed';
    setTimeout(() => copyExplBtn.innerText = 'Copy Explanation', 1500);
  }
});

// download explanation as txt
downloadExplBtn.addEventListener('click', () => {
  const text = explanationEl.textContent.trim();
  if (!text) return;
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'sql_explanation.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// main explain flow
explainBtn.addEventListener('click', async () => {
  const sql = sqlInput.value.trim();
  const dialect = dialectSelect.value || 'generic SQL';
  const wantPlan = includeExplainPlan.checked;

  // reset UI
  explanationEl.textContent = '';
  outputActions.style.display = 'none';

  if (!sql) {
    explanationEl.innerHTML = '<span class="text-danger">Please paste a SQL statement first.</span>';
    return;
  }

  showLoader(true);

  try {
    const apiKey = "{{SECRET:GOOGLE_GEMINI_KEY}}";

    // Build a clear instruction prompt for the model.
    // Be explicit: explain step by step, list columns, joins, filters, grouping, ordering,
    // possible issues, and optionally an explain plan summary with optimization tips.
    const promptLines = [
      `You are an expert SQL assistant. Convert the SQL statement below into a clear step by step plain English explanation.`,
      `Explain what each clause does, list involved tables and columns, describe joins and filters, explain aggregations and grouping, and summarize the final result set.`,
      `If requested include an explain plan summary with likely indexes to consider and potential performance issues.`,
      `Do not include unrelated commentary. Output must be plain text only. Use short numbered steps and a separate section for suggestions if any.`,
      `Dialect: ${dialect}`,
      `Include explain plan: ${wantPlan ? 'yes' : 'no'}`,
      ``,
      `SQL:`,
      sql
    ];

    const payload = {
      contents: [{
        parts: [{ text: promptLines.join('\n') }]
      }]
    };

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    showLoader(false);

    // Extract model output robustly
    let generated = '';
    if (data && data.candidates && Array.isArray(data.candidates) && data.candidates[0] && data.candidates[0].content && Array.isArray(data.candidates[0].content.parts)) {
      generated = data.candidates[0].content.parts.map(p => p.text).join('\n');
    } else if (data && data.output && Array.isArray(data.output)) {
      generated = data.output.map(o => o.text || '').join('\n');
    } else if (typeof data === 'string') {
      generated = data;
    }

    generated = (generated || '').trim();

    if (!generated) {
      explanationEl.textContent = 'No explanation generated. Try rewording the SQL or enable explain plan option.';
      return;
    }

    // show explanation and enable actions
    explanationEl.textContent = generated;
    outputActions.style.display = 'flex';

  } catch (err) {
    showLoader(false);
    explanationEl.innerHTML = '<span class="text-danger">An error occurred while generating the explanation. Please try again.</span>';
    console.error(err);
  }
});
