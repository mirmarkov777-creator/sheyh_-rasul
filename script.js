const out = document.getElementById('out');
const expr = document.getElementById('expr');
const sign = {'+':'+','-':'−','*':'×','/':'÷'};
let cur = '0', prev = null, op = null, fresh = true;

const show = s => s.replace('.', ',');
const format = n => String(parseFloat(n.toPrecision(12)));

function calc(a, b, o) {
  if (o === '+') return a + b;
  if (o === '-') return a - b;
  if (o === '*') return a * b;
  return a / b;
}
function reset() { cur = '0'; prev = null; op = null; fresh = true; expr.textContent = ''; }

function press(k) {
  if (cur === 'Ошибка') reset();
  if (/^\d$/.test(k)) {
    if (fresh) { cur = k; fresh = false; if (!op) expr.textContent = ''; }
    else if (cur.replace(/\D/g, '').length < 15) cur = cur === '0' ? k : cur + k;
  } else if (k === '.') {
    if (fresh) { cur = '0.'; fresh = false; if (!op) expr.textContent = ''; }
    else if (!cur.includes('.')) cur += '.';
  } else if (k === 'C') {
    reset();
  } else if (k === 'back') {
    if (!fresh) { cur = cur.slice(0, -1); if (cur === '' || cur === '-') cur = '0'; }
  } else if (k === 'neg') {
    if (op && fresh) { cur = '-0'; fresh = false; }
    else if (cur.startsWith('-')) cur = cur.slice(1);
    else if (cur !== '0') cur = '-' + cur;
  } else if (k === '%') {
    let v = Number(cur) / 100;
    if (op === '+' || op === '-') v *= prev;
    cur = format(v); fresh = false;
  } else {
    if (op && !(fresh && k !== '=')) {
      const a = prev, b = Number(cur), r = calc(a, b, op);
      const line = `${show(String(a))} ${sign[op]} ${show(String(b))} =`;
      cur = Number.isFinite(r) ? format(r) : 'Ошибка';
      expr.textContent = line;
      op = null;
    }
    if (k !== '=' && cur !== 'Ошибка') {
      prev = Number(cur); op = k;
      expr.textContent = `${show(cur)} ${sign[k]}`;
    }
    fresh = true;
  }
  out.textContent = show(cur);
  out.scrollLeft = out.scrollWidth;
}

document.querySelector('.keys').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) press(b.dataset.k);
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const map = {Enter:'=', Backspace:'back', Escape:'C', Delete:'C', ',':'.'};
  const k = map[e.key] || e.key;
  if (/^[\d.+\-*\/%=]$/.test(k) || k === 'back' || k === 'C') { e.preventDefault(); press(k); }
});
