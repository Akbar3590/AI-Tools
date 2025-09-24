document.addEventListener("DOMContentLoaded", () => {
  const convertButton = document.getElementById("convertButton");
  const htmlInput = document.getElementById("htmlInput");
  const ampOutputTextarea = document.getElementById("ampOutput");
  const ampOutputContainer = document.getElementById("ampOutputContainer");
  const copyButton = document.getElementById("copyAmp");
  const loader = document.getElementById("loader");

  convertButton.addEventListener("click", () => {
    loader.classList.remove("d-none");
    ampOutputContainer.classList.add("d-none");
    ampOutputTextarea.value = "";

    let ampHtml = htmlInput.value;

    // 1. Replace <img> with <amp-img>
    ampHtml = ampHtml.replace(/<img([^>]+)>/g, (match, p1) => {
      if (!p1.includes("width=") || !p1.includes("height=")) {
        p1 += ` width="600" height="400" layout="responsive"`;
      }
      return `<amp-img${p1}></amp-img>`;
    });

    // 2. Replace <iframe> with <amp-iframe>
    ampHtml = ampHtml.replace(
      /<iframe([^>]+)><\/iframe>/g,
      `<amp-iframe$1 layout="responsive" sandbox="allow-scripts allow-same-origin"></amp-iframe>`
    );

    // 3. Remove non-AMP script tags (except JSON-LD)
    ampHtml = ampHtml.replace(
      /<script\b(?!type="application\/(?:ld\+json|json)")[^>]*>[\s\S]*?<\/script>/gi,
      ""
    );

    // 4. AMP boilerplate
    const ampBoilerplate = `
<!doctype html>
<html amp lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1">
<link rel="canonical" href="#">
<style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;
-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;
-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;
animation:-amp-start 8s steps(1,end) 0s 1 normal both}
@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}
@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}
@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}
@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}
@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;
-ms-animation:none;animation:none}</style></noscript>
<script async src="https://cdn.ampproject.org/v0.js"><\/script>

`;
    // Insert boilerplate appropriately
    if (ampHtml.includes("<head>") && ampHtml.includes("</head>")) {
      ampHtml = ampHtml.replace("<head>", ampBoilerplate + "<head>");
    } else if (ampHtml.includes("<html")) {
      ampHtml = ampHtml.replace(
        /<html[^>]*>/,
        `<html amp lang="en">\n${ampBoilerplate}<head>\n</head>\n<body>`
      );
      ampHtml += `</body>\n</html>`;
    } else {
      ampHtml = ampBoilerplate + `<head></head><body>\n${ampHtml}\n</body>\n</html>`;
    }

    // Move inline styles into <style amp-custom>
    const inlineStyles = [];
    ampHtml = ampHtml.replace(/style="([^"]*)"/g, (match, p1) => {
      inlineStyles.push(p1);
      return "";
    });

    if (inlineStyles.length > 0) {
      const styleAmpCustom = `<style amp-custom>\n${inlineStyles.join("\n")}\n</style>`;
      ampHtml = ampHtml.replace("</head>", `${styleAmpCustom}\n</head>`);
    }

    ampOutputTextarea.value = ampHtml;
    ampOutputContainer.classList.remove("d-none");
    loader.classList.add("d-none");
  });

  copyButton.addEventListener("click", () => {
    ampOutputTextarea.select();
    ampOutputTextarea.setSelectionRange(0, 99999);
    document.execCommand("copy");
    alert("AMP HTML copied to clipboard!");
  });
});
