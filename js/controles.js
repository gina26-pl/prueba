// Controles deslizantes para vectores y escalares.
import { tex } from './mate.js';

let contador = 0;

function filaDeslizante(padre, { etiqueta, valor, min, max, paso, latexEtiqueta = true }, alCambiar) {
  const id = 'ctl' + (++contador);
  const fila = document.createElement('div');
  fila.className = 'fila';
  const lab = document.createElement('label');
  lab.htmlFor = id;
  if (latexEtiqueta) tex(lab, etiqueta); else lab.textContent = etiqueta;
  const rango = document.createElement('input');
  Object.assign(rango, { type: 'range', id, min, max, step: paso, value: valor });
  const num = document.createElement('input');
  Object.assign(num, { type: 'number', min: min * 4, max: max * 4, step: paso, value: valor });
  num.setAttribute('aria-label', 'valor de ' + etiqueta.replace(/[\\{}_]/g, ''));
  rango.addEventListener('input', () => { num.value = rango.value; alCambiar(); });
  num.addEventListener('input', () => {
    if (num.value === '' || isNaN(Number(num.value))) return;
    rango.value = num.value; alCambiar();
  });
  fila.append(lab, rango, num);
  padre.appendChild(fila);
  return {
    get valor() { const x = Number(num.value); return isNaN(x) ? 0 : x; },
    set valor(x) { num.value = x; rango.value = x; }
  };
}

function caja(contenedor, titulo, color) {
  const c = document.createElement('div');
  c.className = 'control';
  const t = document.createElement('div');
  t.className = 'titulo';
  if (color) {
    const m = document.createElement('span');
    m.className = 'muestra'; m.style.background = color;
    t.appendChild(m);
  }
  const txt = document.createElement('span');
  tex(txt, titulo);
  t.appendChild(txt);
  c.appendChild(t);
  contenedor.appendChild(c);
  return c;
}

// Control de un vector (tres componentes)
export function controlVector(contenedor, { titulo, color, valor = [1, 2, 3], min = -5, max = 5, paso = 0.5, nombres = ['x', 'y', 'z'] }, alCambiar) {
  const c = caja(contenedor, titulo, color);
  const filas = valor.map((x, i) => filaDeslizante(c, { etiqueta: nombres[i], valor: x, min, max, paso }, alCambiar));
  return {
    elemento: c,
    get valor() { return filas.map((f) => f.valor); },
    set valor(v) { v.forEach((x, i) => { filas[i].valor = x; }); },
    mostrar(si) { c.style.display = si ? '' : 'none'; }
  };
}

// Control de un número real
export function controlEscalar(contenedor, { titulo, etiqueta, color, valor = 1, min = -3, max = 3, paso = 0.25 }, alCambiar) {
  const c = caja(contenedor, titulo, color);
  const f = filaDeslizante(c, { etiqueta, valor, min, max, paso }, alCambiar);
  return {
    elemento: c,
    get valor() { return f.valor; },
    set valor(x) { f.valor = x; },
    mostrar(si) { c.style.display = si ? '' : 'none'; }
  };
}

// Casillas de verificación
export function casillas(contenedor, opciones, alCambiar) {
  const c = document.createElement('div');
  c.className = 'control opciones';
  const estado = {};
  for (const [clave, texto, inicial] of opciones) {
    const l = document.createElement('label');
    const i = document.createElement('input');
    i.type = 'checkbox'; i.checked = !!inicial;
    estado[clave] = i;
    i.addEventListener('change', alCambiar);
    l.append(i, ' ', texto);
    c.appendChild(l);
  }
  contenedor.appendChild(c);
  return new Proxy({}, { get: (_, k) => estado[k]?.checked });
}

// Botones de modo (uno activo a la vez)
export function selectorModo(contenedor, modos, inicial, alCambiar) {
  const c = document.createElement('div');
  c.className = 'control';
  const s = document.createElement('div');
  s.className = 'segmentado';
  s.setAttribute('role', 'group');
  let actual = inicial;
  const botones = {};
  for (const [clave, texto] of modos) {
    const b = document.createElement('button');
    b.type = 'button';
    tex(b, texto);
    b.setAttribute('aria-pressed', clave === inicial ? 'true' : 'false');
    b.addEventListener('click', () => {
      actual = clave;
      Object.entries(botones).forEach(([k, bb]) => bb.setAttribute('aria-pressed', k === clave ? 'true' : 'false'));
      alCambiar(clave);
    });
    botones[clave] = b;
    s.appendChild(b);
  }
  c.appendChild(s);
  contenedor.appendChild(c);
  return { get valor() { return actual; }, set valor(k) { botones[k]?.click(); } };
}

// Botón simple dentro del panel
export function boton(contenedor, texto, fn, secundario = true) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'boton' + (secundario ? ' secundario' : '');
  b.textContent = texto;
  b.addEventListener('click', fn);
  contenedor.appendChild(b);
  return b;
}
