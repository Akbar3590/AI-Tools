// Tool built for https://freeaitoolsonline.com/

async function generateGiveaway() {
  const item = document.getElementById('giveawayItem').value.trim();
  const rules = document.getElementById('rules').value.trim();
  const deadline = document.getElementById('deadline').value.trim();
  const tone = document.getElementById('tone').value.trim();

  if (!item || !rules || !deadline) {
    alert("Please fill in all required fields.");
    return;
  }

  const prompt = `
Create a giveaway Instagram post caption.
Giveaway Item: ${item}
Rules: ${rules}
Deadline: ${deadline}
Tone: ${tone || "fun"}
Make it engaging and social-media ready.
`;

  document.getElementById('loader').classList.remove('d-none');
  document.getElementById('resultBox').classList.add('d-none');

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();
    const output = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';

    document.getElementById('output').value = output;
    document.getElementById('resultBox').classList.remove('d-none');
  } catch (error) {
    alert("Something went wrong. Please try again.");
    console.error(error);
  } finally {
    document.getElementById('loader').classList.add('d-none');
  }
}

function copyText() {
  const text = document.getElementById('output');
  text.select();
  text.setSelectionRange(0, 99999);
  document.execCommand("copy");
  alert("Copied to clipboard!");
}

function downloadText() {
  const text = document.getElementById('output').value;
  const blob = new Blob([text], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "giveaway-caption.txt";
  link.click();
}
