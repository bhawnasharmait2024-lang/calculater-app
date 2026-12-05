const display = document.getElementById("display");
const history = document.getElementById("history");
let expression = "0";
let justCalculated = false;

function updateDisplay() {
    display.value = expression || "0";
}

async function calculate() {
    if (expression === "0") return;

    try {
        const response = await fetch("/calculate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ expression })
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.error);

        history.textContent = expression + " =";
        expression = String(data.result);
        justCalculated = true;
        updateDisplay();
    } catch (error) {
        history.textContent = "";
        expression = "0";
        display.value = error.message;
        justCalculated = true;
    }
}

document.querySelectorAll("[data-value]").forEach((button) => {
    button.addEventListener("click", () => {
        const value = button.dataset.value;
        if (justCalculated) {
            expression = /^[0-9.]$/.test(value) ? "" : "0";
            history.textContent = "";
            justCalculated = false;
        }

        if (expression === "0" && /^[0-9]$/.test(value)) {
            expression = value;
        } else {
            expression += value;
        }
        updateDisplay();
    });
});

document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;
        if (action === "clear") {
            expression = "0";
            history.textContent = "";
            justCalculated = false;
        } else if (action === "backspace") {
            expression = expression.length > 1 ? expression.slice(0, -1) : "0";
        } else if (action === "equals") {
            calculate();
            return;
        }
        updateDisplay();
    });
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9.+\-*/%]$/.test(event.key)) {
        document.querySelector(`[data-value="${CSS.escape(event.key)}"]`)?.click();
    } else if (event.key === "Enter" || event.key === "=") {
        calculate();
    } else if (event.key === "Backspace") {
        document.querySelector('[data-action="backspace"]').click();
    } else if (event.key === "Escape") {
        document.querySelector('[data-action="clear"]').click();
    }
});
