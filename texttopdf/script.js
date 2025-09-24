// Tool built for https://freeaitoolsonline.com/
// Convert text input into PDF using jsPDF

function generatePDF() {
  const text = document.getElementById("textInput").value.trim();

  if (!text) {
    alert("Please enter some text to convert.");
    return;
  }

  const doc = new jsPDF({
    orientation: "p",
    unit: "mm",
    format: "a4"
  });

  const lineHeight = 10;
  const lines = doc.splitTextToSize(text, 180); // 180mm width
  let y = 20;

  lines.forEach(line => {
    if (y > 280) { // Check for page overflow
      doc.addPage();
      y = 20;
    }
    doc.text(line, 15, y);
    y += lineHeight;
  });

  // Save PDF as Blob URL
  const blob = doc.output("blob");
  const blobURL = URL.createObjectURL(blob);
  const downloadBtn = document.getElementById("downloadBtn");

  downloadBtn.href = blobURL;
  downloadBtn.classList.remove("d-none");
}
