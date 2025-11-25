let displayValue = '';
let historyValue = '';
let isDegree = true;

const display = document.getElementById('display');
const historyDisplay = document.getElementById('history');
const degBtn = document.getElementById('deg-btn');
const radBtn = document.getElementById('rad-btn');

function updateDisplay() {
    display.value = displayValue;
    historyDisplay.innerText = historyValue;
}

function appendNumber(number) {
    if (displayValue === 'Hata') clearDisplay();
    displayValue += number;
    updateDisplay();
}

function appendOperator(operator) {
    if (displayValue === 'Hata') clearDisplay();
    // Prevent multiple operators in a row, but allow minus for negative numbers
    const lastChar = displayValue.slice(-1);
    if (['+', '-', '*', '/', '^', '!'].includes(lastChar) && operator !== '-') return;
    
    displayValue += operator;
    updateDisplay();
}

function appendFunction(func) {
    if (displayValue === 'Hata') clearDisplay();
    displayValue += func;
    updateDisplay();
}

function clearDisplay() {
    displayValue = '';
    historyValue = '';
    updateDisplay();
}

function deleteLast() {
    if (displayValue === 'Hata') {
        clearDisplay();
    } else {
        displayValue = displayValue.slice(0, -1);
        updateDisplay();
    }
}

function setMode(mode) {
    if (mode === 'deg') {
        isDegree = true;
        degBtn.classList.add('active');
        radBtn.classList.remove('active');
    } else {
        isDegree = false;
        radBtn.classList.add('active');
        degBtn.classList.remove('active');
    }
}

function calculatePercentage() {
    try {
        displayValue = (eval(displayValue) / 100).toString();
        updateDisplay();
    } catch {
        displayValue = 'Hata';
        updateDisplay();
    }
}

function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

function calculate() {
    try {
        historyValue = displayValue + ' =';
        
        // Replace visual operators with JS operators
        let expression = displayValue
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/π/g, 'Math.PI')
            .replace(/e/g, 'Math.E')
            .replace(/sqrt\(/g, 'Math.sqrt(')
            .replace(/log\(/g, 'Math.log10(')
            .replace(/ln\(/g, 'Math.log(')
            .replace(/\^/g, '**');

        // Handle Factorial (!)
        // This regex looks for a number followed by ! and wraps it in factorial function
        // Note: This is a simple implementation and might not cover complex cases like (2+3)!
        expression = expression.replace(/(\d+)!/g, 'factorial($1)');

        // Handle Trigonometry based on mode
        expression = expression.replace(/sin\(([^)]+)\)/g, (match, p1) => {
            return isDegree ? `Math.sin(${p1} * Math.PI / 180)` : `Math.sin(${p1})`;
        });
        expression = expression.replace(/cos\(([^)]+)\)/g, (match, p1) => {
            return isDegree ? `Math.cos(${p1} * Math.PI / 180)` : `Math.cos(${p1})`;
        });
        expression = expression.replace(/tan\(([^)]+)\)/g, (match, p1) => {
            return isDegree ? `Math.tan(${p1} * Math.PI / 180)` : `Math.tan(${p1})`;
        });

        // Safe evaluation
        // Note: eval is used here for simplicity in a client-side calculator. 
        // In a production app with backend, a parser would be safer.
        const result = eval(expression);

        if (isNaN(result) || !isFinite(result)) {
            displayValue = 'Hata';
        } else {
            // Round to 8 decimal places to avoid floating point errors
            displayValue = parseFloat(result.toFixed(8)).toString();
        }
    } catch (error) {
        displayValue = 'Hata';
        console.error(error);
    }
    updateDisplay();
}

// Keyboard support
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    if (/[0-9]/.test(key)) appendNumber(key);
    if (['+', '-', '*', '/'].includes(key)) appendOperator(key);
    if (key === '.') appendNumber('.');
    if (key === 'Enter') calculate();
    if (key === 'Backspace') deleteLast();
    if (key === 'Escape') clearDisplay();
    if (key === '^') appendOperator('^');
    if (key === '!') appendOperator('!');
});
