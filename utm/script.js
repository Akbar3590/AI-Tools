  // Show custom input when "Other (Custom)" is selected
  function handleCustomInput(selectId, inputId) {
    const selectEl = document.getElementById(selectId);
    const inputEl = document.getElementById(inputId);

    selectEl.addEventListener("change", function () {
      if (this.value === "custom") {
        inputEl.classList.remove("d-none");
        inputEl.focus();
      } else {
        inputEl.classList.add("d-none");
        inputEl.value = "";
      }
    });
  }

  handleCustomInput("utmSource", "utmSourceCustom");
  handleCustomInput("utmMedium", "utmMediumCustom");
  handleCustomInput("utmName", "utmNameCustom");

  // When generating, use custom input if provided
  document.getElementById("generateBtn").addEventListener("click", function() {
    const websiteUrl = document.getElementById("websiteUrl").value.trim();
    if (!websiteUrl) {
      alert("Please enter a website URL.");
      return;
    }

    let utmSource = document.getElementById("utmSource").value;
    const utmSourceCustom = document.getElementById("utmSourceCustom").value.trim();
    if (utmSource === "custom" && utmSourceCustom) utmSource = utmSourceCustom;

    let utmMedium = document.getElementById("utmMedium").value;
    const utmMediumCustom = document.getElementById("utmMediumCustom").value.trim();
    if (utmMedium === "custom" && utmMediumCustom) utmMedium = utmMediumCustom;

    let utmName = document.getElementById("utmName").value;
    const utmNameCustom = document.getElementById("utmNameCustom").value.trim();
    if (utmName === "custom" && utmNameCustom) utmName = utmNameCustom;

    const utmTerm = document.getElementById("utmTerm").value.trim();
    const utmContent = document.getElementById("utmContent").value.trim();

    // Build query params
    let params = [];
    if (utmSource) params.push(`utm_source=${encodeURIComponent(utmSource)}`);
    if (utmMedium) params.push(`utm_medium=${encodeURIComponent(utmMedium)}`);
    if (utmName) params.push(`utm_campaign=${encodeURIComponent(utmName)}`);
    if (utmTerm) params.push(`utm_term=${encodeURIComponent(utmTerm)}`);
    if (utmContent) params.push(`utm_content=${encodeURIComponent(utmContent)}`);

    // Combine into final URL
    const separator = websiteUrl.includes("?") ? "&" : "?";
    const finalUrl = websiteUrl + (params.length ? separator + params.join("&") : "");

    // Display result
// Display result
const resultEl = document.getElementById("result");
resultEl.innerHTML = `
  <div class="card shadow-sm p-3">
    <h5>Generated UTM URL:</h5>
    <p><a href="${finalUrl}" target="_blank">${finalUrl}</a></p>
    <button class="btn btn-primary fw-bold btn-sm" id="copyBtn">
      Copy to Clipboard
    </button>
    <span id="copyMsg" class="text-success ms-2" style="display:none;">✔ Copied!</span>
  </div>
`;

// Copy button confirmation
document.getElementById("copyBtn").addEventListener("click", () => {
  navigator.clipboard.writeText(finalUrl).then(() => {
    const msgEl = document.getElementById("copyMsg");
    msgEl.style.display = "inline";   // Show success message
    setTimeout(() => {
      msgEl.style.display = "none";   // Hide after 2s
    }, 2000);
  });
}); // ✅ this closing ); was missing
  });
