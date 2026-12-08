// Utilidades matemáticas y de notación (KaTeX) para el material.

// ---------- Notación ----------
export function tex(el, latex, display = false) {
  if (window.katex) {
    window.katex.render(latex, el, { throwOnError: false, displayMode: display });
  } else {
    el.textContent = latex;
  }
}

// Renderiza expresiones delimitadas por $...$, $$...$$ o \( \) dentro de un elemento
export function renderizar(el) {
  if (window.renderMathInElement) {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  }
}

const casiEntero = (x) => Math.abs(x - Math.round(x)) < 1e-9;

// Número con a lo más 'dec' decimales, sin ceros sobrantes
export function fmt(x, dec = 2) {
  if (!isFinite(x)) return '\\text{indefinido}';
  let r = Math.round(x * 10 ** dec) / 10 ** dec;
  if (Object.is(r, -0) || r === 0) r = 0;
  return String(r);
}

// Número entre paréntesis si es negativo (para sustituir en fórmulas)
export function par(x, dec = 2) {
  const s = fmt(x, dec);
  return x < 0 && s !== '0' ? `(${s})` : s;
}

export const fmtVec = (v, dec = 2) => `\\left(${v.map((c) => fmt(c, dec)).join(',\\ ')}\\right)`;

// Raíz cuadrada exacta cuando n es múltiplo de 1/4 (componentes enteras o de medio en medio)
function simplificarRaiz(m) { // m entero >= 0: devuelve [a, b] con sqrt(m) = a*sqrt(b)
  let a = 1, b = m;
  for (let k = 2; k * k <= b; k++) {
    while (b % (k * k) === 0) { b /= k * k; a *= k; }
  }
  return [a, b];
}
export function fmtRaiz(n) {
  const aprox = Math.sqrt(n);
  if (n < 0) return { latex: '\\text{indefinido}', aprox: NaN, exacto: false };
  const m4 = 4 * n;
  if (!casiEntero(m4)) return { latex: fmt(aprox), aprox, exacto: false };
  let [a, b] = simplificarRaiz(Math.round(m4)); // sqrt(n) = a*sqrt(b)/2
  let den = 2;
  if (a % 2 === 0) { a /= 2; den = 1; }
  if (b === 1) {
    const val = a / den;
    return { latex: fmt(val, 3), aprox, exacto: true };
  }
  const num = a === 1 ? `\\sqrt{${b}}` : `${a}\\sqrt{${b}}`;
  const latex = den === 1 ? num : `\\dfrac{${num}}{${den}}`;
  return { latex: `${latex} \\approx ${fmt(aprox)}`, aprox, exacto: false };
}

// ---------- Álgebra vectorial ----------
export const suma = (a, b) => a.map((x, i) => x + b[i]);
export const resta = (a, b) => a.map((x, i) => x - b[i]);
export const escalar = (k, a) => a.map((x) => k * x);
export const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norma2 = (a) => punto(a, a);
export const norma = (a) => Math.sqrt(norma2(a));
export const mixto = (a, b, c) => punto(a, cruz(b, c));
export const esCero = (a, tol = 1e-9) => a.every((x) => Math.abs(x) < tol);
export function anguloGrados(a, b) {
  const na = norma(a), nb = norma(b);
  if (na < 1e-12 || nb < 1e-12) return NaN;
  const c = Math.max(-1, Math.min(1, punto(a, b) / (na * nb)));
  return Math.acos(c) * 180 / Math.PI;
}

// ---------- Azar ----------
export const entero = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const elegir = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function vectorAzar(min = -4, max = 4, { sinCero = true } = {}) {
  let v;
  do { v = [entero(min, max), entero(min, max), entero(min, max)]; } while (sinCero && esCero(v));
  return v;
}

// ---------- Evaluación segura de respuestas escritas por el estudiante ----------
// Acepta: números (con punto o coma decimal), + - * / ^, paréntesis, sqrt( ), raiz( ), √, pi, π
export function evaluar(texto) {
  if (texto == null) return NaN;
  let s = String(texto).trim().toLowerCase();
  if (!s) return NaN;
  s = s.replace(/−/g, '-').replace(/×|·/g, '*').replace(/÷/g, '/')
    .replace(/√\s*(\d+(?:[.,]\d+)?)/g, 'sqrt($1)').replace(/√/g, 'sqrt')
    .replace(/raiz|raíz/g, 'sqrt').replace(/π/g, 'pi').replace(/,/g, '.');
  const sinPalabras = s.replace(/sqrt|pi/g, '');
  if (!/^[0-9+\-*/().^\s]*$/.test(sinPalabras)) return NaN;
  s = s.replace(/\^/g, '**')
    .replace(/(\d|\))\s*(sqrt|pi|\()/g, '$1*$2')
    .replace(/sqrt/g, 'Math.sqrt').replace(/pi/g, 'Math.PI');
  try {
    const r = Function('"use strict"; return (' + s + ');')();
    return typeof r === 'number' && isFinite(r) ? r : NaN;
  } catch { return NaN; }
}
