
const fromLanguage = document.getElementById("fromLanguage");
const toLanguage = document.getElementById("toLanguage");

const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const swapBtn = document.getElementById("swapBtn");
const translateBtn = document.getElementById("translateBtn");

const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const voiceBtn = document.getElementById("voiceBtn");

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const themeBtn = document.getElementById("themeBtn");
const status = document.getElementById("status");

const languageCodes = {
    en: "en-US",
    bn: "bn-IN",
    hi: "hi-IN",
    ur: "ur-PK",
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    it: "it-IT",
    pt: "pt-PT",
    ja: "ja-JP",
    "zh-CN": "zh-CN",
    ar: "ar-SA"
};



// 1. Language Swap

swapBtn.addEventListener("click", function () {

    const tempLanguage = fromLanguage.value;

    fromLanguage.value = toLanguage.value;
    toLanguage.value = tempLanguage;

    const tempText = inputText.value;

    inputText.value = outputText.value;
    outputText.value = tempText;

});


// 2. Translation API

translateBtn.addEventListener("click", async function () {

    const text = inputText.value.trim();

    if (!text) {
        alert("Please enter some text!");
        return;
    }

    if (new TextEncoder().encode(text).length > 500) {
        alert("Please enter a shorter text (maximum 500 bytes).");
        return;
    }

    const from = fromLanguage.value;
    const to = toLanguage.value;

    if (from === to) {
        outputText.value = text;
        saveHistory();
        status.textContent = "Translation completed!";
        return;
    }

    try {

        translateBtn.disabled = true;
        translateBtn.textContent = "Translating...";
        status.textContent = "Please wait...";

        const params = new URLSearchParams({
            q: text,
            langpair: `${from}|${to}`
        });

        const url =
            `https://api.mymemory.translated.net/get?${params}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Network error");
        }

        const data = await response.json();

        if (data.responseStatus !== 200) {
            throw new Error(data.responseDetails || "Translation failed");
        }

        outputText.value = data.responseData.translatedText;

        saveHistory();

        status.textContent = "Translation successful!";

    } catch (error) {

        outputText.value = "";
        status.textContent = "Translation failed.";

        alert("Error: " + error.message);

    } finally {

        translateBtn.disabled = false;
        translateBtn.textContent = "Translate";

    }

});


// 3. Copy Translation

copyBtn.addEventListener("click", async function () {

    const text = outputText.value.trim();

    if (!text) {
        alert("Nothing to copy!");
        return;
    }

    try {

        await navigator.clipboard.writeText(text);
        alert("Translation copied successfully!");

    } catch (error) {

        alert("Copy failed. Please try again.");

    }

});


// 4. Listen Translation

speakBtn.addEventListener("click", function () {

    const text = outputText.value.trim();

    if (!text) {
        alert("No translation available!");
        return;
    }

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = languageCodes[toLanguage.value];

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

});


// 5. Voice Input

voiceBtn.addEventListener("click", function () {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice input is not supported in this browser.");
        return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = languageCodes[fromLanguage.value];
    recognition.continuous = false;
    recognition.interimResults = false;

    status.textContent = "Listening...";

    recognition.onresult = function (event) {

        inputText.value = event.results[0][0].transcript;
        status.textContent = "Voice captured successfully!";

    };

    recognition.onerror = function () {

        status.textContent = "Voice recognition failed.";
        alert("Please check microphone permission.");

    };

    recognition.onend = function () {
        if (status.textContent === "Listening...") {
            status.textContent = "";
        }
    };

    recognition.start();

});


// 6. Translation History with Local Storage

function saveHistory() {

    const historyItem = {
        from: fromLanguage.value,
        to: toLanguage.value,
        input: inputText.value,
        output: outputText.value
    };

    let history =
        JSON.parse(localStorage.getItem("translationHistory")) || [];

    history.unshift(historyItem);

    history = history.slice(0, 10);

    localStorage.setItem(
        "translationHistory",
        JSON.stringify(history)
    );

    displayHistory();

}


function displayHistory() {

    const history =
        JSON.parse(localStorage.getItem("translationHistory")) || [];

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML = "<li>No translation history yet.</li>";
        return;

    }

    history.forEach(function (item) {

        const li = document.createElement("li");

        const details = document.createElement("p");

        details.textContent =
            `${item.from.toUpperCase()} → ${item.to.toUpperCase()}: ${item.input} = ${item.output}`;

        const reuseBtn = document.createElement("button");

        reuseBtn.textContent = "Use Again";

        reuseBtn.addEventListener("click", function () {

            fromLanguage.value = item.from;
            toLanguage.value = item.to;

            inputText.value = item.input;
            outputText.value = item.output;

        });

        li.appendChild(details);
        li.appendChild(reuseBtn);

        historyList.appendChild(li);

    });

}


// 7. Clear History

clearHistoryBtn.addEventListener("click", function () {

    if (confirm("Are you sure you want to clear history?")) {

        localStorage.removeItem("translationHistory");
        displayHistory();

    }

});


// 8. Dark / Light Mode

themeBtn.addEventListener("click", function () {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.textContent = "☀️ Light Mode";

    } else {

        themeBtn.textContent = "🌙 Dark Mode";

    }

});


// Load history when website opens

displayHistory();
