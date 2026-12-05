const display = document.getElementById("display");
const history = document.getElementById("history");
let expression = "0";
let justCalculated = false;

function updateDisplay() {
    display.value = expression || "0";
}

function evaluateExpression(input) {
    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (input[position] === "+" || input[position] === "-") {
            const operation = input[position++];
            const right = parseTerm();
            value = operation === "+" ? value + right : value - right;
        }

        return value;
    }

    function parseTerm() {
        let value = parseUnary();

        while (input[position] === "*" || input[position] === "/" || input[position] === "%") {
            const operation = input[position++];
            const right = parseUnary();
            if ((operation === "/" || operation === "%") && right === 0) {
                throw new Error("Cannot divide by zero");
            }
            if (operation === "*") value *= right;
            if (operation === "/") value /= right;
            if (operation === "%") value %= right;
        }

        return value;
    }

    function parseUnary() {
        if (input[position] === "+") {
            position++;
            return parseUnary();
        }
        if (input[position] === "-") {
            position++;
            return -parseUnary();
        }
        return parsePrimary();
    }

    function parsePrimary() {
        const start = position;
        while (/[0-9.]/.test(input[position] || "")) position++;
        const token = input.slice(start, position);

        if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
            throw new Error("Invalid expression");
        }
        return Number(token);
    }

    const result = parseExpression();
    if (position !== input.length) throw new Error("Invalid expression");
    if (!Number.isFinite(result)) throw new Error("Result is out of range");
    return result;
}

function calculate() {
    if (expression === "0") return;

    try {
        const result = evaluateExpression(expression);
        history.textContent = expression + " =";
        expression = String(result);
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
        document.querySelector('[data-value="' + CSS.escape(event.key) + '"]')?.click();
    } else if (event.key === "Enter" || event.key === "=") {
        calculate();
    } else if (event.key === "Backspace") {
        document.querySelector('[data-action="backspace"]').click();
    } else if (event.key === "Escape") {
        document.querySelector('[data-action="clear"]').click();
    }
});
