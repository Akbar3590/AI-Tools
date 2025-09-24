/* script.js */

document.addEventListener("DOMContentLoaded", () => {
    const buildVocabularyButton = document.getElementById("buildVocabulary");
    const wordInput = document.getElementById("wordInput");
    const vocabularyOutputTextarea = document.getElementById("vocabularyOutput");
    const vocabularyOutputContainer = document.getElementById("vocabularyOutputContainer");
    const copyButton = document.getElementById("copyVocabulary");
    const loader = document.getElementById("loader");

    buildVocabularyButton.addEventListener("click", async () => {
        loader.classList.remove("d-none");
        vocabularyOutputContainer.classList.add("d-none");
        vocabularyOutputTextarea.value = "";

        const word = wordInput.value.trim();

        if (!word) {
            alert("Please enter a word.");
            loader.classList.add("d-none");
            return;
        }

        try {
            const API_KEY = "";
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: `Provide the definition, synonyms, antonyms, and 3 example sentences for the word: ${word}. Format the output clearly with headings for each section.`
                            }]
                        }]
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            const generatedContent = data.candidates[0].content.parts[0].text;

            vocabularyOutputTextarea.value = generatedContent;
            vocabularyOutputContainer.classList.remove("d-none");

        } catch (error) {
            console.error("Error fetching vocabulary data:", error);
            vocabularyOutputTextarea.value = `Error: Could not retrieve vocabulary data for '${word}'. Please try again later.`;
            vocabularyOutputContainer.classList.remove("d-none");
        } finally {
            loader.classList.add("d-none");
        }
    });

    copyButton.addEventListener("click", () => {
        vocabularyOutputTextarea.select();
        vocabularyOutputTextarea.setSelectionRange(0, 99999); // For mobile devices
        document.execCommand("copy");
        alert("Vocabulary details copied to clipboard!");
    });
});

// Tool built for https://freeaitoolsonline.com/


