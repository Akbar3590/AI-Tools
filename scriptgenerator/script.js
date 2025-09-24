// Tool built for https://freeaitoolsonline.com/

document.addEventListener("DOMContentLoaded", () => {
  const generateBtn = document.getElementById("generateBtn");
  const topicInput = document.getElementById("topicInput");
  const resultDiv = document.getElementById("result");
  const loader = document.getElementById("loader");
  const actionButtons = document.getElementById("actionButtons");
  const copyBtn = document.getElementById("copyBtn");
  const downloadBtn = document.getElementById("downloadBtn");

  generateBtn.addEventListener("click", async () => {
    const topic = topicInput.value.trim();
    resultDiv.style.display = "none";
    resultDiv.innerHTML = "";
    actionButtons.classList.add("d-none");

    if (!topic) {
      resultDiv.innerHTML = "<p>Please enter a topic to generate a script.</p>";
      resultDiv.style.display = "block";
      return;
    }

    loader.classList.remove("d-none");

    try {
      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `Generate an engaging script for a short-form video (Reels/YouTube Shorts/TikTok) based on this topic: "${topic}". The script should be energetic, include a hook, main message, and a CTA. Keep it under 60 seconds.`
                  }
                ]
              }
            ]
          })
        }
      );

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No script generated. Try again.";
      resultDiv.innerText = text;
      resultDiv.style.display = "block";
      actionButtons.classList.remove("d-none");
    } catch (error) {
      resultDiv.innerHTML = "<p>Something went wrong. Please try again later.</p>";
      resultDiv.style.display = "block";
      console.error(error);
    }

    loader.classList.add("d-none");
  });

  // Copy to clipboard
  copyBtn.addEventListener("click", () => {
    const text = resultDiv.innerText;
    navigator.clipboard.writeText(text).then(() => {
      copyBtn.innerText = "Copied!";
      setTimeout(() => (copyBtn.innerText = "Copy Script"), 2000);
    });
  });

  // Download as .txt
  downloadBtn.addEventListener("click", () => {
    const blob = new Blob([resultDiv.innerText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "short-video-script.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
});
