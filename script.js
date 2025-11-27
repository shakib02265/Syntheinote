// Backend URL
const BACKEND_URL = "http://127.0.0.1:8000";

// DOM elements
const pdfForm = document.getElementById("pdfForm");
const pdfFileInput = document.getElementById("pdfFile");
const pdfInfoEl = document.getElementById("pdfInfo");

const textForm = document.getElementById("textForm");
const inputText = document.getElementById("inputText");

const paraForm = document.getElementById("paraForm");
const paraInput = document.getElementById("paraInput");
const paraOutput = document.getElementById("paraOutput");
const downloadParaBtn = document.getElementById("downloadParaBtn");

const paraPdfForm = document.getElementById("paraPdfForm");
const paraPdfFile = document.getElementById("paraPdfFile");
const paraPdfInfo = document.getElementById("paraPdfInfo");

const bulletsEl = document.getElementById("bullets");
const highlightsEl = document.getElementById("highlights");
const keywordsEl = document.getElementById("keywords");
const sectionsEl = document.getElementById("sections");
const comparisonEl = document.getElementById("comparison");
const wordCloudEl = document.getElementById("wordCloud");

const summaryTitleEl = document.getElementById("summaryTitle");
const statsEl = document.getElementById("stats");
const downloadSummaryBtn = document.getElementById("downloadSummaryBtn");

const lengthSelect = document.getElementById("lengthSelect");
const simpleToggle = document.getElementById("simpleToggle");

const statusEl = document.getElementById("status");
const loaderEl = document.getElementById("loader");

const historyEl = document.getElementById("history");

let fullBulletsText = "";
let lastSummaryReport = null;
let lastParaphraseOriginal = "";
let lastParaphraseText = "";

// ===============================
// HISTORY
// ===============================

const HISTORY_KEY = "ai_paper_app_history";

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
}

function addHistoryEntry(entry) {
  const items = loadHistory();
  items.unshift(entry);
  saveHistory(items.slice(0, 20));
  renderHistory();
}

function renderHistory() {
  const items = loadHistory();
  historyEl.innerHTML = "";

  if (!items.length) {
    historyEl.innerHTML = `<p class="small-text">No history yet.</p>`;
    return;
  }

  items.forEach((entry, idx) => {
    const div = document.createElement("div");
    div.className = "history-item";

    const titleDiv = document.createElement("div");
    titleDiv.className = "history-title";

    const metaDiv = document.createElement("div");
    metaDiv.className = "history-meta";

    const date = new Date(entry.timestamp);
    const timeStr = date.toLocaleString();

    // SUMMARY
    if (entry.type === "summary") {
      const data = entry.summary;
      titleDiv.textContent = data.title || `Summary`;
      metaDiv.textContent = `Summary • ${entry.source.toUpperCase()} • ${timeStr}`;
    }

    // PARAPHRASE
    if (entry.type === "paraphrase") {
      titleDiv.textContent = entry.title || "Paraphrase";
      metaDiv.textContent = `Paraphrase • ${entry.mode.toUpperCase()} • ${timeStr}`;
    }

    div.appendChild(titleDiv);
    div.appendChild(metaDiv);

    div.addEventListener("click", () => {
      if (entry.type === "summary") {
        renderSummary(entry.summary);
      } else if (entry.type === "paraphrase") {
        lastParaphraseOriginal = entry.original;
        lastParaphraseText = entry.paraphrased;
        paraOutput.textContent = entry.paraphrased;
        if (entry.mode === "text") {
          paraInput.value = entry.original;
        }
        downloadParaBtn.classList.remove("hidden");
      }
      setStatus("Loaded from history.");
    });

    historyEl.appendChild(div);
  });
}

// ===============================
// UI Helpers
// ===============================

function setStatus(msg) {
  statusEl.textContent = msg;
}

function showLoader(msg) {
  loaderEl.classList.remove("hidden");
  loaderEl.querySelector(".loader-text").textContent = msg || "Processing...";
}

function hideLoader() {
  loaderEl.classList.add("hidden");
}

// ===============================
// SIMPLE VIEW (first 3 bullets)
// ===============================

simpleToggle.addEventListener("change", () => {
  applySimpleView();
});

function applySimpleView() {
  if (!fullBulletsText) return;

  const lines = fullBulletsText.split("\n").filter((l) => l.trim());

  bulletsEl.textContent = simpleToggle.checked
    ? lines.slice(0, 3).join("\n")
    : fullBulletsText;
}

// ===============================
// WORD CLOUD
// ===============================

function renderWordCloud(text) {
  wordCloudEl.innerHTML = "";
  if (!text) return;

  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const freq = {};
  words.forEach((w) => (freq[w] = (freq[w] || 0) + 1));

  const top = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25);

  top.forEach(([w]) => {
    const s = document.createElement("span");
    s.className = "tag";
    s.textContent = w;
    wordCloudEl.appendChild(s);
  });
}

// ===============================
// SUMMARY COMPARISON
// ===============================

function renderComparison() {
  comparisonEl.innerHTML = "";
  if (!fullBulletsText) return;

  const lines = fullBulletsText.split("\n").filter((l) => l.trim());

  const short = lines.slice(0, 2).join("\n");
  const medium = lines.slice(0, 4).join("\n");
  const long = lines.join("\n");

  function block(label, text) {
    const div = document.createElement("div");
    div.className = "comparison-block";

    const h = document.createElement("h4");
    h.textContent = label;

    const pre = document.createElement("pre");
    pre.textContent = text;

    div.appendChild(h);
    div.appendChild(pre);

    comparisonEl.appendChild(div);
  }

  block("Short", short);
  block("Medium", medium);
  block("Long", long);
}

// ===============================
// RENDER SUMMARY
// ===============================

function renderSummary(data) {
  fullBulletsText = data.bullets || "";
  summaryTitleEl.textContent = data.title || "Summary";
  applySimpleView();

  // Stats
  if (data.original_word_count && data.summary_word_count) {
    const ratio = (data.summary_word_count / data.original_word_count) * 100;
    statsEl.textContent = `Original: ${data.original_word_count} words • Summary: ${data.summary_word_count} words (${ratio.toFixed(1)}%)`;
  } else {
    statsEl.textContent = "";
  }

  // Highlights
  highlightsEl.innerHTML = "";
  data.highlights?.forEach((h) => {
    const li = document.createElement("li");
    li.textContent = h;
    highlightsEl.appendChild(li);
  });

  // Keywords
  keywordsEl.innerHTML = "";
  data.keywords?.forEach((k) => {
    const span = document.createElement("span");
    span.className = "tag";
    span.textContent = k;
    keywordsEl.appendChild(span);
  });

  // Sections
  sectionsEl.innerHTML = "";
  if (data.sections) {
    Object.entries(data.sections).forEach(([name, text]) => {
      const block = document.createElement("div");
      block.className = "section-block";

      const h = document.createElement("h4");
      h.textContent = name.toUpperCase();

      const pre = document.createElement("pre");
      pre.textContent = text;

      block.appendChild(h);
      block.appendChild(pre);
      sectionsEl.appendChild(block);
    });
  }

  // Comparison
  renderComparison();

  // Word cloud
  const wcSource = data.summary || fullBulletsText;
  renderWordCloud(wcSource);

  downloadSummaryBtn.classList.remove("hidden");

  lastSummaryReport = data;
}

// ===============================
// SUMMARIZE PDF
// ===============================

pdfForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const file = pdfFileInput.files[0];
  if (!file) return alert("Select a PDF!");

  const fd = new FormData();
  fd.append("file", file);
  fd.append("length", lengthSelect.value);
  fd.append("language", "en");

  showLoader("Summarizing PDF...");

  try {
    const res = await fetch(`${BACKEND_URL}/summarize-pdf`, {
      method: "POST",
      body: fd,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    pdfInfoEl.textContent = file.name;
    renderSummary(data);

    addHistoryEntry({
      type: "summary",
      summary: data,
      timestamp: Date.now(),
      source: "pdf",
    });

    setStatus("Done ✔");
  } catch (err) {
    console.error(err);
    setStatus("Error: " + err.message);
  } finally {
    hideLoader();
  }
});

// ===============================
// SUMMARIZE TEXT
// ===============================

textForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = inputText.value.trim();
  if (!text) return;

  showLoader("Summarizing text...");

  try {
    const res = await fetch(`${BACKEND_URL}/summarize-text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        length: lengthSelect.value,
        language: "en",
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    renderSummary(data);

    addHistoryEntry({
      type: "summary",
      summary: data,
      timestamp: Date.now(),
      source: "text",
    });

    setStatus("Done ✔");
  } catch (err) {
    console.error(err);
    setStatus("Error: " + err.message);
  } finally {
    hideLoader();
  }
});

// ===============================
// DOWNLOAD SUMMARY PDF
// ===============================

downloadSummaryBtn.addEventListener("click", async () => {
  if (!lastSummaryReport) return;

  showLoader("Creating PDF...");

  try {
    const res = await fetch(`${BACKEND_URL}/download-summary-pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lastSummaryReport),
    });

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "summary.pdf";
    a.click();

    URL.revokeObjectURL(url);
    setStatus("PDF downloaded ✔");
  } catch (err) {
    console.error(err);
    setStatus("PDF error: " + err.message);
  } finally {
    hideLoader();
  }
});

// ===============================
// PARAPHRASE TEXT
// ===============================

paraForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const text = paraInput.value.trim();
  if (!text) return;

  showLoader("Paraphrasing text...");

  try {
    const res = await fetch(`${BACKEND_URL}/paraphrase-text`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    paraOutput.textContent = data.paraphrased;
    lastParaphraseOriginal = text;
    lastParaphraseText = data.paraphrased;

    downloadParaBtn.classList.remove("hidden");

    addHistoryEntry({
      type: "paraphrase",
      mode: "text",
      original: text,
      paraphrased: data.paraphrased,
      timestamp: Date.now(),
      title: "Paraphrased Text",
    });

    setStatus("Done ✔");
  } catch (err) {
    console.error(err);
    setStatus("Error: " + err.message);
  } finally {
    hideLoader();
  }
});

// ===============================
// PARAPHRASE PDF
// ===============================

paraPdfForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const file = paraPdfFile.files[0];
  if (!file) return;

  const fd = new FormData();
  fd.append("file", file);

  showLoader("Paraphrasing PDF...");

  try {
    const res = await fetch(`${BACKEND_URL}/paraphrase-pdf`, {
      method: "POST",
      body: fd,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    paraPdfInfo.textContent = file.name + " (excerpt)";
    paraOutput.textContent = data.paraphrased;

    lastParaphraseOriginal = data.original_excerpt;
    lastParaphraseText = data.paraphrased;

    downloadParaBtn.classList.remove("hidden");

    addHistoryEntry({
      type: "paraphrase",
      mode: "pdf",
      original: data.original_excerpt,
      paraphrased: data.paraphrased,
      timestamp: Date.now(),
      title: file.name,
    });

    setStatus("Done ✔");
  } catch (err) {
    console.error(err);
    setStatus("Error: " + err.message);
  } finally {
    hideLoader();
  }
});

// ===============================
// DOWNLOAD PARAPHRASE PDF
// ===============================

downloadParaBtn.addEventListener("click", async () => {
  if (!lastParaphraseText) return;

  const payload = {
    title: "Paraphrased Text",
    original: lastParaphraseOriginal,
    paraphrased: lastParaphraseText,
  };

  showLoader("Creating PDF...");

  try {
    const res = await fetch(`${BACKEND_URL}/download-paraphrase-pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "paraphrase.pdf";
    a.click();

    URL.revokeObjectURL(url);

    setStatus("Paraphrase PDF downloaded ✔");
  } catch (err) {
    setStatus("PDF error: " + err.message);
  } finally {
    hideLoader();
  }
});

// Init
renderHistory();
setStatus("");
