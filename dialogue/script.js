// Tool built for https://freeaitoolsonline.com/

async function generateDialogue() {
  const char1Input = document.getElementById('character1');
  const char2Input = document.getElementById('character2');
  const topicInput = document.getElementById('topic');
  const output = document.getElementById('output');

  if (!char1Input || !char2Input || !topicInput || !output) {
    console.error("One or more input elements are missing in the DOM.");
    return;
  }

  const char1 = char1Input.value.trim();
  const char2 = char2Input.value.trim();
  const topic = topicInput.value.trim();

  if (!char1 || !char2 || !topic) {
    output.textContent = "❗ Please fill in all fields before generating a dialogue.";
    return;
  }

  output.textContent = "⏳ Generating dialogue... Please wait...";

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Write a friendly and natural conversation between ${char1} and ${char2}. They are talking about "${topic}". Make it sound like real people talking.`
          }]
        }]
      })
    });

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "⚠️ Sorry, no dialogue could be generated.";
    output.textContent = reply;

    // Show buttons after generation
    document.getElementById('copyBtn').style.display = 'inline-block';
    document.getElementById('downloadBtn').style.display = 'inline-block';

  } catch (err) {
    console.error("Error:", err);
    output.textContent = "⚠️ Failed to generate dialogue. Please try again later.";
  }
}

// Copy to clipboard function
function copyDialogue() {
  const output = document.getElementById('output').textContent;
  navigator.clipboard.writeText(output)
    .then(() => alert("✅ Dialogue copied to clipboard!"))
    .catch(() => alert("❌ Failed to copy text."));
}

// Download as .txt file
function downloadDialogue() {
  const text = document.getElementById('output').textContent;
  const blob = new Blob([text], { type: 'text/plain' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'dialogue.txt';
  link.click();
}
