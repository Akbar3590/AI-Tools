// Tool built for https://freeaitoolsonline.com/

function parsePageSelection(input, totalPages) {
  const pages = new Set();
  const parts = input.split(',');

  parts.forEach(part => {
    const range = part.trim().split('-').map(n => parseInt(n));
    if (range.length === 1 && !isNaN(range[0])) {
      if (range[0] >= 1 && range[0] <= totalPages) pages.add(range[0]);
    } else if (range.length === 2) {
      const [start, end] = range;
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = start; i <= end && i <= totalPages; i++) {
          if (i >= 1) pages.add(i);
        }
      }
    }
  });

  return Array.from(pages).sort((a, b) => a - b);
}

document.getElementById('convertBtn').addEventListener('click', async () => {
  const file = document.getElementById('pdfInput').files[0];
  const outputArea = document.getElementById('outputArea');
  const pageInput = document.getElementById('pageSelection').value.trim();

  outputArea.innerHTML = '';

  if (!file || file.type !== 'application/pdf') {
    alert('Please select a valid PDF file.');
    return;
  }

  const fileReader = new FileReader();
  fileReader.onload = async function () {
    const typedArray = new Uint8Array(this.result);
    const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
    const selectedPages = pageInput
      ? parsePageSelection(pageInput, pdf.numPages)
      : [...Array(pdf.numPages).keys()].map(i => i + 1); // If none selected, default to all pages

    if (selectedPages.length === 0) {
      alert('No valid page numbers selected.');
      return;
    }

    for (const i of selectedPages) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({ canvasContext: context, viewport }).promise;

      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `page-${i}.bmp`;
        link.textContent = `Download Page ${i}`;
        link.className = 'btn btn-success d-block my-2 px-3 py-2 rounded-3 text-center';
        outputArea.appendChild(link);
      }, 'image/bmp');
    }
  };
  fileReader.readAsArrayBuffer(file);
});
