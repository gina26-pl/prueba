// Motor de ejercicios con retroalimentación inmediata.
// Cada generador devuelve { enunciado, campos, solucion, pista?, visual? }
//   campos: [{ etiqueta (LaTeX), valor (número), tol? }]  o  [{ tipo: 'opcion', etiqueta, opciones: [...], correcta }]
import { evaluar, renderizar, tex } from './mate.js';

export function montarEjercicios(contenedor, generadores, { clave = location.pathname, alVisualizar = null } = {}) {
  contenedor.classList.add('ejercicios');
  const almacen = 'marcador:' + clave;
  let marcador = { aciertos: 0, intentos: 0 };
  try { marcador = JSON.parse(sessionStorage.getItem(almacen)) || marcador; } catch { /* sin almacenamiento */ }

  contenedor.innerHTML = `
    <div class="cabecera">
      <div>
        <label>Tipo de ejercicio:
          <select class="tipo"></select>
        </label>
      </div>
      <div class="marcador" aria-live="polite"></div>
    </div>
    <div class="enunciado"></div>
    <div class="respuestas"></div>
    <div class="indicacion">Puedes escribir enteros, decimales (con punto o coma), fracciones como <code>3/4</code> y raíces como <code>sqrt(14)</code> o <code>2sqrt(3)</code>. Si redondeas, usa al menos dos decimales.</div>
    <div class="botones">
      <button type="button" class="boton comprobar">Comprobar</button>
      <button type="button" class="boton secundario ver">Ver solución</button>
      <button type="button" class="boton secundario escena3d">Ver en la escena 3D</button>
      <button type="button" class="boton secundario nuevo">Nuevo ejercicio</button>
    </div>
    <div class="retro" role="status" aria-live="polite"></div>
    <div class="solucion"></div>`;

  const $ = (s) => contenedor.querySelector(s);
  const selTipo = $('.tipo'), enun = $('.enunciado'), resp = $('.respuestas'), retro = $('.retro'), sol = $('.solucion');
  const bVer = $('.ver'), bEsc = $('.escena3d');

  const opcionAzar = document.createElement('option');
  opcionAzar.value = '-1'; opcionAzar.textContent = 'Cualquiera (al azar)';
  selTipo.appendChild(opcionAzar);
  generadores.forEach((g, i) => {
    const o = document.createElement('option');
    o.value = String(i); o.textContent = g.titulo;
    selTipo.appendChild(o);
  });
  if (generadores.length === 1) { selTipo.value = '0'; selTipo.closest('div').style.display = 'none'; }

  let actual = null, entradas = [], fallos = 0, contado = false;

  function pintarMarcador() {
    $('.marcador').textContent = `Aciertos en esta sesión: ${marcador.aciertos} de ${marcador.intentos} ejercicios`;
  }

  function nuevo() {
    const i = Number(selTipo.value);
    const g = i >= 0 ? generadores[i] : generadores[Math.floor(Math.random() * generadores.length)];
    actual = g.generar();
    fallos = 0; contado = false;
    enun.innerHTML = actual.enunciado;
    renderizar(enun);
    resp.innerHTML = '';
    entradas = actual.campos.map((c) => {
      const campo = document.createElement('div');
      campo.className = 'campo';
      const lab = document.createElement('label');
      tex(lab, c.etiqueta);
      let ent;
      if (c.tipo === 'opcion') {
        ent = document.createElement('select');
        const vacio = document.createElement('option');
        vacio.value = ''; vacio.textContent = 'Elige…';
        ent.appendChild(vacio);
        c.opciones.forEach((op) => { const o = document.createElement('option'); o.value = op; o.textContent = op; ent.appendChild(o); });
      } else {
        ent = document.createElement('input');
        ent.type = 'text'; ent.inputMode = 'decimal'; ent.autocomplete = 'off'; ent.spellcheck = false;
        ent.addEventListener('keydown', (e) => { if (e.key === 'Enter') comprobar(); });
      }
      ent.setAttribute('aria-label', 'Respuesta: ' + c.etiqueta.replace(/[\\{}_^$]/g, ' '));
      campo.append(lab, ent);
      resp.appendChild(campo);
      return ent;
    });
    retro.className = 'retro'; retro.innerHTML = '';
    sol.className = 'solucion'; sol.innerHTML = '';
    bEsc.style.display = actual.visual && alVisualizar ? '' : 'none';
    entradas[0]?.focus({ preventScroll: true });
  }

  function comprobar() {
    if (!actual) return;
    let todos = true, vacios = 0;
    actual.campos.forEach((c, i) => {
      const ent = entradas[i];
      ent.classList.remove('bien', 'mal');
      let bien;
      if (c.tipo === 'opcion') {
        if (!ent.value) { vacios++; todos = false; return; }
        bien = ent.value === c.correcta;
      } else {
        if (!ent.value.trim()) { vacios++; todos = false; return; }
        const x = evaluar(ent.value);
        const tol = c.tol ?? Math.max(0.011, Math.abs(c.valor) * 0.002);
        bien = !isNaN(x) && Math.abs(x - c.valor) <= tol;
      }
      ent.classList.add(bien ? 'bien' : 'mal');
      if (!bien) todos = false;
    });
    if (vacios === actual.campos.length) {
      retro.className = 'retro mal';
      retro.textContent = 'Escribe tu respuesta antes de comprobar.';
      return;
    }
    // sólo cuenta el primer intento de cada ejercicio
    if (!contado) { marcador.intentos++; contado = true; if (todos) marcador.aciertos++; }
    try { sessionStorage.setItem(almacen, JSON.stringify({ aciertos: marcador.aciertos, intentos: marcador.intentos })); } catch { /* */ }
    pintarMarcador();
    if (todos) {
      retro.className = 'retro ok';
      retro.innerHTML = '<strong>¡Correcto!</strong> Puedes revisar la solución completa o pasar a un ejercicio nuevo.';
    } else {
      fallos++;
      retro.className = 'retro mal';
      let html = vacios ? '<strong>Faltan respuestas.</strong> ' : '<strong>Aún no.</strong> ';
      html += 'Los campos en rojo no coinciden con el resultado esperado.';
      if (actual.pista && fallos >= 1) html += `<br><em>Pista:</em> ${actual.pista}`;
      if (fallos >= 2) html += '<br>Si lo necesitas, abre la solución paso a paso.';
      retro.innerHTML = html;
      renderizar(retro);
    }
  }

  function verSolucion() {
    if (!actual) return;
    sol.innerHTML = actual.solucion;
    renderizar(sol);
    sol.classList.add('visible');
    if (!contado) {
      marcador.intentos++; contado = true;
      try { sessionStorage.setItem(almacen, JSON.stringify(marcador)); } catch { /* */ }
      pintarMarcador();
    }
  }

  $('.comprobar').addEventListener('click', comprobar);
  bVer.addEventListener('click', verSolucion);
  $('.nuevo').addEventListener('click', nuevo);
  selTipo.addEventListener('change', nuevo);
  bEsc.addEventListener('click', () => {
    if (actual?.visual && alVisualizar) alVisualizar(actual.visual);
  });
  pintarMarcador();
  nuevo();
}
