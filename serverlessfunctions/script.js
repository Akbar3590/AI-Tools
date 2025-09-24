// Tool built for https://freeaitoolsonline.com/
document.getElementById("runFunction").addEventListener("click", () => {
    const code = document.getElementById("functionCode").value.trim();
    const inputText = document.getElementById("inputData").value.trim();
    const outputEl = document.getElementById("output");
    const loader = document.getElementById("loader");

    if (!code) {
        alert("Please enter your function code");
        return;
    }

    loader.classList.remove("d-none");
    outputEl.textContent = "";

    setTimeout(() => {
        try {
            const func = new Function("input", code + "\nreturn main(input);");
            const inputData = inputText ? JSON.parse(inputText) : {};
            const result = func(inputData);
            outputEl.textContent = JSON.stringify(result, null, 2);
        } catch (err) {
            outputEl.textContent = "Error: " + err.message;
        } finally {
            loader.classList.add("d-none");
        }
    }, 500);
});
