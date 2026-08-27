const displayEl = document.getElementById('display');
const keys = document.querySelectorAll('.btn');

let buffer = '0';
let lastEvaluated = null;

function updateDisplay() {
  displayEl.textContent = buffer;
}

function appendValue(val) {
  if (lastEvaluated && /[0-9.]/.test(val)) {
    // start new expression after evaluation when a digit/decimal is pressed
    buffer = val === '.' ? '0.' : val;
    lastEvaluated = null;
    return;
  }

  if (buffer === '0' && val !== '.') {
    buffer = val;
  } else {
    // avoid multiple decimals in the last number
    if (val === '.') {
      const parts = buffer.split(/[\+\-\*\/]/);
      if (parts[parts.length-1].includes('.')) return;
    }
    buffer += val;
  }
}

function handleOperator(op) {
  // replace trailing operator if present
  if (/[+\-*/]$/.test(buffer)) {
    buffer = buffer.slice(0, -1) + op;
  } else {
    buffer += op;
  }
  lastEvaluated = null;
}

function clearAll() {
  buffer = '0';
  lastEvaluated = null;
}

function deleteOne() {
  if (buffer.length === 1) buffer = '0';
  else buffer = buffer.slice(0, -1);
}

function safeEvaluate(expr) {
  // Allow only digits, operators, parentheses and decimals
  if (!/^[0-9+\-*/().\s]+$/.test(expr)) throw new Error('Invalid characters');
  // eslint-disable-next-line no-new-func
  return Function('"use strict"; return (' + expr + ')')();
}

function evaluateExpression() {
  try {
    // Convert display-friendly characters (if any)
    const result = safeEvaluate(buffer);
    buffer = String(result);
    lastEvaluated = true;
  } catch (e) {
    buffer = 'Error';
    lastEvaluated = true;
    setTimeout(() => { buffer = '0'; updateDisplay(); }, 1200);
  }
}

// button clicks
keys.forEach(k => {
  k.addEventListener('click', () => {
    const val = k.dataset.value;
    const action = k.dataset.action;

    if (action === 'clear') { clearAll(); updateDisplay(); return; }
    if (action === 'delete') { deleteOne(); updateDisplay(); return; }
    if (action === 'equals') { evaluateExpression(); updateDisplay(); return; }

    if (val) {
      if (/[0-9.]/.test(val)) appendValue(val);
      else if (/[+\-*/]/.test(val)) handleOperator(val);
      updateDisplay();
    }
  });
});

// keyboard support
window.addEventListener('keydown', (e) => {
  const key = e.key;
  if ((key >= '0' && key <= '9') || key === '.') {
    appendValue(key);
    updateDisplay();
    return;
  }
  if (['+','-','*','/'].includes(key)) {
    handleOperator(key);
    updateDisplay();
    return;
  }
  if (key === 'Enter' || key === '=') {
    evaluateExpression();
    updateDisplay();
    return;
  }
  if (key === 'Backspace') {
    deleteOne();
    updateDisplay();
    return;
  }
  if (key === 'Escape') {
    clearAll();
    updateDisplay();
    return;
  }
});