// ASCII to Text Converter
// Tool built for https://freeaitoolsonline.com/

document.getElementById("convertBtn").addEventListener("click", () => {
  const input = document.getElementById("asciiInput").value.trim();
  const output = document.getElementById("textOutput");
  const loader = document.getElementById("loader");

  if (!input) {
    output.value = "Please enter ASCII codes first.";
    return;
  }

  loader.classList.remove("d-none");

  setTimeout(() => {
    const asciiArray = input.split(/[\s,]+/).map(num => parseInt(num, 10));
    const text = asciiArray.map(code => {
      return isNaN(code) ? "" : String.fromCharCode(code);
    }).join("");

    output.value = text;
    loader.classList.add("d-none");
  }, 500); // simulate loading effect
});

document.getElementById("clearBtn").addEventListener("click", () => {
  document.getElementById("asciiInput").value = "";
  document.getElementById("textOutput").value = "";
});

document.addEventListener("DOMContentLoaded", function () {
  const copyBtn = document.getElementById("copyBtn");

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const textOutput = document.getElementById("textOutput");

      if (!textOutput) {
        alert("Output box not found!");
        return;
      }

      const resultText = textOutput.value;

      if (resultText.trim() !== "") {
        navigator.clipboard.writeText(resultText).then(() => {
          alert("Copied to clipboard!");
        }).catch(err => {
          console.error("Failed to copy text: ", err);
        });
      } else {
        alert("No text to copy!");
      }
    });
  }
});
