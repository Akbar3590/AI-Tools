// script.js

// Tool built for https://freeaitoolsonline.com/
document.getElementById('convertBtn').addEventListener('click', function () {
  const input = document.getElementById('pdfInput');
  const file = input.files[0];

  if (!file) {
    alert('Please upload a PDF file.');
    return;
  }

  // Simulate conversion (client-side dummy)
  setTimeout(() => {
    const downloadLink = document.getElementById('downloadLink');
    const downloadSection = document.getElementById('downloadSection');

    downloadLink.href = '#'; // Simulated
    downloadLink.download = file.name.replace('.pdf', '.docx');
    downloadLink.textContent = 'Download ' + file.name.replace('.pdf', '.docx');
    downloadSection.classList.remove('d-none');
  }, 2000);
});
