// Tool built for https://freeaitoolsonline.com/

document.getElementById("generateBtn").addEventListener("click", function() {
  const paragraphs = parseInt(document.getElementById("paragraphs").value);
  const wordsPerParagraph = parseInt(document.getElementById("wordsPerParagraph").value);
  const loader = document.getElementById("loader");
  const resultDiv = document.getElementById("result");
  const copyBtn = document.getElementById("copyBtn");

  // Show loader
  loader.classList.remove("d-none");
  resultDiv.innerHTML = "";
  copyBtn.classList.add("d-none");

  setTimeout(() => {
    const hipsterWords = [
      "artisan", "bespoke", "cold-pressed", "chia", "gluten-free", "kale", "fixie", "tattooed", "indie", "lo-fi",
      "kombucha", "beard", "retro", "brunch", "organic", "vegan", "ethical", "acai", "brew", "sriracha",
      "plaid", "avocado", "vinyl", "craft", "eco", "minimalist", "vintage", "paleo", "latte", "pour-over"
    ];

    let output = "";
    for (let p = 0; p < paragraphs; p++) {
      let words = [];
      for (let w = 0; w < wordsPerParagraph; w++) {
        const word = hipsterWords[Math.floor(Math.random() * hipsterWords.length)];
        words.push(word);
      }
      output += `<p>${words.join(" ")}.</p>`;
    }

    resultDiv.innerHTML = output;
    copyBtn.classList.remove("d-none");

    // Hide loader
    loader.classList.add("d-none");
  }, 800); // simulate load
});

// Copy button
document.getElementById("copyBtn").addEventListener("click", function() {
  const text = document.getElementById("result").innerText;
  navigator.clipboard.writeText(text).then(() => {
    alert("Text copied to clipboard!");
  });
});
