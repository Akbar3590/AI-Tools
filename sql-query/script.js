// Tool built for https://freeaitoolsonline.com/

// Elements
const generateBtn = document.getElementById('generateBtn');
const examplesBtn = document.getElementById('examplesBtn');
const nlInput = document.getElementById('nlInput');
const dialectSelect = document.getElementById('dialect');
const loader = document.getElementById('loader');
const sqlOutput = document.getElementById('sqlOutput');
const copySqlBtn = document.getElementById('copySqlBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');

// Examples for quick fill
const EXAMPLES = [
    { text: 'List product id name and total sales for 2024 grouped by product ordered by total sales desc', dialect: ''},
    { text: 'Select users where last_login is within last 30 days and account status is active', dialect: 'postgresql'},
    { text: 'Update inventory set quantity = quantity - 1 where product_id = 123 and quantity > 0', dialect: 'mysql'}
];

// Helper to show loader
function showLoader(show = true) {
    if (show) loader.classList.remove('d-none'); else loader.classList.add('d-none');
}

// Show examples modal like behavior (simple)
examplesBtn.addEventListener('click', () => {
    const example = EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
    nlInput.value = example.text;
    dialectSelect.value = example.dialect;
});

// Clear
clearBtn.addEventListener('click', () => {
    nlInput.value = '';
    sqlOutput.textContent = '';
    copySqlBtn.style.display = 'none';
    downloadBtn.style.display = 'none';
});

// Copy functionality
copySqlBtn.addEventListener('click', async () => {
    const text = sqlOutput.textContent.trim();
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        copySqlBtn.innerText = 'Copied';
        setTimeout(() => copySqlBtn.innerText = 'Copy SQL', 1500);
    } catch (err) {
        copySqlBtn.innerText = 'Copy Failed';
        setTimeout(() => copySqlBtn.innerText = 'Copy SQL', 1500);
    }
});

// Download SQL file
downloadBtn.addEventListener('click', () => {
    const text = sqlOutput.textContent.trim();
    if (!text) return;
    const blob = new Blob([text], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'query.sql';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
});

// Main generate flow
generateBtn.addEventListener('click', async () => {
    const description = nlInput.value.trim();
    const dialect = dialectSelect.value;
    sqlOutput.textContent = '';
    copySqlBtn.style.display = 'none';
    downloadBtn.style.display = 'none';

    if (!description) {
        sqlOutput.textContent = 'Please enter a description of the query.';
        return;
    }

    showLoader(true);

    try {
        const apiKey = "AIzaSyDT68T9zkLnLjuUft70ZcTBxqgU-fREWKY";

        // Build prompt instructing the model to output only SQL and nothing else
        let prompt = `You are a helpful assistant that converts natural language to SQL. Output only the SQL statement(s) without explanation. Use safe defaults and add comments if needed. Dialect: ${dialect || 'generic SQL'}.\n\nDescription:\n${description}\n\nProvide the best SQL to accomplish this.`;

        const payload = {
            contents: [{
                parts: [{ text: prompt }]
            }],
            // optional: adjust model settings if required by your API wrapper
        };

        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        showLoader(false);

        // Parse response safely
        let generated = '';
        if (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
            // join all parts if multiple
            generated = data.candidates[0].content.parts.map(p => p.text).join('\n');
        } else if (data && data.output && Array.isArray(data.output)) {
            // fallback structure
            generated = data.output.map(o => o.text || '').join('\n');
        }

        generated = (generated || '').trim();

        if (!generated) {
            sqlOutput.textContent = 'No SQL was generated. Try adding more detail or change the dialect.';
            return;
        }

        // Show generated SQL
        sqlOutput.textContent = generated;
        copySqlBtn.style.display = 'inline-block';
        downloadBtn.style.display = 'inline-block';

    } catch (err) {
        showLoader(false);
        sqlOutput.textContent = 'An error occurred while generating SQL. Please try again.';
        console.error(err);
    }
});
