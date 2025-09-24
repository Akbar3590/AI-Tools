// Tool built for https://freeaitoolsonline.com/
const browseBtn = document.getElementById('browseBtn');
const bmpFile = document.getElementById('bmpFile');
const fileName = document.getElementById('fileName');
const convertBtn = document.getElementById('convertBtn');

browseBtn.addEventListener('click', () => bmpFile.click());

bmpFile.addEventListener('change', () => {
  if (bmpFile.files.length > 0) {
    fileName.textContent = `Selected file: ${bmpFile.files[0].name}`;
  }
});

convertBtn.addEventListener('click', () => {
  const file = bmpFile.files[0];
  if (!file || file.type !== 'image/bmp') {
    alert('Please upload a valid BMP file.');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const pdfCanvas = document.createElement('canvas');
      const ctx = pdfCanvas.getContext('2d');
      pdfCanvas.width = img.width;
      pdfCanvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const pdfDataUrl = pdfCanvas.toDataURL('image/jpeg');
      const pdf = new window.jspdf.jsPDF();
      pdf.addImage(pdfDataUrl, 'JPEG', 0, 0, 210, (img.height * 210) / img.width);
      pdf.save('converted.pdf');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
});
