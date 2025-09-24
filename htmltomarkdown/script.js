// Tool built for https://freeaitoolsonline.com/

// Elements
const htmlInput = document.getElementById("htmlInput");
const mdOutput = document.getElementById("mdOutput");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const clearBtn = document.getElementById("clearBtn");
const loader = document.getElementById("loader");
const gfmToggle = document.getElementById("gfmToggle");
const headingStyleAtx = document.getElementById("headingStyleAtx");

// Configure Turndown
function createTurndown() {
  const service = new TurndownService({
    headingStyle: headingStyleAtx.checked ? "atx" : "setext",
    codeBlockStyle: "fenced",
    emDelimiter: "*",
    bulletListMarker: "-",
    linkStyle: "inlined",
    fence: "```"
  });

  // GitHub flavored plugins and options
  if (gfmToggle.checked && window.turndownPluginGfm) {
    service.use(turndownPluginGfm.gfm);
    service.use(turndownPluginGfm.tables);
    service.use(turndownPluginGfm.taskListItems);
  }

  // Drop script and style tags for safety
  service.addRule("dropScriptsStyles", {
    filter: ["script", "style"],
    replacement: function () { return ""; }
  });

  // Keep pre > code blocks as fenced
  service.addRule("fencedPre", {
    filter: function (node) {
      return node.nodeName === "PRE" && node.firstElementChild && node.firstElementChild.nodeName === "CODE";
    },
    replacement: function (content, node) {
      const codeNode = node.firstElementChild;
      const lang = (codeNode.getAttribute("class") || "").split(" ").find(c => c.startsWith("language-"));
      const langName = lang ? lang.replace("language-","") : "";
      const text = codeNode.textContent || "";
      return "\n```" + langName + "\n" + text.replace(/\n+$/,"") + "\n```\n";
    }
  });

  return service;
}

// Convert action
async function convertNow() {
  loader.classList.remove("d-none");
  try {
    // Small delay so loader is visible
    await new Promise(r => setTimeout(r, 150));

    const html = htmlInput.value || "";
    const turndown = createTurndown();
    const md = turndown.turndown(html);
    mdOutput.value = md.trim();
  } catch (e) {
    console.error(e);
    mdOutput.value = "Conversion failed. Please check your HTML.";
  } finally {
    loader.classList.add("d-none");
  }
}

// Copy Markdown
async function copyMarkdown() {
  if (!mdOutput.value) return;
  try {
    await navigator.clipboard.writeText(mdOutput.value);
    copyBtn.innerText = "Copied";
    setTimeout(() => { copyBtn.innerText = "Copy Markdown"; }, 1200);
  } catch {
    // Fallback
    mdOutput.select();
    document.execCommand("copy");
  }
}

// Download as .md
function downloadMarkdown() {
  const blob = new Blob([mdOutput.value || ""], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "converted.md";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Clear editors
function clearEditors() {
  htmlInput.value = "";
  mdOutput.value = "";
}

// Events
convertBtn.addEventListener("click", convertNow);
copyBtn.addEventListener("click", copyMarkdown);
downloadBtn.addEventListener("click", downloadMarkdown);
clearBtn.addEventListener("click", clearEditors);

// Reconvert when options change
[gfmToggle, headingStyleAtx].forEach(el => {
  el.addEventListener("change", () => {
    if (htmlInput.value.trim().length) convertNow();
  });
});

// Helpful demo content for first time users
htmlInput.value = "<h2>Sample</h2><p>This is <strong>bold</strong> and this is <em>italic</em>. Visit <a href='https://example.com'>Example</a>.</p><ul><li>First</li><li>Second</li></ul><pre><code class='language-js'>console.log('hello');\n</code></pre>";
