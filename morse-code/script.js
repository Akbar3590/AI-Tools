// Tool built for https://freeaitoolsonline.com/

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const encodeBtn = document.getElementById("encodeBtn");
const decodeBtn = document.getElementById("decodeBtn");
const clearBtn = document.getElementById("clearBtn");
const loader = document.getElementById("loader");

// Morse code dictionary
const morseCodeMap = {
  "A": ".-", "B": "-...", "C": "-.-.", "D": "-..",
  "E": ".", "F": "..-.", "G": "--.", "H": "....",
  "I": "..", "J": ".---", "K": "-.-", "L": ".-..",
  "M": "--", "N": "-.", "O": "---", "P": ".--.",
  "Q": "--.-", "R": ".-.", "S": "...", "T": "-",
  "U": "..-", "V": "...-", "W": ".--", "X": "-..-",
  "Y": "-.--", "Z": "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--",
  "4": "....-", "5": ".....", "6": "-....", "7": "--...",
  "8": "---..", "9": "----."
};

// Reverse map for decoding
const textMap = {};
for (let key in morseCodeMap) {
  textMap[morseCodeMap[key]] = key;
}

// Show loader for UX
function showLoader() {
  loader.classList.remove("d-none");
  setTimeout(() => loader.classList.add("d-none"), 500);
}

// Encode text to Morse
encodeBtn.addEventListener("click", () => {
  showLoader();
  const text = inputText.value.toUpperCase();
  let result = "";
  for (let char of text) {
    if (morseCodeMap[char]) {
      result += morseCodeMap[char] + " ";
    } else if (char === " ") {
      result += "/ "; // slash for space
    }
  }
  outputText.value = result.trim();
});

// Decode Morse to Text
decodeBtn.addEventListener("click", () => {
  showLoader();
  const morse = inputText.value.trim().split(" ");
  let result = "";
  for (let code of morse) {
    if (code === "/") {
      result += " ";
    } else if (textMap[code]) {
      result += textMap[code];
    }
  }
  outputText.value = result;
});

// Clear input and output
clearBtn.addEventListener("click", () => {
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