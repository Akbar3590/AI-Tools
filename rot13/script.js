// ROT13 Encoder/Decoder Tool
// Tool built for https://freeaitoolsonline.com/

// ROT13 function
function rot13(str) {
  return str.replace(/[a-zA-Z]/g, function (char) {
    const base = char <= "Z" ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
  });
}

// DOM elements
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const loader = document.getElementById("loader");

document.getElementById("encodeBtn").addEventListener("click", () => {
  loader.classList.remove("d-none");
  setTimeout(() => {
    outputText.value = rot13(inputText.value);
    loader.classList.add("d-none");
  }, 500);
});

document.getElementById("decodeBtn").addEventListener("click", () => {
  loader.classList.remove("d-none");
  setTimeout(() => {
    outputText.value = rot13(inputText.value);
    loader.classList.add("d-none");
  }, 500);
});

document.getElementById("clearBtn").addEventListener("click", () => {
  inputText.value = "";
  outputText.value = "";
});


// Copy result to clipboard
function copyResult() {
const resultBox = document.getElementById("outputText");
resultBox.select();
document.execCommand("copy");
alert("Copied to clipboard!");
}