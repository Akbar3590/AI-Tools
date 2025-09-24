document.getElementById('compressBtn').addEventListener('click', () => {
  const fileInput = document.getElementById('fileElem');
  const downloadBtn = document.getElementById('downloadBtn');
  const compressionLevel = document.getElementById('compressionRange').value;

  if (!fileInput.files.length) {
    alert('Please select a PDF file first.');
    return;
  }

  const file = fileInput.files[0];

  // Simulated compression message
  console.log(`Compressing ${file.name} at ${compressionLevel} level`);

  // Simulate "compression" by recreating the blob
  const blob = new Blob([file], { type: file.type });
  const url = URL.createObjectURL(blob);

  downloadBtn.href = url;
  downloadBtn.style.display = 'inline-block';
});
