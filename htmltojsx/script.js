// Tool built for https://freeaitoolsonline.com/

document.getElementById('convertBtn').addEventListener('click', async function () {
    const loader = document.getElementById('loader');
    const htmlCode = document.getElementById('htmlInput').value.trim();

    if (!htmlCode) {
        alert("Please enter HTML code before converting.");
        return;
    }

    loader.classList.remove('d-none');
    document.getElementById('jsxOutput').value = '';

    try {
        // API Request to Gemini 2.0 Flash for intelligent HTML to JSX conversion
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={{SECRET:GOOGLE_GEMINI_KEY}}",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        role: "user",
                        parts: [{
                            text: `Convert the following HTML into clean, valid JSX for React:
                            HTML Code:
                            ${htmlCode}
                            Rules:
                            - Replace 'class' with 'className'
                            - Replace 'for' with 'htmlFor'
                            - Ensure self-closing tags where required
                            - Keep indentation clean
                            - Do NOT wrap output in backticks or markdown formatting
                            Output only the JSX code`
                        }]
                    }]
                })
            }
        );

        const data = await response.json();
        if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
            document.getElementById('jsxOutput').value = data.candidates[0].content.parts[0].text.trim();
        } else {
            throw new Error("No output from AI, using fallback method.");
        }

    } catch (error) {
        console.error("API Error:", error);
        // Fallback: Simple Regex Conversion
        let jsxCode = htmlCode
            .replace(/class=/g, 'className=')
            .replace(/for=/g, 'htmlFor=')
            .replace(/(\<\w+)(\s*[^>]*)(?<!\/)\>/g, (match) => {
                if (/^(<img|<input|<br|<hr|<meta|<link)/i.test(match)) {
                    return match.replace(/\>$/, ' />');
                }
                return match;
            });
        document.getElementById('jsxOutput').value = jsxCode;
    } finally {
        loader.classList.add('d-none');
    }
});

document.getElementById('copyBtn').addEventListener('click', function () {
    const output = document.getElementById('jsxOutput');
    if (!output.value.trim()) {
        alert("No JSX code to copy.");
        return;
    }
    output.select();
    document.execCommand('copy');
    alert('JSX code copied to clipboard!');
});

document.getElementById('clearBtn').addEventListener('click', function () {
    document.getElementById('htmlInput').value = '';
    document.getElementById('jsxOutput').value = '';
});
