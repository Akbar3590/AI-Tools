// Tool built for https://freeaitoolsonline.com/

document.getElementById("explainBtn").addEventListener("click", async () => {
    const errorMessage = document.getElementById("errorInput").value.trim();
    const loader = document.getElementById("loader");
    const output = document.getElementById("output");
    const copyBtn = document.getElementById("copyBtn");

    if (!errorMessage) {
        output.innerHTML = "<span class='text-danger'>Please paste an error message first.</span>";
        copyBtn.style.display = "none";
        return;
    }

    output.innerHTML = "";
    copyBtn.style.display = "none";
    loader.classList.remove("d-none");

    try {
        const apiKey = "AIzaSyDT68T9zkLnLjuUft70ZcTBxqgU-fREWKY";
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + apiKey,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: `Explain this error in simple plain text and suggest how to fix it:\n\n${errorMessage}` }]
                    }]
                })
            }
        );

        const data = await response.json();
        loader.classList.add("d-none");

        if (data.candidates && data.candidates[0].content.parts[0].text) {
            const explanation = data.candidates[0].content.parts[0].text;
            output.innerHTML = `<p>${explanation.replace(/\n/g, "<br>")}</p>`;
            copyBtn.style.display = "inline-block";

            // Store text in button attribute for copying
            copyBtn.setAttribute("data-text", explanation);
        } else {
            output.innerHTML = "<span class='text-danger'>Could not explain the error. Please try again.</span>";
            copyBtn.style.display = "none";
        }
    } catch (err) {
        loader.classList.add("d-none");
        output.innerHTML = "<span class='text-danger'>An error occurred while fetching the explanation.</span>";
        copyBtn.style.display = "none";
    }
});

// Copy to Clipboard Functionality
document.getElementById("copyBtn").addEventListener("click", () => {
    const textToCopy = document.getElementById("copyBtn").getAttribute("data-text");
    navigator.clipboard.writeText(textToCopy).then(() => {
        const btn = document.getElementById("copyBtn");
        btn.innerText = "Copied!";
        setTimeout(() => btn.innerText = "Copy Explanation", 1500);
    });
});
