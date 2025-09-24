// Tool built for https://freeaitoolsonline.com/
// NOTE: Frontend-only implementation with Gemini 2.0 Flash + an OFFLINE FALLBACK.
// - Use your secure key format: {{SECRET:GOOGLE_GEMINI_KEY}}
// - If the API call fails (CORS/quota/key), we auto-fallback to a curated local list so the tool ALWAYS WORKS.

/* =========================
   DOM Elements
========================= */
const els = {
  category: document.getElementById('category'),
  timeframe: document.getElementById('timeframe'),
  count: document.getElementById('count'),
  generateBtn: document.getElementById('generateBtn'),
  resetBtn: document.getElementById('resetBtn'),
  copyCsvBtn: document.getElementById('copyCsvBtn'),
  downloadCsvBtn: document.getElementById('downloadCsvBtn'),
  status: document.getElementById('status'),
  modeBadge: document.getElementById('modeBadge'),
  table: document.getElementById('resultsTable'),
  tbody: document.querySelector('#resultsTable tbody'),
  emptyState: document.getElementById('emptyState')
};

/* =========================
   Offline Fallback Data
   (kept fresh & generic so it's useful)
========================= */
const OFFLINE_TEMPLATES = [
  { name: "AI Resume & ATS Optimizer", cat: "AI", pop: 92, platform: "Google", why: "Hiring spike + ATS formatting pain" },
  { name: "YouTube Title & Thumbnail A/B Tester", cat: "Social Media", pop: 88, platform: "YouTube", why: "Creators seek CTR boosts" },
  { name: "Schema Markup Generator + Tester", cat: "SEO", pop: 86, platform: "Google", why: "Rich results = traffic" },
  { name: "Privacy-Safe Web Analytics (No Cookies)", cat: "Developer", pop: 80, platform: "Product Hunt", why: "Compliance + simplicity" },
  { name: "Bulk Image Background Remover", cat: "Design", pop: 84, platform: "Google", why: "eCommerce photo cleanup" },
  { name: "Content Brief & Outline Maker", cat: "SEO", pop: 83, platform: "Reddit", why: "Writers need faster briefs" },
  { name: "Keyword Clustering + Intent Mapper", cat: "SEO", pop: 85, platform: "Google", why: "Topical authority planning" },
  { name: "Tweet/Threads Repurposer (Multi-platform)", cat: "Social Media", pop: 82, platform: "Twitter/X", why: "Repurpose wins time" },
  { name: "App Icon & Store Listing Previewer", cat: "Developer", pop: 78, platform: "GitHub", why: "Indie dev assets" },
  { name: "Audio Cleanup: Noise/Hum Remover", cat: "Audio", pop: 80, platform: "YouTube", why: "Podcast/video quality" },
  { name: "QR Code with Brand Styling", cat: "Utility", pop: 79, platform: "Google", why: "Events & offline campaigns" },
  { name: "Bulk URL Redirect Mapper", cat: "SEO", pop: 77, platform: "Google", why: "Site migrations need it" },
  { name: "Social Bio Link Optimizer", cat: "Social Media", pop: 76, platform: "Product Hunt", why: "Creator landing staple" },
  { name: "Image to Base64 + Size Optimizer", cat: "Developer", pop: 74, platform: "GitHub", why: "Front-end workflows" },
  { name: "Alt Text Generator (SEO+Accessibility)", cat: "SEO", pop: 81, platform: "Google", why: "Accessibility priority" },
  { name: "Text to Voiceover (Natural Pace)", cat: "Audio", pop: 80, platform: "YouTube", why: "Shorts/Reels voice" },
  { name: "Color Palette Extractor from Image", cat: "Design", pop: 73, platform: "Reddit", why: "Designers’ quick win" },
  { name: "Meta Robots Tester", cat: "SEO", pop: 75, platform: "Google", why: "Indexing diagnostics" },
  { name: "Open Graph & Twitter Card Preview", cat: "SEO", pop: 79, platform: "Google", why: "Link preview control" },
  { name: "Regex Builder & Tester (AI-assisted)", cat: "Developer", pop: 82, platform: "GitHub", why: "Dev productivity" }
];

/* =========================
   Utilities
========================= */
function setStatus(msg, ok = true) {
  els.status.textContent = msg || '';
  els.status.classList.toggle('text-danger', !ok);
  els.status.classList.toggle('text-muted', ok);
}

function setModeBadge(mode, type = "secondary") {
  els.modeBadge.textContent = mode;
  els.modeBadge.className = `badge bg-${type}`;
}

function clearTable() {
  els.tbody.innerHTML = '';
}

function showEmptyState(show) {
  els.emptyState.style.display = show ? 'block' : 'none';
}

function toCSV(rows) {
  const header = ["S.No","Tool Name","Category","Estimated Popularity","Trending Platform","Why It’s Hot"];
  const lines = [header.join(",")];
  rows.forEach((r, i) => {
    const cols = [
      i + 1,
      `"${r.name.replace(/"/g, '""')}"`,
      `"${r.cat.replace(/"/g, '""')}"`,
      r.pop,
      r.platform,
      `"${r.why.replace(/"/g, '""')}"`
    ];
    lines.push(cols.join(","));
  });
  return lines.join("\n");
}

function download(filename, text) {
  const blob = new Blob([text], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/* =========================
   Table Rendering
========================= */
function renderRows(rows) {
  clearTable();
  showEmptyState(rows.length === 0);
  rows.forEach((r, idx) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td><strong>${r.name}</strong></td>
      <td>${r.cat}</td>
      <td>${r.pop}</td>
      <td>${r.platform}</td>
      <td>${r.why || ""}</td>
    `;
    els.tbody.appendChild(tr);
  });
}

/* =========================
   Gemini Prompt (structured)
========================= */
function buildPrompt({ category, timeframe, count }) {
  // We ask for structured JSON to parse reliably.
  return `
You are a trends research assistant for an app that suggests tool ideas.
Return ONLY JSON (no extra text). Schema:

{
  "items": [
    {
      "name": "string",
      "category": "AI | SEO | Social Media | Developer | Design | Audio | Utility | Security | Data | Other",
      "estimated_popularity": 1-100,
      "trending_platform": "Google | YouTube | Reddit | GitHub | Product Hunt | Twitter/X | App Store | Other",
      "why_hot": "short reason"
    }
  ]
}

Guidelines:
- Focus on "${category || 'mixed popular categories'}" during "${timeframe}".
- Avoid duplicates; keep names concise and tool-like.
- Make ${count} items. Use realistic popularity spread (60–98).
- Use diverse platforms and categories.
- Keep "why_hot" under 10 words.

Return only valid JSON.
`;
}

/* =========================
   Gemini Call (REST)
========================= */
async function fetchIdeasFromGemini(prompt) {
  const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
  const API_KEY = "AIzaSyDT68T9zkLnLjuUft70ZcTBxqgU-fREWKY";

  const body = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 1024 }
  };

  const res = await fetch(`${url}?key=${encodeURIComponent(API_KEY)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": API_KEY },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API error ${res.status}: ${errText}`);
  }

  const data = await res.json();
  let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // Strip markdown fences if present
  text = text.trim().replace(/^```json\s*|\s*```$/g, "");

  // Attempt to repair invalid JSON if necessary
  try {
    return JSON.parse(text);
  } catch {
    try {
      // Basic fixes: replace single quotes, remove trailing commas
      const repaired = text
        .replace(/([{,])\s*([a-zA-Z0-9_]+)\s*:/g, '$1"$2":') // quote keys
        .replace(/'/g, '"') // single to double quotes
        .replace(/,\s*}/g, '}') // remove trailing commas in objects
        .replace(/,\s*]/g, ']'); // remove trailing commas in arrays

      return JSON.parse(repaired);
    } catch (err2) {
      throw new Error("Invalid JSON from Gemini after repair attempt");
    }
  }
}

/* =========================
   Core Flow
========================= */
async function generate() {
  setStatus("Generating ideas…");
  setModeBadge("Calling Gemini…", "primary");
  els.generateBtn.disabled = true;

  const category = els.category.value.trim();
  const timeframe = els.timeframe.value;
  const count = Math.max(5, Math.min(50, Number(els.count.value) || 20));

  try {
    const prompt = `
You are a tool trends finder. 
Return ONLY JSON in this exact format (no extra text):

{
  "items": [
    { "name": "SEO Keyword Finder", "cat": "SEO", "pop": 92, "platform": "Google", "why": "High search demand" }
  ]
}

- Make ${count} items.
- Category focus: ${category || "mixed popular categories"}.
- Timeframe: ${timeframe}.
- Popularity between 60 and 98.
- Only include tools that can be fully made using ONLY HTML, CSS, and JavaScript (client-side).
- Do NOT include tools that require backend servers or APIs other than the provided Gemini API.
- Make sure all tool ideas are feasible to build as pure frontend web tools.
`;


    // Call Gemini
    const data = await fetchIdeasFromGemini(prompt);

    let rows = [];
    if (data && Array.isArray(data.items)) {
      rows = data.items.map(item => ({
        name: item.name || "",
        cat: item.cat || item.category || "",
        pop: item.pop || item.estimated_popularity || "",
        platform: item.platform || item.trending_platform || "",
        why: item.why || item.why_hot || ""
      }));
    }

    if (!rows.length) throw new Error("Empty or invalid response from model");

    renderRows(rows);
    setModeBadge("Live (Gemini)", "success");
    setStatus(`Generated ${rows.length} ideas from AI.`, true);

  } catch (err) {
    console.warn("Falling back due to:", err.message);

    const filtered = category
      ? OFFLINE_TEMPLATES.filter(x =>
          x.cat.toLowerCase().includes(category.toLowerCase()) ||
          x.name.toLowerCase().includes(category.toLowerCase())
        )
      : OFFLINE_TEMPLATES.slice();

    const rows = filtered.length
      ? filtered
      : OFFLINE_TEMPLATES.slice();

    renderRows(rows);
    setModeBadge("Offline Fallback", "warning");
    setStatus("AI unavailable. Showing reliable offline ideas.", false);
  } finally {
    els.generateBtn.disabled = false;
  }
}


/* =========================
   Events
========================= */
els.generateBtn.addEventListener('click', generate);

els.resetBtn.addEventListener('click', () => {
  els.category.value = "";
  els.timeframe.value = "last 7 days";
  els.count.value = 20;
  clearTable();
  showEmptyState(true);
  setModeBadge("Idle", "secondary");
  setStatus("");
});

els.copyCsvBtn.addEventListener('click', async () => {
  const rows = [...els.tbody.querySelectorAll('tr')].map(tr => {
    const tds = tr.querySelectorAll('td');
    return {
      name: tds[1]?.innerText || "",
      cat: tds[2]?.innerText || "",
      pop: tds[3]?.innerText || "",
      platform: tds[4]?.innerText || "",
      why: tds[5]?.innerText || ""
    };
  });
  const csv = toCSV(rows);
  try {
    await navigator.clipboard.writeText(csv);
    setStatus("CSV copied to clipboard.", true);
  } catch {
    setStatus("Copy failed. Use Download instead.", false);
  }
});

els.downloadCsvBtn.addEventListener('click', () => {
  const rows = [...els.tbody.querySelectorAll('tr')].map(tr => {
    const tds = tr.querySelectorAll('td');
    return {
      name: tds[1]?.innerText || "",
      cat: tds[2]?.innerText || "",
      pop: tds[3]?.innerText || "",
      platform: tds[4]?.innerText || "",
      why: tds[5]?.innerText || ""
    };
  });
  const csv = toCSV(rows);
  download("trending-tool-ideas.csv", csv);
});

/* Show empty state initially */
showEmptyState(true);
