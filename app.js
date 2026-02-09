
const API_BASE = "http://localhost:3001"; // change if hosting elsewhere

const QUESTIONS = [
  { id: "Q1", text: "1. I worry about things." },
  { id: "Q2", text: "2. I make friends easily." },
  { id: "Q3", text: "3. I have a vivid imagination." },
];

const OPTIONS = [
  { label: "Very Inaccurate", value: "1" },
  { label: "Moderately Inaccurate", value: "2" },
  { label: "Neither Accurate Nor Inaccurate", value: "3" },
  { label: "Moderately Accurate", value: "4" },
  { label: "Very Accurate", value: "5" },
];

const state = {
  answers: { Q1: null, Q2: null, Q3: null }
};

const surveyEl = document.getElementById("survey");
const submitBtn = document.getElementById("submitBtn");
const statusEl = document.getElementById("status");

function render() {
  surveyEl.innerHTML = "";

  QUESTIONS.forEach((q) => {
    const card = document.createElement("section");
    card.className = "card";

    const top = document.createElement("div");
    top.className = "topline";

    const content = document.createElement("div");
    content.className = "content";

    const title = document.createElement("p");
    title.className = "question";
    title.textContent = q.text;

    const choices = document.createElement("div");
    choices.className = "choices";

    OPTIONS.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice";
      btn.textContent = opt.label;

      const pressed = state.answers[q.id] === opt.value;
      btn.setAttribute("aria-pressed", String(pressed));
      btn.dataset.qid = q.id;
      btn.dataset.value = opt.value;

      btn.addEventListener("click", () => {
        state.answers[q.id] = opt.value;
        // Re-render only the buttons in this card for speed/clarity
        choices.querySelectorAll(".choice").forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.value === state.answers[q.id]));
        });
        clearStatus();
      });

      choices.appendChild(btn);
    });

    content.appendChild(title);
    content.appendChild(choices);

    card.appendChild(top);
    card.appendChild(content);

    surveyEl.appendChild(card);
  });
}

function clearStatus() {
  statusEl.textContent = "";
  statusEl.style.color = "";
}

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#a40000" : "";
}

function allAnswered() {
  return Object.values(state.answers).every(v => v && ["1","2","3","4","5"].includes(v));
}

submitBtn.addEventListener("click", async () => {
  clearStatus();

  if (!allAnswered()) {
    setStatus("Please answer all questions before submitting.", true);
    return;
  }

  submitBtn.disabled = true;
  setStatus("Submitting...");

  try {
    const res = await fetch(`${API_BASE}/api/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: state.answers }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || "Submit failed");
    }

    setStatus(`Saved! Response ID: ${data.id}`);
  } catch (err) {
    setStatus(err.message || "Network/server error.", true);
  } finally {
    submitBtn.disabled = false;
  }
});

// Initial render
render();
