// Mombloom frontend demo: records are stored only in this browser's localStorage.
const getRecords = (key) => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
};

const safeText = (value) => String(value ?? "");

document.querySelectorAll("form[data-store]").forEach((form) => {
  const key = form.dataset.store;
  if (key === "mombloomProfile") {
    const saved = (() => { try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; } })();
    Object.entries(saved).forEach(([name, value]) => {
      const field = form.elements.namedItem(name);
      if (field) field.value = value;
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());

    if (key === "mombloomProfile") {
      localStorage.setItem(key, JSON.stringify(data));
    } else {
      const records = getRecords(key);
      records.unshift(data);
      localStorage.setItem(key, JSON.stringify(records));
    }

    const message = form.querySelector(".form-message");
    if (message) message.textContent = key === "mombloomProfile"
      ? "Your profile has been saved in this browser."
      : "Your entry has been saved in this browser.";
    if (key !== "mombloomProfile") form.reset();
    if (key !== "mombloomProfile") renderList(key);
  });
});

function renderList(key) {
  const container = document.querySelector(`[data-list="${key}"]`);
  if (!container) return;
  const records = getRecords(key);
  if (!records.length) {
    container.innerHTML = '<p class="empty-state">No entries recorded yet.</p>';
    return;
  }
  container.replaceChildren();
  records.forEach((record) => {
    const card = document.createElement("article");
    card.className = "entry-card";
    Object.entries(record).forEach(([label, value], index) => {
      if (!value) return;
      const p = document.createElement("p");
      if (index === 0) p.className = "entry-date";
      p.textContent = `${label.charAt(0).toUpperCase() + label.slice(1)}: ${safeText(value)}`;
      card.appendChild(p);
    });
    container.appendChild(card);
  });
}

["mombloomMoodEntries","mombloomSleepEntries","mombloomWellnessEntries","mombloomAppointments"].forEach(renderList);

const historyRecords = document.getElementById("historyRecords");
if (historyRecords) {
  const sources = [
    ["Recovery", "mombloomRecoveryEntries"],
    ["Mood", "mombloomMoodEntries"],
    ["Sleep", "mombloomSleepEntries"],
    ["Daily wellness", "mombloomWellnessEntries"],
    ["Appointments", "mombloomAppointments"]
  ];
  const summary = document.getElementById("historySummary");
  const all = [];
  sources.forEach(([label,key]) => {
    const records = getRecords(key);
    const tile = document.createElement("div");
    tile.className = "summary-tile";
    const strong = document.createElement("strong");
    strong.textContent = records.length;
    const span = document.createElement("span");
    span.textContent = `${label} entries`;
    tile.append(strong,span);
    summary.appendChild(tile);
    records.forEach(record => all.push({label,record}));
  });
  if (!all.length) {
    historyRecords.innerHTML = '<p class="empty-state">No saved records yet. Start with any tracker.</p>';
  } else {
    all.forEach(({label,record}) => {
      const card = document.createElement("article");
      card.className = "entry-card";
      const heading = document.createElement("p");
      heading.className = "entry-date";
      heading.textContent = label;
      card.appendChild(heading);
      Object.entries(record).forEach(([k,v]) => {
        if (!v) return;
        const p = document.createElement("p");
        p.textContent = `${k}: ${safeText(v)}`;
        card.appendChild(p);
      });
      historyRecords.appendChild(card);
    });
  }
}

const insightSummary = document.getElementById("insightSummary");
if (insightSummary) {
  const metrics = [
    ["Recovery entries","mombloomRecoveryEntries"],
    ["Mood check-ins","mombloomMoodEntries"],
    ["Sleep records","mombloomSleepEntries"],
    ["Wellness check-ins","mombloomWellnessEntries"],
    ["Appointments","mombloomAppointments"]
  ];
  metrics.forEach(([label,key]) => {
    const tile = document.createElement("div");
    tile.className = "summary-tile";
    const strong = document.createElement("strong");
    strong.textContent = getRecords(key).length;
    const span = document.createElement("span");
    span.textContent = label;
    tile.append(strong,span);
    insightSummary.appendChild(tile);
  });
}
