document.getElementById("generateBtn").addEventListener("click", async () => {
  const input = document.getElementById("dmTopic").value.trim();
  const audience = document.getElementById('dmAudience').value;
  const tone = document.getElementById('dmTone').value;
  const outputEl = document.getElementById("output");
  const loader = document.getElementById("loader");
  const outputContainer = document.getElementById("outputContainer");

  // === Validation Checks ===
  if (!input) {
    alert("Please enter the purpose of your outreach.");
    return;
  }

  if (!audience) {
    alert("Please select a target audience.");
    return;
  }

  if (!tone) {
    alert("Please select a tone.");
    return;
  }

  loader.classList.remove("d-none");
  outputContainer.classList.add("d-none");

  try {
    const prompt = `Write a ${tone.toLowerCase()} DM message for a ${audience.toLowerCase()} with the purpose: "${input}". Keep it concise, engaging, and ready to send.`;

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No message generated.";

    outputEl.textContent = generatedText;
    outputContainer.classList.remove("d-none");

  } catch (err) {
    outputEl.textContent = "❌ Error generating message. Please try again later.";
    outputContainer.classList.remove("d-none");
  }

  loader.classList.add("d-none");
});

// Copy Button
document.getElementById("copyBtn").addEventListener("click", () => {
  const text = document.getElementById("output").textContent;
  navigator.clipboard.writeText(text);
  alert("✅ Message copied to clipboard!");
});

// Download Button
document.getElementById("downloadBtn").addEventListener("click", () => {
  const text = document.getElementById("output").textContent;
  const blob = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "dm-outreach-message.txt";
  link.click();
});
