// Tool built for https://freeaitoolsonline.com/

// Caesar Cipher Shift Function
function caesarShift(str, shift) {
  return str.replace(/[a-z]/gi, function (char) {
    const start = char === char.toUpperCase() ? 65 : 97;
    return String.fromCharCode(((char.charCodeAt(0) - start + shift + 26) % 26) + start);
  });
}

// DOM Elements
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const shiftValue = document.getElementById("shiftValue");
const encodeBtn = document.getElementById("encodeBtn");
const decodeBtn = document.getElementById("decodeBtn");
const loader = document.getElementById("loader");

// Encode
encodeBtn.addEventListener("click", () => {
  loader.classList.remove("d-none");
  setTimeout(() => {
    const shift = parseInt(shiftValue.value) || 3;
    outputText.value = caesarShift(inputText.value, shift);
    loader.classList.add("d-none");
  }, 500);
});

// Decode
decodeBtn.addEventListener("click", () => {
  loader.classList.remove("d-none");
  setTimeout(() => {
    const shift = parseInt(shiftValue.value) || 3;
    outputText.value = caesarShift(inputText.value, -shift);
    loader.classList.add("d-none");
  }, 500);
});




// Copy result to clipboard
function copyResult() {
const resultBox = document.getElementById("outputText");
resultBox.select();
document.execCommand("copy");
alert("Copied to clipboard!");
}
