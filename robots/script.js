/* script.js */

document.addEventListener("DOMContentLoaded", () => {
    const generateButton = document.getElementById("generateRobots");
    const defaultRobotsSelect = document.getElementById("defaultRobots");
    const crawlDelaySelect = document.getElementById("crawlDelay");
    const sitemapUrlInput = document.getElementById("sitemapUrl");
    const robotsOutputTextarea = document.getElementById("robotsOutput");
    const robotsOutputContainer = document.getElementById("robotsOutputContainer");
    const copyButton = document.getElementById("copyRobots");
    const loader = document.getElementById("loader");
    const restrictedPathsContainer = document.getElementById("restrictedPathsContainer");

    const searchRobots = {
        googleBot: document.getElementById("googleBot"),
        googleImageBot: document.getElementById("googleImageBot"),
        googleMobileBot: document.getElementById("googleMobileBot"),
        msnBot: document.getElementById("msnBot"),
        yahooBot: document.getElementById("yahooBot"),
        yahooMmBot: document.getElementById("yahooMmBot"),
        yahooBlogsBot: document.getElementById("yahooBlogsBot"),
        askTeomaBot: document.getElementById("askTeomaBot"),
        gigaBlastBot: document.getElementById("gigaBlastBot"),
        dmozCheckerBot: document.getElementById("dmozCheckerBot"),
        nutchBot: document.getElementById("nutchBot"),
        alexaWaybackBot: document.getElementById("alexaWaybackBot"),
        baiduBot: document.getElementById("baiduBot"),
        naverBot: document.getElementById("naverBot"),
        msnPicSearchBot: document.getElementById("msnPicSearchBot"),
    };

    // Function to add a new restricted path input field
    function addRestrictedPathInput(value = '') {
        const div = document.createElement('div');
        div.classList.add('input-group', 'mb-3');
        div.innerHTML = `
            <input type="text" class="form-control restricted-path-input" placeholder="/cgi-bin/" value="${value}">
            <button class="btn btn-outline-secondary remove-restricted-path" type="button">-</button>
            <button class="btn btn-outline-secondary add-restricted-path" type="button">+</button>
        `;
        restrictedPathsContainer.appendChild(div);

        // Add event listeners for the new buttons
        div.querySelector('.remove-restricted-path').addEventListener('click', () => {
            div.remove();
        });
        div.querySelector('.add-restricted-path').addEventListener('click', () => {
            addRestrictedPathInput();
        });
    }

    // Initial restricted path input
    addRestrictedPathInput('/cgi-bin/');

    generateButton.addEventListener("click", () => {
        loader.classList.remove("d-none");
        robotsOutputContainer.classList.add("d-none");
        robotsOutputTextarea.value = "";

        let robotsTxtContent = "";

        // Default rules
        const defaultRule = defaultRobotsSelect.value;
        const crawlDelay = crawlDelaySelect.value;

        robotsTxtContent += `User-agent: *\n`;
        if (defaultRule === "disallow") {
            robotsTxtContent += `Disallow: /\n`;
        }
        if (crawlDelay !== "0") {
            robotsTxtContent += `Crawl-delay: ${crawlDelay}\n`;
        }

        // Specific search robot rules
        for (const bot in searchRobots) {
            const botName = bot.replace(/([A-Z])/g, '-$1').toLowerCase().replace('bot', ''); // Convert camelCase to kebab-case and remove 'bot'
            const rule = searchRobots[bot].value;
            if (rule !== "default") {
                robotsTxtContent += `\nUser-agent: ${botName === 'googleimage' ? 'Googlebot-Image' : botName === 'googlemobile' ? 'Googlebot-Mobile' : botName === 'msnpicsearch' ? 'MSNBot-Media' : botName.replace('bot', '')}\n`;
                robotsTxtContent += `${rule === "disallow" ? "Disallow" : "Allow"}: /\n`;
            }
        }

        // Restricted Directories
        const restrictedPathInputs = document.querySelectorAll('.restricted-path-input');
        restrictedPathInputs.forEach(input => {
            const path = input.value.trim();
            if (path) {
                robotsTxtContent += `Disallow: ${path}\n`;
            }
        });

        // Sitemap URL
        const sitemapUrl = sitemapUrlInput.value.trim();
        if (sitemapUrl) {
            robotsTxtContent += `\nSitemap: ${sitemapUrl}\n`;
        }

        robotsOutputTextarea.value = robotsTxtContent;
        robotsOutputContainer.classList.remove("d-none");
        loader.classList.add("d-none");
    });

    copyButton.addEventListener("click", () => {
        robotsOutputTextarea.select();
        robotsOutputTextarea.setSelectionRange(0, 99999); // For mobile devices
        document.execCommand("copy");
        alert("Robots.txt content copied to clipboard!");
    });
});

// Tool built for https://freeaitoolsonline.com/


