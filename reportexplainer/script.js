// script.js
// Tool built for https://freeaitoolsonline.com/

document.addEventListener('DOMContentLoaded', () => {
  const analyzeBtn = document.getElementById('analyzeBtn');
  const imageInput = document.getElementById('imageInput');
  const loaderText = document.getElementById('loaderText');
  const outputContainer = document.getElementById('outputContainer');
  const outputText = document.getElementById('outputText');

  analyzeBtn.addEventListener('click', async () => {
    const file = imageInput.files?.[0];
    if (!file) {
      alert("Please upload an image file.");
      return;
    }

    // Show loader
    loaderText.classList.remove('d-none');
    outputContainer.classList.add('d-none');
    outputText.textContent = "";

    try {
      // Read image as Base64
      const base64Image = await toBase64(file);

      // Gemini API call
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{
            parts: 
            [
                {
                    text: `Explain this lab report or receipt in simple and understandable terms for a non-medical person.
                    
                Also mention:
                - What disease or condition is referred to (if any).
                - The purpose or use of any medicines mentioned.
                Use plain everyday language without medical jargon.`
                },
                {
                    inlineData: {
                    mimeType: file.type,
                    data: base64Image.split(",")[1]
                    }
                }
            ]
          }]
        })
      });

      const data = await response.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "❌ Unable to analyze the image.";

      outputText.textContent = reply;
      outputContainer.classList.remove('d-none');
    } catch (error) {
      outputText.textContent = "❌ Something went wrong. Please try again.";
      outputContainer.classList.remove('d-none');
      console.error(error);
    } finally {
      loaderText.classList.add('d-none');
    }
  });

  function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
});


// Copy to clipboard function
document.getElementById("copyBtn").addEventListener("click", () => {
  const textToCopy = document.getElementById("outputText").innerText;
  navigator.clipboard.writeText(textToCopy).then(() => {
    alert("✅ Explanation copied to clipboard!");
  }).catch(err => {
    alert("❌ Failed to copy text.");
    console.error(err);
  });
});
