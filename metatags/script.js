// Tool built for https://freeaitoolsonline.com/

document.getElementById("generateBtn").addEventListener("click", async () => {
    const toolName = document.getElementById("toolName").value.trim();
    if (!toolName) {
        alert("Please enter a tool or page name");
        return;
    }

    const loader = document.getElementById("loader");
    const output = document.getElementById("output");

    loader.classList.remove("d-none");
    output.classList.add("d-none");

    try {
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC7yg_UqCwe9xRu5k5rAQe2AaDHfYwrQ5Y",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Generate an SEO meta title (max 60 chars), meta description (max 160 chars), meta keywords, and a full detailed SEO-friendly description (300–500 characters) for the tool named "${toolName}". Output valid JSON ONLY with keys: title, description, keywords, full_description.`
                        }]
                    }]
                })
            }
        );

        const data = await response.json();

        let textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

        // Clean up possible markdown JSON formatting
        textResponse = textResponse
            .replace(/```json/gi, "")
            .replace(/```/g, "")
            .trim();

        let jsonOutput;
        try {
            jsonOutput = JSON.parse(textResponse);
        } catch (e) {
            console.error("Failed to parse JSON. Raw output:", textResponse);
            alert("Error: The AI returned invalid JSON. Please try again.");
            loader.classList.add("d-none");
            return;
        }

        // Assign values
        document.getElementById("metaTitle").value = jsonOutput.title || "";
        document.getElementById("metaDescription").value = jsonOutput.description || "";
        document.getElementById("metaKeywords").value = jsonOutput.keywords || "";
        document.getElementById("fullDescription").value = jsonOutput.full_description || "";

        // Update counters
        document.getElementById("titleCount").textContent = (jsonOutput.title || "").length;
        document.getElementById("descCount").textContent = (jsonOutput.description || "").length;
        document.getElementById("keywordsCount").textContent = (jsonOutput.keywords || "").length;
        document.getElementById("fullDescCount").textContent = (jsonOutput.full_description || "").length;

        // Show output
        output.classList.remove("d-none");
    } catch (err) {
        alert("Error generating meta tags. Please try again.");
        console.error(err);
    }

    loader.classList.add("d-none");
});

// Copy to clipboard
function copyToClipboard(elementId) {
    const el = document.getElementById(elementId);
    el.select();
    el.setSelectionRange(0, 99999); // Mobile support
    navigator.clipboard.writeText(el.value)
        .then(() => alert("Copied to clipboard!"))
        .catch(err => console.error("Failed to copy: ", err));
}
