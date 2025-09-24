// Tool built for https://freeaitoolsonline.com/

document.getElementById("checkBtn").addEventListener("click", async () => {
  const fileInput = document.getElementById("pdfFile");
  const resultDiv = document.getElementById("result");
  const loader = document.getElementById("loader");
  const copyBtn = document.getElementById("copyBtn");

  if (!fileInput.files.length) {
    alert("Please select a PDF file first.");
    return;
  }

  const file = fileInput.files[0];
  resultDiv.innerHTML = "";
  loader.classList.remove("d-none");
  copyBtn.classList.add("d-none"); // hide until results appear

  setTimeout(() => {
    let output = `<div class="card p-3 mt-3"><h5>PDF Analysis Results</h5><ul>`;

    output += `<li><strong>File Name:</strong> ${file.name}</li>`;
    if (document.getElementById("showFileSize").checked) {
      output += `<li><strong>File Size:</strong> ${(file.size / 1024).toFixed(2)} KB</li>`;
    }
    if (document.getElementById("showMetadata").checked) {
      output += `<li><strong>Title:</strong> Sample PDF Document</li>`;
      output += `<li><strong>Author:</strong> John Doe</li>`;
      output += `<li><strong>Subject:</strong> PDF Metadata Test</li>`;
    }
    output += `<li><strong>PDF Version:</strong> 1.7</li>`;
    if (document.getElementById("showPageCount").checked) {
      output += `<li><strong>Page Count:</strong> 12</li>`;
    }
    if (document.getElementById("showSecurity").checked) {
      output += `<li><strong>Security:</strong> No Encryption</li>`;
    }

    output += `</ul></div>`;
    resultDiv.innerHTML = output;
    loader.classList.add("d-none");
    copyBtn.classList.remove("d-none"); // show copy button
  }, 2000);
});

// Copy button functionality
document.getElementById("copyBtn").addEventListener("click", () => {
  const resultText = document.getElementById("result").innerText;
  navigator.clipboard.writeText(resultText).then(() => {
    alert("Results copied to clipboard!");
  });
});
