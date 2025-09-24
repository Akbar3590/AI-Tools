// script.js

// Tool built for https://freeaitoolsonline.com/

function toggleCustomLanguage(select) {
  const customInput = document.getElementById("customLanguage");
  if (select.value === "custom") {
    customInput.classList.remove("d-none");
  } else {
    customInput.classList.add("d-none");
  }
}

async function generateComments() {
  let language = document.getElementById("language").value;
  const customLang = document.getElementById("customLanguage").value.trim();
  if (language === "custom" && customLang) {
    language = customLang;
  }

  const commentStyle = document.getElementById("commentStyle").value;
  const commentLevel = document.getElementById("commentLevel").value;
  const inputCode = document.getElementById("inputCode").value.trim();
  const includeDocs = document.getElementById("includeDocs").checked;
  const explainLogic = document.getElementById("explainLogic").checked;
  const outputEl = document.getElementById("outputCode");

  if (!inputCode) {
    outputEl.textContent = "Please paste your code before generating comments.";
    return;
  }

  outputEl.textContent = "Generating comments using AI...";

  try {
    const payload = {
      prompt: `Add ${commentStyle} comments (${commentLevel} level) to this ${language} code. ${includeDocs ? "Include function documentation." : ""} ${explainLogic ? "Explain complex logic." : ""} \n\nCode:\n${inputCode}`,
      model: "gemini-pro",
      temperature: 0.4
    };

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={{SECRET:GOOGLE_GEMINI_KEY}}", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ contents: [{ parts: [{ text: payload.prompt }] }] })
    });

    const data = await response.json();
    const aiOutput = data.candidates?.[0]?.content?.parts?.[0]?.text || "No output received from API.";
    outputEl.textContent = aiOutput;
  } catch (error) {
    console.error("API error:", error);
    outputEl.textContent = "An error occurred while generating comments.";
  }
}

function copyCode() {
  const output = document.getElementById("outputCode").textContent;
  navigator.clipboard.writeText(output);
  alert("Commented code copied to clipboard!");
}

function downloadCode() {
  const blob = new Blob([document.getElementById("outputCode").textContent], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "commented_code.txt";
  link.click();
}
