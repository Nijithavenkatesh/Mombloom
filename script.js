
const recoveryForm = document.getElementById("recoveryForm");
const recoveryHistory = document.getElementById("recoveryHistory");

let recoveryEntries = JSON.parse(
    localStorage.getItem("mombloomRecoveryEntries") || "[]"
);

function displayRecoveryEntries() {
    recoveryHistory.innerHTML = "";

    if (recoveryEntries.length === 0) {
        recoveryHistory.innerHTML = "<p>No entries recorded yet.</p>";
        return;
    }

    recoveryEntries.forEach(entry => {
        const card = document.createElement("div");
        card.className = "recovery-entry";

        const details = [
            ["Date", entry.date],
            ["Discomfort", entry.pain],
            ["Location", entry.location || "Not specified"],
            ["Bleeding", entry.bleeding],
            ["Energy", entry.energy],
            ["Notes", entry.notes || "No notes"]
        ];

        details.forEach(([label, value]) => {
            const line = document.createElement("p");
            line.textContent = `${label}: ${value}`;
            card.appendChild(line);
        });

        recoveryHistory.appendChild(card);
    });
}

recoveryForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const entry = {
        date: document.getElementById("recoveryDate").value,
        pain: document.getElementById("painLevel").value,
        location: document.getElementById("painLocation").value,
        bleeding: document.getElementById("bleeding").value,
        energy: document.getElementById("energyLevel").value,
        notes: document.getElementById("recoveryNotes").value
    };

    recoveryEntries.unshift(entry);

    localStorage.setItem(
        "mombloomRecoveryEntries",
        JSON.stringify(recoveryEntries)
    );

    displayRecoveryEntries();
    recoveryForm.reset();
});

displayRecoveryEntries();
