// Tool built for https://freeaitoolsonline.com/

document.addEventListener("DOMContentLoaded", () => {
  const generateBtn = document.getElementById("generateBtn");
  const topicInput = document.getElementById("topicInput");
  const output = document.getElementById("output");
  const loader = document.getElementById("loader");
  const outputContainer = document.getElementById("outputContainer");
  const copyBtn = document.getElementById("copyBtn");
  const downloadBtn = document.getElementById("downloadBtn");

  generateBtn.addEventListener("click", async () => {
    const topic = topicInput.value.trim();
    if (!topic) {
      alert("Please enter a topic.");
      return;
    }

    loader.classList.remove("d-none");
    outputContainer.classList.add("d-none");
    output.value = "";

    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Create a creative short video or Instagram reel script with hook, middle, and CTA for the following topic: "${topic}". Make it engaging and under 30 seconds.`
            }]
          }]
        })
      });

      const data = await response.json();
      const script = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, no script generated.";
      output.value = script;
      outputContainer.classList.remove("d-none");
    } catch (err) {
      output.value = "An error occurred while generating the script.";
      outputContainer.classList.remove("d-none");
    } finally {
      loader.classList.add("d-none");
    }
  });

  copyBtn.addEventListener("click", () => {
    output.select();
    document.execCommand("copy");
    copyBtn.textContent = "Copied!";
    setTimeout(() => copyBtn.textContent = "Copy", 2000);
  });

  downloadBtn.addEventListener("click", () => {
    const blob = new Blob([output.value], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "video-script.txt";
    a.click();
  });
});
