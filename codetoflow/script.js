// Tool built for https://freeaitoolsonline.com/

const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");
const loader = document.getElementById("loader");
const flowchartArea = document.getElementById("flowchartArea");

generateBtn.addEventListener("click", async () => {
  const code = document.getElementById("codeInput").value.trim();
  const language = document.getElementById("languageSelect").value;

  if (!code) {
    alert("Please paste your code first.");
    return;
  }

  loader.classList.remove("d-none");
  flowchartArea.innerHTML = "";

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                { text: `Convert the following ${language} code into a clear HTML-based flowchart:\n\n${code}` }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();
    if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      flowchartArea.innerHTML = data.candidates[0].content.parts[0].text;
    } else {
      flowchartArea.innerHTML = "<p class='text-danger'>Unable to generate flowchart. Try again.</p>";
    }
  } catch (error) {
    console.error(error);
    flowchartArea.innerHTML = "<p class='text-danger'>Error generating flowchart.</p>";
  }

  loader.classList.add("d-none");
});

copyBtn.addEventListener("click", () => {
  const htmlContent = flowchartArea.innerHTML;
  navigator.clipboard.writeText(htmlContent).then(() => {
    alert("Flowchart HTML copied to clipboard!");
  });
});

// ✅ PNG Download Feature with 100% width
downloadBtn.addEventListener("click", () => {
  if (!flowchartArea.innerHTML.trim()) {
    alert("Please generate a flowchart first.");
    return;
  }

  html2canvas(flowchartArea, {
    backgroundColor: "#ffffff",
    scale: 1 // keeps the original 100% width of the element
  }).then(canvas => {
    const link = document.createElement("a");
    link.download = "flowchart.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }).catch(err => {
    console.error(err);
    alert("Failed to download PNG. Please try again.");
  });
});
