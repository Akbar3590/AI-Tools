/* script.js */

document.addEventListener("DOMContentLoaded", () => {
    const convertButton = document.getElementById("convertToAscii");
    const textInput = document.getElementById("textInput");
    const asciiOutputTextarea = document.getElementById("asciiOutput");
    const asciiOutputContainer = document.getElementById("asciiOutputContainer");
    const copyButton = document.getElementById("copyAscii");
    const loader = document.getElementById("loader");

    convertButton.addEventListener("click", () => {
        loader.classList.remove("d-none");
        asciiOutputContainer.classList.add("d-none");
        asciiOutputTextarea.value = "";

        const inputText = textInput.value;
        let asciiOutput = "";

        for (let i = 0; i < inputText.length; i++) {
            const charCode = inputText.charCodeAt(i);
            asciiOutput += charCode + " ";
        }

        asciiOutputTextarea.value = asciiOutput.trim();
        asciiOutputContainer.classList.remove("d-none");
        loader.classList.add("d-none");
    });

    copyButton.addEventListener("click", () => {
        asciiOutputTextarea.select();
        asciiOutputTextarea.setSelectionRange(0, 99999); // For mobile devices
        document.execCommand("copy");
        alert("ASCII output copied to clipboard!");
    });
});

// Tool built for https://freeaitoolsonline.com/


