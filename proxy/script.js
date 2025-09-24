// Tool built for https://freeaitoolsonline.com/

document.getElementById("fetchProxies").addEventListener("click", async () => {
    const loader = document.getElementById("loader");
    const table = document.getElementById("proxyTable");
    const tbody = document.getElementById("proxyBody");

    loader.classList.remove("d-none");
    table.classList.add("d-none");
    tbody.innerHTML = "";

    try {
        // Simulated fetch - replace URL with your actual API endpoint
        const apiKey = "AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y";
        const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent");
        const data = await response.json();

        data.proxies.forEach(proxy => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${proxy.ip}</td>
                <td>${proxy.port}</td>
                <td>${proxy.country}</td>
                <td>${proxy.protocol}</td>
                <td>${proxy.last_checked}</td>
            `;
            tbody.appendChild(row);
        });

        loader.classList.add("d-none");
        table.classList.remove("d-none");

    } catch (error) {
        loader.classList.add("d-none");
        alert("Failed to fetch proxy list. Please try again later.");
    }
});
