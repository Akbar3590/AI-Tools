document.addEventListener("DOMContentLoaded", () => {
  const titleInput = document.getElementById("titleInput");
  const generateBtn = document.getElementById("generateBtn");
  const loaderText = document.getElementById("loaderText");
  const outputContainer = document.getElementById("outputContainer");
  const suggestionsList = document.getElementById("suggestionsList");
  const copyBtn = document.getElementById("copyBtn");

  generateBtn.addEventListener("click", async () => {
    const title = titleInput.value.trim();
    if (!title) {
      alert("Please enter a YouTube video title.");
      return;
    }

    loaderText.classList.remove("d-none");
    suggestionsList.innerHTML = "";
    outputContainer.classList.add("d-none");
    copyBtn.style.display = "none";

    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Give me 5 optimized, high-CTR YouTube video title suggestions based on: "${title}". Focus on improving SEO, engagement, and clarity.`
                }
              ]
            }
          ]
        })
      });

      const data = await res.json();
      const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No suggestions found.";

      const lines = responseText.split("\n").filter(line => line.trim() !== "");
      lines.forEach(line => {
        const li = document.createElement("li");
        li.className = "list-group-item";
        li.textContent = line.replace(/^\d+\.\s*/, "");
        suggestionsList.appendChild(li);
      });

      loaderText.classList.add("d-none");
      outputContainer.classList.remove("d-none");
      copyBtn.style.display = "inline-block";
    } catch (error) {
      loaderText.classList.add("d-none");
      alert("Failed to fetch title suggestions.");
      console.error(error);
    }
  });

  copyBtn.addEventListener("click", () => {
    const titles = Array.from(suggestionsList.querySelectorAll("li")).map(li => li.textContent).join("\n");
    navigator.clipboard.writeText(titles).then(() => {
      copyBtn.textContent = "✅ Copied!";
      setTimeout(() => (copyBtn.textContent = "📋 Copy"), 2000);
    });
  });
});
