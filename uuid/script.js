// Tool built for https://freeaitoolsonline.com/

document.getElementById("generateBtn").addEventListener("click", () => {
  const version = document.getElementById("uuidVersion").value;
  const count = parseInt(document.getElementById("uuidCount").value);
  const output = document.getElementById("uuidOutput");
  const loader = document.getElementById("loader");

  if (!count || count < 1 || count > 50) {
    alert("Please enter a number between 1 and 50.");
    return;
  }

  output.value = "";
  loader.classList.remove("d-none");

  setTimeout(() => {
    let uuids = [];
    for (let i = 0; i < count; i++) {
      if (version === "v4") {
        uuids.push(crypto.randomUUID());
      } else if (version === "v1") {
        uuids.push(generateUUIDv1());
      }
    }
    output.value = uuids.join("\n");
    loader.classList.add("d-none");
  }, 400);
});

// Copy button
document.getElementById("copyBtn").addEventListener("click", () => {
  const text = document.getElementById("uuidOutput").value;
  if (text.trim() === "") {
    alert("No UUIDs to copy!");
    return;
  }
  navigator.clipboard.writeText(text);
  alert("UUIDs copied to clipboard!");
});

// Clear button
document.getElementById("clearBtn").addEventListener("click", () => {
  document.getElementById("uuidOutput").value = "";
});

// Simple UUIDv1 generator (timestamp + random suffix)
function generateUUIDv1() {
  const now = Date.now();
  const random = crypto.getRandomValues(new Uint8Array(8));
  return (
    now.toString(16).padStart(12, "0") +
    "-" +
    Array.from(random).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 20)
  ).slice(0, 36);
}
