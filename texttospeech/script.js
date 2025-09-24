// script.js

let availableVoices = [];

// Populate voices dynamically
function loadVoices() {
  availableVoices = speechSynthesis.getVoices();

  const voiceSelect = document.getElementById("voiceSelect");
  voiceSelect.innerHTML = ""; // clear old options

  availableVoices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(option);
  });
}

// Trigger loading of voices
speechSynthesis.onvoiceschanged = loadVoices;

document.getElementById("generateBtn").addEventListener("click", () => {
  const text = document.getElementById("textInput").value.trim();
  const lang = document.getElementById("languageSelect").value;
  const voiceIndex = document.getElementById("voiceSelect").value;
  const speed = parseFloat(document.getElementById("speedRange").value);

  if (!text) {
    alert("Please enter some text to convert.");
    return;
  }

  // Create utterance
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = lang || "en-US";
  speech.rate = speed;

  // Apply selected voice if available
  if (voiceIndex !== "" && availableVoices[voiceIndex]) {
    speech.voice = availableVoices[voiceIndex];
  }

  // Speak
  speechSynthesis.cancel(); // stop any ongoing speech
  speechSynthesis.speak(speech);

  // Show dummy audio player
  const audioContainer = document.getElementById("audioContainer");
  audioContainer.classList.remove("d-none");
  document.getElementById("audioPlayer").classList.add("d-none");
  document.getElementById("downloadBtn").classList.add("d-none");
  document.getElementById("copyBtn").classList.add("d-none");
});
