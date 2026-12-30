
const form = document.getElementById("recoveryForm");
const historyContainer = document.getElementById("recoveryHistory");
const message = document.getElementById("formMessage");

const dateInput = document.getElementById("recordDate");
const todayDate = document.getElementById("todayDate");

const STORAGE_KEY = "mombloomRecoveryRecords";

const today = new Date();
const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.value = localToday;
dateInput.max = localToday;

todayDate.textContent = today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
});

function getRecords() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function saveRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function renderHistory() {
    const records = getRecords();

    if (records.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-history">
                <div>♡</div>
                <h3>Your recovery records will appear here.</h3>
                <p>Save your first check-in to begin your history.</p>
            </div>
        `;
        return;
    }

    historyContainer.innerHTML = "";

    records.forEach(record => {
        const entry = document.createElement("article");
        entry.className = "history-entry";

        const heading = document.createElement("h3");
        heading.textContent = new Date(
            record.date + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

        const details = [
            `Pain/discomfort rating: ${record.pain}/4`,
            `Bleeding: ${record.bleeding}`,
            `Discomfort areas: ${record.areas.join(", ") || "Not recorded"}`,
            `Urinary difficulties: ${record.urination}`,
            `Bowel movements: ${record.bowel}`,
            `Physical feeling: ${record.physicalFeeling}`,
            `Notes: ${record.notes || "No notes"}`
        ];

        entry.appendChild(heading);

        details.forEach(detail => {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            entry.appendChild(paragraph);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete record";

        deleteButton.addEventListener("click", () => {
            if (!confirm("Delete this recovery record?")) return;

            const updatedRecords = getRecords().filter(
                item => item.id !== record.id
            );

            saveRecords(updatedRecords);
            renderHistory();
        });

        entry.appendChild(deleteButton);
        historyContainer.appendChild(entry);
    });
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const selectedPain = form.querySelector(
        'input[name="pain"]:checked'
    );

    if (!selectedPain) {
        message.textContent = "Please select a discomfort rating.";
        return;
    }

    const selectedAreas = Array.from(
        form.querySelectorAll('input[name="area"]:checked')
    ).map(input => input.value);

    if (
        selectedAreas.includes("No discomfort") &&
        selectedAreas.length > 1
    ) {
        message.textContent =
            "Please select 'No discomfort' alone, or choose the areas that apply.";
        return;
    }

    const record = {
        id: Date.now().toString(),
        date: dateInput.value,
        pain: selectedPain.value,
        bleeding: document.getElementById("bleeding").value,
        areas: selectedAreas,
        urination: document.getElementById("urination").value,
        bowel: document.getElementById("bowel").value,
        physicalFeeling: document.getElementById("physicalFeeling").value,
        notes: document.getElementById("recoveryNotes").value.trim()
    };

    const records = getRecords();

    const existingIndex = records.findIndex(
        item => item.date === record.date
    );

    if (existingIndex !== -1) {
        const shouldReplace = confirm(
            "A record already exists for this date. Replace it?"
        );

        if (!shouldReplace) return;

        records[existingIndex] = record;
    } else {
        records.push(record);
    }

    records.sort((a, b) => b.date.localeCompare(a.date));

    try {
        saveRecords(records);
        renderHistory();

        message.textContent = "Your recovery record has been saved.";

        form.reset();
        dateInput.value = localToday;
    } catch {
        message.textContent =
            "Unable to save your record. Your browser storage may be full.";
    }
});

form.addEventListener("reset", () => {
    message.textContent = "";
});

renderHistory();
