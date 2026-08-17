// script.js
// App state + screen transitions for The Green Room mock interview platform.
// No frameworks, no build step — just DOM APIs, so it runs straight off GitHub Pages.

const CIRCUMFERENCE = 2 * Math.PI * 44; // matches the SVG circle's r="44"

const state = {
  track: null,
  length: null,
  timerSeconds: null,
  questions: [],
  currentIndex: 0,
  answers: [], // { question, answerText, confidence, timeUsed, skipped }
  timerHandle: null,
  timeRemaining: 0,
  questionStartedAt: null,
};

// ---------- Screen switching ----------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

// ---------- Setup screen ----------
function initSetupScreen() {
  bindChipGroup("track-options", "track", (val) => (state.track = val));
  bindChipGroup("length-options", "length", (val) => (state.length = Number(val)));
  bindChipGroup("timer-options", "timer", (val) => (state.timerSeconds = Number(val)));

  document.getElementById("start-btn").addEventListener("click", startInterview);
  document.getElementById("history-btn").addEventListener("click", () => {
    renderHistory();
    showScreen("history-screen");
  });
  document.getElementById("history-back-btn").addEventListener("click", () => showScreen("setup-screen"));
}

function bindChipGroup(containerId, datasetKey, onSelect) {
  const container = document.getElementById(containerId);
  container.querySelectorAll(".option-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      container.querySelectorAll(".option-chip").forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
      onSelect(chip.dataset[datasetKey]);
      checkSetupComplete();
    });
  });
}

function checkSetupComplete() {
  const ready = state.track && state.length && state.timerSeconds;
  const btn = document.getElementById("start-btn");
  const hint = document.getElementById("setup-hint");
  btn.disabled = !ready;
  hint.textContent = ready
    ? `${state.length} questions on ${TRACK_LABELS[state.track]}, ${state.timerSeconds}s each. Good luck.`
    : "Choose a track, length, and time per question to continue.";
}

// ---------- Interview screen ----------
function startInterview() {
  state.questions = getQuestionSet(state.track, state.length);
  state.currentIndex = 0;
  state.answers = [];
  buildProgressDots();
  showScreen("interview-screen");
  loadQuestion();
}

function buildProgressDots() {
  const track = document.getElementById("progress-track");
  track.innerHTML = "";
  state.questions.forEach(() => {
    const dot = document.createElement("span");
    dot.className = "progress-dot";
    track.appendChild(dot);
  });
}

function updateProgressDots() {
  const dots = document.querySelectorAll(".progress-dot");
  dots.forEach((dot, i) => {
    dot.classList.remove("done", "active");
    if (i < state.currentIndex) dot.classList.add("done");
    else if (i === state.currentIndex) dot.classList.add("active");
  });
}

function loadQuestion() {
  const q = state.questions[state.currentIndex];
  document.getElementById("question-index").textContent =
    `Question ${state.currentIndex + 1} of ${state.questions.length}`;
  document.getElementById("question-text").textContent = q;
  document.getElementById("answer-input").value = "";
  document.getElementById("confidence-slider").value = 3;
  document.getElementById("mic-status").textContent = "";
  updateProgressDots();
  startTimer();
  state.questionStartedAt = Date.now();
}

function startTimer() {
  clearInterval(state.timerHandle);
  state.timeRemaining = state.timerSeconds;
  const ring = document.getElementById("timer-ring-fg");
  const label = document.getElementById("timer-label");
  ring.style.strokeDasharray = `${CIRCUMFERENCE}`;
  ring.style.strokeDashoffset = "0";
  ring.classList.remove("timer-urgent");
  label.textContent = state.timeRemaining;

  state.timerHandle = setInterval(() => {
    state.timeRemaining -= 1;
    label.textContent = Math.max(state.timeRemaining, 0);
    const fraction = 1 - state.timeRemaining / state.timerSeconds;
    ring.style.strokeDashoffset = `${CIRCUMFERENCE * fraction}`;
    if (state.timeRemaining <= 10) ring.classList.add("timer-urgent");

    if (state.timeRemaining <= 0) {
      clearInterval(state.timerHandle);
      recordAnswer({ skipped: false, timedOut: true });
      advance();
    }
  }, 1000);
}

function recordAnswer({ skipped, timedOut = false }) {
  const timeUsed = Math.round((Date.now() - state.questionStartedAt) / 1000);
  state.answers.push({
    question: state.questions[state.currentIndex],
    answerText: document.getElementById("answer-input").value.trim(),
    confidence: Number(document.getElementById("confidence-slider").value),
    timeUsed: Math.min(timeUsed, state.timerSeconds),
    skipped,
    timedOut,
  });
}

function advance() {
  state.currentIndex += 1;
  if (state.currentIndex >= state.questions.length) {
    finishInterview();
  } else {
    loadQuestion();
  }
}

function initInterviewScreen() {
  document.getElementById("next-btn").addEventListener("click", () => {
    clearInterval(state.timerHandle);
    recordAnswer({ skipped: false });
    advance();
  });
  document.getElementById("skip-btn").addEventListener("click", () => {
    clearInterval(state.timerHandle);
    recordAnswer({ skipped: true });
    advance();
  });
  initMic();
}

// ---------- Speech-to-text (optional, graceful fallback) ----------
function initMic() {
  const micBtn = document.getElementById("mic-btn");
  const micStatus = document.getElementById("mic-status");
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    micBtn.disabled = true;
    micBtn.title = "Voice input isn't supported in this browser — try Chrome.";
    return;
  }

  const recognizer = new SpeechRecognition();
  recognizer.continuous = true;
  recognizer.interimResults = true;
  recognizer.lang = "en-US";
  let listening = false;

  recognizer.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    document.getElementById("answer-input").value = transcript;
  };

  recognizer.onend = () => {
    listening = false;
    micBtn.classList.remove("recording");
    micStatus.textContent = "";
  };

  micBtn.addEventListener("click", () => {
    if (listening) {
      recognizer.stop();
    } else {
      recognizer.start();
      listening = true;
      micBtn.classList.add("recording");
      micStatus.textContent = "Listening…";
    }
  });
}

// ---------- Summary screen ----------
function finishInterview() {
  const total = state.answers.length;
  const answered = state.answers.filter((a) => !a.skipped && a.answerText.length > 0).length;
  const avgConfidence =
    state.answers.reduce((sum, a) => sum + a.confidence, 0) / total || 0;
  const avgTime = state.answers.reduce((sum, a) => sum + a.timeUsed, 0) / total || 0;

  document.getElementById("summary-sub").textContent =
    `${TRACK_LABELS[state.track]} · ${total} questions · ${state.timerSeconds}s each`;

  const stats = document.getElementById("summary-stats");
  stats.innerHTML = "";
  addStat(stats, `${answered}/${total}`, "Answered");
  addStat(stats, avgConfidence.toFixed(1), "Avg. confidence /5");
  addStat(stats, `${Math.round(avgTime)}s`, "Avg. time used");

  const transcript = document.getElementById("transcript");
  transcript.innerHTML = "";
  state.answers.forEach((a, i) => {
    const item = document.createElement("div");
    item.className = "transcript-item";
    item.innerHTML = `
      <div class="transcript-head">
        <span class="transcript-num">Q${i + 1}</span>
        <span class="transcript-meta">${a.skipped ? "Skipped" : a.timedOut ? "Time ran out" : `${a.timeUsed}s used`} · confidence ${a.confidence}/5</span>
      </div>
      <p class="transcript-q">${escapeHtml(a.question)}</p>
      <p class="transcript-a">${a.answerText ? escapeHtml(a.answerText) : "<em>No answer recorded.</em>"}</p>
    `;
    transcript.appendChild(item);
  });

  saveSessionToHistory({ answered, total, avgConfidence, avgTime });
  showScreen("summary-screen");
}

function addStat(container, value, label) {
  const el = document.createElement("div");
  el.className = "stat-card";
  el.innerHTML = `<span class="stat-value">${value}</span><span class="stat-label">${label}</span>`;
  container.appendChild(el);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function initSummaryScreen() {
  document.getElementById("restart-btn").addEventListener("click", () => showScreen("setup-screen"));
  document.getElementById("retry-btn").addEventListener("click", startInterview);
}

// ---------- History (localStorage) ----------
const HISTORY_KEY = "green-room-history";

function saveSessionToHistory(summary) {
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  history.unshift({
    date: new Date().toISOString(),
    track: state.track,
    ...summary,
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
}

function renderHistory() {
  const list = document.getElementById("history-list");
  const history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  list.innerHTML = "";

  if (history.length === 0) {
    list.innerHTML = `<p class="empty-state">No sessions yet — run your first one from setup.</p>`;
    return;
  }

  history.forEach((s) => {
    const row = document.createElement("div");
    row.className = "history-row";
    const date = new Date(s.date);
    row.innerHTML = `
      <div>
        <span class="history-track">${TRACK_LABELS[s.track] || s.track}</span>
        <span class="history-date">${date.toLocaleDateString()} · ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <div class="history-metrics">
        <span>${s.answered}/${s.total} answered</span>
        <span>${s.avgConfidence.toFixed(1)}/5 confidence</span>
      </div>
    `;
    list.appendChild(row);
  });
}

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  initSetupScreen();
  initInterviewScreen();
  initSummaryScreen();
});