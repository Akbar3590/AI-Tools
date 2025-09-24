// Tool built for https://freeaitoolsonline.com/

const inputText = document.getElementById("inputText");
const fontSize = document.getElementById("fontSize");
const fontColor = document.getElementById("fontColor");
const textShadow = document.getElementById("textShadow");
const letterSpacing = document.getElementById("letterSpacing");
const textTransform = document.getElementById("textTransform");
const bgGradient = document.getElementById("bgGradient");
const previewArea = document.getElementById("previewArea");
const outputCss = document.getElementById("outputCss");
const generateBtn = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const loader = document.getElementById("loader");

// Apply styles live
function applyStyles() {
  previewArea.textContent = inputText.value || "Sample Text";
  previewArea.style.fontSize = fontSize.value + "px";
  previewArea.style.color = fontColor.value;
  previewArea.style.textShadow = textShadow.value;
  previewArea.style.letterSpacing = letterSpacing.value + "px";
  previewArea.style.textTransform = textTransform.value;
  previewArea.style.background = bgGradient.value || "transparent";

  // Generate CSS code
  const cssCode = `
  font-size: ${fontSize.value}px;
  color: ${fontColor.value};
  text-shadow: ${textShadow.value || "none"};
  letter-spacing: ${letterSpacing.value}px;
  text-transform: ${textTransform.value};
  background: ${bgGradient.value || "transparent"};
  `;
  outputCss.value = cssCode.trim();
}

// Update on generate button
generateBtn.addEventListener("click", () => {
  loader.classList.remove("d-none");
  setTimeout(() => {
    applyStyles();
    loader.classList.add("d-none");
  }, 500);
});

// Copy CSS
copyBtn.addEventListener("click", () => {
  outputCss.select();
  document.execCommand("copy");
  alert("CSS copied to clipboard!");
});

// Live update when inputs change
[inputText, fontSize, fontColor, textShadow, letterSpacing, textTransform, bgGradient].forEach(el => {
  el.addEventListener("input", applyStyles);
});

// Initial load
applyStyles();
