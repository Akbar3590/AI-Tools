document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('imageInput');
  const base64Output = document.getElementById('base64Output');
  const outputContainer = document.getElementById('outputContainer');

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]; // extract only base64
      base64Output.value = base64;
      updateBase64Outputs(base64);
      outputContainer.style.display = 'block';
    };
    reader.readAsDataURL(file); // You forgot this line to trigger the reading
  });

  function copyBase64() {
    const base64 = document.getElementById('base64Output');
    base64.select();
    document.execCommand('copy');
    alert('Base64 copied!');
  }

  function updateBase64Outputs(base64Data) {
    const imgTag = `<img src="data:image/png;base64,${base64Data}" alt="Base64 Image" />`;
    const cssCode = `background-image: url('data:image/png;base64,${base64Data}');`;

    document.getElementById('imgTagTextarea').value = imgTag;
    document.getElementById('cssTextarea').value = cssCode;
  }

  function copyImgTag() {
    const textarea = document.getElementById('imgTagTextarea');
    textarea.select();
    document.execCommand('copy');
  }

  function copyCss() {
    const textarea = document.getElementById('cssTextarea');
    textarea.select();
    document.execCommand('copy');
  }

  // Make copy buttons work globally
  window.copyBase64 = copyBase64;
  window.copyImgTag = copyImgTag;
  window.copyCss = copyCss;
});
