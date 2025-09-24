/* script.js */

document.addEventListener("DOMContentLoaded", () => {
    const generateButton = document.getElementById("generateSitemap");
    const urlListTextarea = document.getElementById("urlList");
    const sitemapOutputTextarea = document.getElementById("sitemapOutput");
    const sitemapOutputContainer = document.getElementById("sitemapOutputContainer");
    const copyButton = document.getElementById("copySitemap");
    const loader = document.getElementById("loader");

    generateButton.addEventListener("click", () => {
        loader.classList.remove("d-none");
        sitemapOutputContainer.classList.add("d-none");
        sitemapOutputTextarea.value = "";

        const urls = urlListTextarea.value.split(/\n/).map(url => url.trim()).filter(url => url !== "");

        if (urls.length === 0) {
            alert("Please enter at least one URL.");
            loader.classList.add("d-none");
            return;
        }

        let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        sitemapXml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

        const lastMod = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

        urls.forEach(url => {
            sitemapXml += `  <url>\n`;
            sitemapXml += `    <loc>${url}</loc>\n`;
            sitemapXml += `    <lastmod>${lastMod}</lastmod>\n`;
            sitemapXml += `    <changefreq>daily</changefreq>\n`;
            sitemapXml += `    <priority>0.7</priority>\n`;
            sitemapXml += `  </url>\n`;
        });

        sitemapXml += `</urlset>`;

        sitemapOutputTextarea.value = sitemapXml;
        sitemapOutputContainer.classList.remove("d-none");
        loader.classList.add("d-none");
    });

    copyButton.addEventListener("click", () => {
        sitemapOutputTextarea.select();
        sitemapOutputTextarea.setSelectionRange(0, 99999); // For mobile devices
        document.execCommand("copy");
        alert("Sitemap XML copied to clipboard!");
    });
});

// Tool built for https://freeaitoolsonline.com/


