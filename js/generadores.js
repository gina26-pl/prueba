// Generadores de ejercicios aleatorios, organizados por subtema.
import {
  fmt, par, fmtVec, fmtRaiz, suma, resta, escalar, punto, cruz, norma, norma2, mixto,
  anguloGrados, entero, elegir, vectorAzar, esCero
} from './mate.js';

const NV = (n) => `\\vec{${n}}`;
const NORMA = (x) => `\\lVert ${x} \\rVert`;
const comp3 = (n) => [`${n}_x =`, `${n}_y =`, `${n}_z =`].map((e) => e);
const camposVec = (v, nombre, tol) => ['x', 'y', 'z'].map((c, i) => ({ etiqueta: `${nombre}_{${c}} =`, valor: v[i], tol }));
const SI = 'Sí', NO = 'No';

// Vectores con norma entera (cuaternas pitagóricas), con signos y orden al azar
const CUATERNAS = [[1, 2, 2], [2, 3, 6], [1, 4, 8], [4, 4, 7], [2, 6, 9], [6, 6, 7], [3, 4, 12], [2, 5, 14], [2, 10, 11]];
function vectorNormaEntera() {
  const q = elegir(CUATERNAS).slice();
  for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; }
  return q.map((c) => (Math.random() < 0.5 ? -c : c));
}
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function reducir(v) { const g = v.reduce((a, c) => mcd(a, c), 0) || 1; return v.map((c) => c / g); }

function fraccion(num, den) { // num/den como LaTeX simplificado (enteros)
  if (den < 0) { num = -num; den = -den; }
  const g = mcd(num, den) || 1; num /= g; den /= g;
  if (den === 1) return String(num);
  return `${num < 0 ? '-' : ''}\\tfrac{${Math.abs(num)}}{${den}}`;
}

// ---------------- 1.1 Vectores en el espacio ----------------
export const g11 = [
  {
    titulo: '1.1 Componentes del vector de A a B',
    generar() {
      const A = vectorAzar(-4, 4, { sinCero: false }); let B;
      do { B = vectorAzar(-4, 4, { sinCero: false }); } while (esCero(resta(B, A)));
      const v = resta(B, A);
      return {
        enunciado: `Sean los puntos $A${fmtVec(A)}$ y $B${fmtVec(B)}$. Encuentra las componentes del vector $\\overrightarrow{AB}$.`,
        campos: camposVec(v, 'v'),
        pista: 'Las componentes se obtienen restando: punto final menos punto inicial.',
        solucion: `$$\\overrightarrow{AB} = B - A = \\left(${fmt(B[0])} - ${par(A[0])},\\ ${fmt(B[1])} - ${par(A[1])},\\ ${fmt(B[2])} - ${par(A[2])}\\right) = ${fmtVec(v)}$$
          <p>Es el mismo vector libre que el vector de posición del punto $${fmtVec(v)}$: ambos tienen igual magnitud, dirección y sentido.</p>`,
        visual: { A, B }
      };
    }
  },
  {
    titulo: '1.1 Magnitud de un vector',
    generar() {
      const v = vectorAzar(-5, 5);
      const n2 = norma2(v), r = fmtRaiz(n2);
      return {
        enunciado: `Calcula la magnitud (norma) del vector $${NV('v')} = ${fmtVec(v)}$.`,
        campos: [{ etiqueta: `${NORMA(NV('v'))} =`, valor: norma(v) }],
        pista: 'Usa $\\lVert \\vec v\\rVert = \\sqrt{v_x^2+v_y^2+v_z^2}$. Puedes responder con <code>sqrt(…)</code>.',
        solucion: `$$${NORMA(NV('v'))} = \\sqrt{${par(v[0])}^2 + ${par(v[1])}^2 + ${par(v[2])}^2} = \\sqrt{${fmt(n2)}} = ${r.latex}$$`,
        visual: { u: v }
      };
    }
  },
  {
    titulo: '1.1 Distancia entre dos puntos',
    generar() {
      const A = vectorAzar(-4, 4, { sinCero: false }); let B;
      do { B = vectorAzar(-4, 4, { sinCero: false }); } while (esCero(resta(B, A)));
      const d = resta(B, A), n2 = norma2(d), r = fmtRaiz(n2);
      return {
        enunciado: `Calcula la distancia entre $A${fmtVec(A)}$ y $B${fmtVec(B)}$.`,
        campos: [{ etiqueta: 'd(A,B) =', valor: Math.sqrt(n2) }],
        pista: 'La distancia es la magnitud del vector $\\overrightarrow{AB}$.',
        solucion: `$$\\overrightarrow{AB} = ${fmtVec(d)}, \\qquad d(A,B) = ${NORMA('\\overrightarrow{AB}')} = \\sqrt{${par(d[0])}^2+${par(d[1])}^2+${par(d[2])}^2} = \\sqrt{${fmt(n2)}} = ${r.latex}$$`,
        visual: { A, B }
      };
    }
  },
  {
    titulo: '1.1 Vector unitario',
    generar() {
      const v = vectorNormaEntera(), n = norma(v);
      return {
        enunciado: `Encuentra el vector unitario $\\hat{u}$ con la misma dirección y sentido que $${NV('v')} = ${fmtVec(v)}$.`,
        campos: camposVec(v.map((c) => c / n), '\\hat u'),
        pista: 'Divide cada componente entre la magnitud de $\\vec v$.',
        solucion: `$$${NORMA(NV('v'))} = \\sqrt{${v.map((c) => par(c) + '^2').join('+')}} = \\sqrt{${n * n}} = ${n}$$
          $$\\hat{u} = \\frac{${NV('v')}}{${NORMA(NV('v'))}} = \\left(${v.map((c) => fraccion(c, n)).join(',\\ ')}\\right)$$
          <p>Comprobación: $\\lVert \\hat u \\rVert = 1$.</p>`,
        visual: { u: v }
      };
    }
  },
  {
    titulo: '1.1 Cosenos directores',
    generar() {
      const v = vectorNormaEntera(), n = norma(v);
      const ang = v.map((c) => Math.acos(c / n) * 180 / Math.PI);
      return {
        enunciado: `Para $${NV('v')} = ${fmtVec(v)}$, calcula los cosenos directores y el ángulo director $\\gamma$ (con el eje $z$) en grados.`,
        campos: [
          { etiqueta: '\\cos\\alpha =', valor: v[0] / n },
          { etiqueta: '\\cos\\beta =', valor: v[1] / n },
          { etiqueta: '\\cos\\gamma =', valor: v[2] / n },
          { etiqueta: '\\gamma\\ (^\\circ) =', valor: ang[2], tol: 0.15 }
        ],
        pista: '$\\cos\\alpha = v_x/\\lVert\\vec v\\rVert$, y análogamente para $\\beta$ y $\\gamma$. Luego $\\gamma = \\arccos(\\cos\\gamma)$.',
        solucion: `$$${NORMA(NV('v'))} = ${n}, \\qquad \\cos\\alpha = ${fraccion(v[0], n)},\\quad \\cos\\beta = ${fraccion(v[1], n)},\\quad \\cos\\gamma = ${fraccion(v[2], n)}$$
          $$\\gamma = \\arccos\\left(${fraccion(v[2], n)}\\right) \\approx ${fmt(ang[2])}^\\circ$$
          <p>Verificación: $\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1$. Los números $${v.join(',\\ ')}$ son números directores de la dirección.</p>`,
        visual: { u: v }
      };
    }
  }
];

// ---------------- 1.2 Operaciones ----------------
export const g12 = [
  {
    titulo: '1.2 Suma de vectores',
    generar() {
      const u = vectorAzar(-4, 4), v = vectorAzar(-4, 4), r = suma(u, v);
      return {
        enunciado: `Si $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$, calcula $${NV('u')} + ${NV('v')}$.`,
        campos: camposVec(r, 'r'),
        pista: 'Se suman componente a componente.',
        solucion: `$$${NV('u')}+${NV('v')} = \\left(${fmt(u[0])}+${par(v[0])},\\ ${fmt(u[1])}+${par(v[1])},\\ ${fmt(u[2])}+${par(v[2])}\\right) = ${fmtVec(r)}$$
          <p>Geométricamente, es la diagonal del paralelogramo generado por $${NV('u')}$ y $${NV('v')}$.</p>`,
        visual: { u, v, modo: 'suma' }
      };
    }
  },
  {
    titulo: '1.2 Resta de vectores',
    generar() {
      const u = vectorAzar(-4, 4), v = vectorAzar(-4, 4), r = resta(u, v);
      return {
        enunciado: `Si $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$, calcula $${NV('u')} - ${NV('v')}$.`,
        campos: camposVec(r, 'r'),
        pista: '$\\vec u - \\vec v = \\vec u + (-1)\\vec v$: resta componente a componente.',
        solucion: `$$${NV('u')}-${NV('v')} = \\left(${fmt(u[0])}-${par(v[0])},\\ ${fmt(u[1])}-${par(v[1])},\\ ${fmt(u[2])}-${par(v[2])}\\right) = ${fmtVec(r)}$$
          <p>Geométricamente, $${NV('u')}-${NV('v')}$ va de la punta de $${NV('v')}$ a la punta de $${NV('u')}$ cuando ambos parten del mismo punto.</p>`,
        visual: { u, v, modo: 'resta' }
      };
    }
  },
  {
    titulo: '1.2 Combinación lineal',
    generar() {
      const u = vectorAzar(-3, 3), v = vectorAzar(-3, 3);
      let a, b; do { a = entero(-3, 3); b = entero(-3, 3); } while (a === 0 || b === 0);
      const r = suma(escalar(a, u), escalar(b, v));
      const bs = b < 0 ? `- ${-b}` : `+ ${b}`;
      return {
        enunciado: `Con $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$, calcula $${a}${NV('u')} ${bs}${NV('v')}$.`,
        campos: camposVec(r, 'r'),
        pista: 'Primero multiplica cada vector por su escalar y después suma.',
        solucion: `$$${a}${NV('u')} = ${fmtVec(escalar(a, u))}, \\qquad ${b}${NV('v')} = ${fmtVec(escalar(b, v))}$$
          $$${a}${NV('u')} ${bs}${NV('v')} = ${fmtVec(r)}$$`,
        visual: { u, v, a, b, modo: 'comb' }
      };
    }
  },
  {
    titulo: '1.2 ¿Son paralelos?',
    generar() {
      const u = vectorAzar(-3, 3);
      const paralelos = Math.random() < 0.5;
      let v;
      if (paralelos) { const k = elegir([-3, -2, -1.5, -0.5, 0.5, 2, 3]); v = escalar(k, u); }
      else { do { v = vectorAzar(-5, 5); } while (esCero(cruz(u, v))); }
      const k = paralelos ? (u.find((c) => c !== 0) ? v[u.findIndex((c) => c !== 0)] / u.find((c) => c !== 0) : 0) : null;
      const cocientes = u.map((c, i) => (c === 0 ? (v[i] === 0 ? '\\text{(0 y 0)}' : '\\text{(0 y } ' + fmt(v[i]) + ')') : `\\tfrac{${fmt(v[i])}}{${fmt(c)}}`));
      return {
        enunciado: `¿Son paralelos los vectores $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$?`,
        campos: [{ tipo: 'opcion', etiqueta: '\\text{Respuesta:}', opciones: [SI, NO], correcta: paralelos ? SI : NO }],
        pista: 'Dos vectores no nulos son paralelos si uno es múltiplo escalar del otro: $\\vec v = k\\,\\vec u$.',
        solucion: paralelos
          ? `<p>Sí. Se cumple $${NV('v')} = ${fmt(k)}\\,${NV('u')}$, es decir, las componentes son proporcionales. ${k < 0 ? 'Como $k<0$, tienen sentidos opuestos.' : 'Como $k>0$, tienen el mismo sentido.'}</p>`
          : `<p>No. Comparando componentes: $${cocientes.join(',\\ ')}$; no existe un único $k$ con $${NV('v')} = k\\,${NV('u')}$. Equivalentemente, $${NV('u')}\\times${NV('v')} = ${fmtVec(cruz(u, v))} \\neq \\vec 0$.</p>`,
        visual: { u, v, modo: 'suma' }
      };
    }
  }
];

// ---------------- 1.3 Producto escalar ----------------
export const g13 = [
  {
    titulo: '1.3 Producto escalar',
    generar() {
      const u = vectorAzar(-5, 5), v = vectorAzar(-5, 5), p = punto(u, v);
      return {
        enunciado: `Calcula $${NV('u')}\\cdot${NV('v')}$ para $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$.`,
        campos: [{ etiqueta: `${NV('u')}\\cdot${NV('v')} =`, valor: p }],
        pista: 'Multiplica componentes correspondientes y suma los tres productos.',
        solucion: `$$${NV('u')}\\cdot${NV('v')} = (${fmt(u[0])})(${fmt(v[0])}) + (${fmt(u[1])})(${fmt(v[1])}) + (${fmt(u[2])})(${fmt(v[2])}) = ${fmt(p)}$$
          <p>${p > 0 ? 'Como es positivo, el ángulo entre ellos es agudo.' : p < 0 ? 'Como es negativo, el ángulo entre ellos es obtuso.' : 'Como es cero, los vectores son ortogonales.'}</p>`,
        visual: { u, v }
      };
    }
  },
  {
    titulo: '1.3 Ángulo entre vectores',
    generar() {
      let u, v; do { u = vectorAzar(-4, 4); v = vectorAzar(-4, 4); } while (esCero(cruz(u, v)));
      const p = punto(u, v), nu = fmtRaiz(norma2(u)), nv = fmtRaiz(norma2(v)), th = anguloGrados(u, v);
      return {
        enunciado: `Encuentra el ángulo $\\theta$ (en grados) entre $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$.`,
        campos: [{ etiqueta: '\\theta\\ (^\\circ) =', valor: th, tol: 0.15 }],
        pista: '$\\cos\\theta = \\dfrac{\\vec u\\cdot\\vec v}{\\lVert\\vec u\\rVert\\,\\lVert\\vec v\\rVert}$, con $0^\\circ \\le \\theta \\le 180^\\circ$.',
        solucion: `$$${NV('u')}\\cdot${NV('v')} = ${fmt(p)},\\qquad ${NORMA(NV('u'))} = \\sqrt{${norma2(u)}},\\qquad ${NORMA(NV('v'))} = \\sqrt{${norma2(v)}}$$
          $$\\cos\\theta = \\frac{${fmt(p)}}{\\sqrt{${norma2(u)}}\\,\\sqrt{${norma2(v)}}} \\approx ${fmt(p / (norma(u) * norma(v)), 4)} \\quad\\Rightarrow\\quad \\theta \\approx ${fmt(th)}^\\circ$$`,
        visual: { u, v }
      };
    }
  },
  {
    titulo: '1.3 ¿Son ortogonales?',
    generar() {
      const u = vectorAzar(-4, 4);
      let v;
      const orto = Math.random() < 0.5;
      if (orto) {
        do { v = reducir(cruz(u, vectorAzar(-3, 3))); } while (esCero(v) || Math.max(...v.map(Math.abs)) > 8);
      } else {
        do { v = vectorAzar(-4, 4); } while (punto(u, v) === 0);
      }
      const p = punto(u, v);
      return {
        enunciado: `¿Son ortogonales $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$? Calcula también su producto escalar.`,
        campos: [
          { etiqueta: `${NV('u')}\\cdot${NV('v')} =`, valor: p },
          { tipo: 'opcion', etiqueta: '\\text{¿Ortogonales?}', opciones: [SI, NO], correcta: p === 0 ? SI : NO }
        ],
        pista: 'Dos vectores no nulos son ortogonales si y sólo si su producto escalar es cero.',
        solucion: `$$${NV('u')}\\cdot${NV('v')} = (${fmt(u[0])})(${fmt(v[0])}) + (${fmt(u[1])})(${fmt(v[1])}) + (${fmt(u[2])})(${fmt(v[2])}) = ${fmt(p)}$$
          <p>${p === 0 ? 'Como el producto escalar es 0, <strong>sí</strong> son ortogonales: forman un ángulo de $90^\\circ$.' : 'Como el producto escalar no es 0, <strong>no</strong> son ortogonales.'}</p>`,
        visual: { u, v }
      };
    }
  },
  {
    titulo: '1.3 Valor de k para ortogonalidad',
    generar() {
      let u; do { u = vectorAzar(-4, 4); } while (u[0] === 0);
      const b = entero(-4, 4), c = entero(-4, 4);
      const num = -(u[1] * b + u[2] * c), k = num / u[0];
      return {
        enunciado: `Determina $k$ para que $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = (k,\\ ${b},\\ ${c})$ sean ortogonales.`,
        campos: [{ etiqueta: 'k =', valor: k }],
        pista: 'Plantea $\\vec u\\cdot\\vec v = 0$ y despeja $k$. Puedes responder con una fracción.',
        solucion: `$$${NV('u')}\\cdot${NV('v')} = ${fmt(u[0])}k + (${fmt(u[1])})(${b}) + (${fmt(u[2])})(${c}) = ${fmt(u[0])}k ${-num >= 0 ? '+' : '-'} ${Math.abs(num)} = 0$$
          $$k = ${fraccion(num, u[0])}${Number.isInteger(k) ? '' : ` \\approx ${fmt(k, 3)}`}$$`,
        visual: { u, v: [k, b, c] }
      };
    }
  },
  {
    titulo: '1.3 Proyección de un vector sobre otro',
    generar() {
      const v = vectorNormaEntera(), u = vectorAzar(-4, 4), n = norma(v), p = punto(u, v);
      const pr = escalar(p / (n * n), v);
      return {
        enunciado: `Sean $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$. Calcula la componente escalar de $${NV('u')}$ sobre $${NV('v')}$ y el vector proyección $\\operatorname{proy}_{${NV('v')}}${NV('u')}$.`,
        campos: [{ etiqueta: `\\operatorname{comp}_{${NV('v')}}${NV('u')} =`, valor: p / n }, ...camposVec(pr, 'p')],
        pista: '$\\operatorname{comp}_{\\vec v}\\vec u = \\dfrac{\\vec u\\cdot\\vec v}{\\lVert\\vec v\\rVert}$ y $\\operatorname{proy}_{\\vec v}\\vec u = \\dfrac{\\vec u\\cdot\\vec v}{\\lVert\\vec v\\rVert^2}\\,\\vec v$.',
        solucion: `$$${NV('u')}\\cdot${NV('v')} = ${fmt(p)},\\qquad ${NORMA(NV('v'))} = ${n}$$
          $$\\operatorname{comp}_{${NV('v')}}${NV('u')} = \\frac{${fmt(p)}}{${n}} ${Number.isInteger(p / n) ? '' : `= ${fraccion(p, n)}`} \\approx ${fmt(p / n, 3)}$$
          $$\\operatorname{proy}_{${NV('v')}}${NV('u')} = \\frac{${fmt(p)}}{${n * n}}\\,${fmtVec(v)} = \\left(${v.map((c) => fraccion(p * c, n * n)).join(',\\ ')}\\right)$$`,
        visual: { u, v, proy: true }
      };
    }
  }
];

// ---------------- 1.4 Producto vectorial ----------------
export const g14 = [
  {
    titulo: '1.4 Producto vectorial',
    generar() {
      let u, v; do { u = vectorAzar(-4, 4); v = vectorAzar(-4, 4); } while (esCero(cruz(u, v)));
      const c = cruz(u, v);
      return {
        enunciado: `Calcula $${NV('u')}\\times${NV('v')}$ para $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$.`,
        campos: camposVec(c, 'w'),
        pista: 'Desarrolla el determinante con $\\hat\\imath,\\hat\\jmath,\\hat k$ en el primer renglón. Cuidado con el signo de la componente $\\hat\\jmath$.',
        solucion: `$$${NV('u')}\\times${NV('v')} = \\begin{vmatrix} \\hat\\imath & \\hat\\jmath & \\hat k \\\\ ${u.join(' & ')} \\\\ ${v.join(' & ')} \\end{vmatrix}$$
          $$= \\hat\\imath\\,[(${u[1]})(${v[2]}) - (${u[2]})(${v[1]})] - \\hat\\jmath\\,[(${u[0]})(${v[2]}) - (${u[2]})(${v[0]})] + \\hat k\\,[(${u[0]})(${v[1]}) - (${u[1]})(${v[0]})]$$
          $$= ${fmtVec(c)}$$
          <p>Comprobación: $(${NV('u')}\\times${NV('v')})\\cdot${NV('u')} = ${punto(c, u)}$ y $(${NV('u')}\\times${NV('v')})\\cdot${NV('v')} = ${punto(c, v)}$.</p>`,
        visual: { u, v }
      };
    }
  },
  {
    titulo: '1.4 Área del paralelogramo',
    generar() {
      let u, v; do { u = vectorAzar(-3, 3); v = vectorAzar(-3, 3); } while (esCero(cruz(u, v)));
      const c = cruz(u, v), r = fmtRaiz(norma2(c));
      return {
        enunciado: `Calcula el área del paralelogramo determinado por $${NV('u')} = ${fmtVec(u)}$ y $${NV('v')} = ${fmtVec(v)}$.`,
        campos: [{ etiqueta: '\\text{Área} =', valor: norma(c) }],
        pista: 'El área es $\\lVert \\vec u\\times\\vec v\\rVert$.',
        solucion: `$$${NV('u')}\\times${NV('v')} = ${fmtVec(c)}$$
          $$\\text{Área} = ${NORMA(`${NV('u')}\\times${NV('v')}`)} = \\sqrt{${c.map((x) => par(x) + '^2').join('+')}} = \\sqrt{${norma2(c)}} = ${r.latex}$$`,
        visual: { u, v }
      };
    }
  },
  {
    titulo: '1.4 Área de un triángulo',
    generar() {
      let A, B, C;
      do { A = vectorAzar(-3, 3, { sinCero: false }); B = vectorAzar(-3, 3, { sinCero: false }); C = vectorAzar(-3, 3, { sinCero: false }); }
      while (esCero(cruz(resta(B, A), resta(C, A))));
      const AB = resta(B, A), AC = resta(C, A), c = cruz(AB, AC), r = fmtRaiz(norma2(c) / 4);
      return {
        enunciado: `Calcula el área del triángulo con vértices $A${fmtVec(A)}$, $B${fmtVec(B)}$ y $C${fmtVec(C)}$.`,
        campos: [{ etiqueta: '\\text{Área} =', valor: norma(c) / 2 }],
        pista: 'El área del triángulo es la mitad del área del paralelogramo: $\\tfrac12\\lVert\\overrightarrow{AB}\\times\\overrightarrow{AC}\\rVert$.',
        solucion: `$$\\overrightarrow{AB} = ${fmtVec(AB)},\\qquad \\overrightarrow{AC} = ${fmtVec(AC)}$$
          $$\\overrightarrow{AB}\\times\\overrightarrow{AC} = ${fmtVec(c)}$$
          $$\\text{Área} = \\tfrac12\\sqrt{${norma2(c)}} = ${r.latex}$$`,
        visual: { A, B, C }
      };
    }
  },
  {
    titulo: '1.4 Propiedades del producto vectorial',
    generar() {
      let u, v; do { u = vectorAzar(-3, 3); v = vectorAzar(-3, 3); } while (esCero(cruz(u, v)));
      const c = cruz(u, v);
      const caso = elegir(['anti', 'escalar']);
      if (caso === 'anti') {
        return {
          enunciado: `Se sabe que $${NV('u')}\\times${NV('v')} = ${fmtVec(c)}$. Sin hacer más cálculos, escribe $${NV('v')}\\times${NV('u')}$.`,
          campos: camposVec(escalar(-1, c), 'w'),
          pista: 'El producto vectorial es anticonmutativo.',
          solucion: `<p>Por la propiedad anticonmutativa, $${NV('v')}\\times${NV('u')} = -(${NV('u')}\\times${NV('v')})$:</p>$$${NV('v')}\\times${NV('u')} = ${fmtVec(escalar(-1, c))}$$
            <p>Geométricamente, la regla de la mano derecha invierte el sentido al intercambiar el orden.</p>`,
          visual: { u: v, v: u }
        };
      }
      const k = elegir([-3, -2, 2, 3]);
      return {
        enunciado: `Se sabe que $${NV('u')}\\times${NV('v')} = ${fmtVec(c)}$. Sin hacer más cálculos, escribe $(${k}${NV('u')})\\times${NV('v')}$.`,
        campos: camposVec(escalar(k, c), 'w'),
        pista: 'Los escalares salen del producto vectorial: $(k\\vec u)\\times\\vec v = k(\\vec u\\times\\vec v)$.',
        solucion: `$$(${k}${NV('u')})\\times${NV('v')} = ${k}\\,(${NV('u')}\\times${NV('v')}) = ${fmtVec(escalar(k, c))}$$`,
        visual: { u: escalar(k, u), v }
      };
    }
  }
];

// ---------------- 1.5 Producto mixto ----------------
export const g15 = [
  {
    titulo: '1.5 Producto mixto',
    generar() {
      const u = vectorAzar(-3, 3), v = vectorAzar(-3, 3), w = vectorAzar(-3, 3);
      const m = mixto(u, v, w), vw = cruz(v, w);
      return {
        enunciado: `Calcula el producto mixto $${NV('u')}\\cdot(${NV('v')}\\times${NV('w')})$ para $${NV('u')} = ${fmtVec(u)}$, $${NV('v')} = ${fmtVec(v)}$ y $${NV('w')} = ${fmtVec(w)}$.`,
        campos: [{ etiqueta: `${NV('u')}\\cdot(${NV('v')}\\times${NV('w')}) =`, valor: m }],
        pista: 'Es el determinante de la matriz cuyos renglones son $\\vec u$, $\\vec v$ y $\\vec w$.',
        solucion: `$$${NV('u')}\\cdot(${NV('v')}\\times${NV('w')}) = \\begin{vmatrix} ${u.join(' & ')} \\\\ ${v.join(' & ')} \\\\ ${w.join(' & ')} \\end{vmatrix}$$
          $$= ${par(u[0])}\\,[${par(v[1])}${par(w[2])} - ${par(v[2])}${par(w[1])}] - ${par(u[1])}\\,[${par(v[0])}${par(w[2])} - ${par(v[2])}${par(w[0])}] + ${par(u[2])}\\,[${par(v[0])}${par(w[1])} - ${par(v[1])}${par(w[0])}] = ${m}$$
          <p>Equivalentemente, $${NV('v')}\\times${NV('w')} = ${fmtVec(vw)}$ y $${NV('u')}\\cdot${fmtVec(vw)} = ${m}$.</p>`,
        visual: { u, v, w }
      };
    }
  },
  {
    titulo: '1.5 Volumen del paralelepípedo',
    generar() {
      let u, v, w; do { u = vectorAzar(-3, 3); v = vectorAzar(-3, 3); w = vectorAzar(-3, 3); } while (mixto(u, v, w) === 0);
      const m = mixto(u, v, w);
      return {
        enunciado: `Calcula el volumen del paralelepípedo cuyas aristas concurrentes son $${NV('u')} = ${fmtVec(u)}$, $${NV('v')} = ${fmtVec(v)}$ y $${NV('w')} = ${fmtVec(w)}$.`,
        campos: [{ etiqueta: 'V =', valor: Math.abs(m) }],
        pista: 'El volumen es el valor absoluto del producto mixto.',
        solucion: `$$${NV('u')}\\cdot(${NV('v')}\\times${NV('w')}) = \\begin{vmatrix} ${u.join(' & ')} \\\\ ${v.join(' & ')} \\\\ ${w.join(' & ')} \\end{vmatrix} = ${m}$$
          $$V = |${m}| = ${Math.abs(m)}\\ \\text{u}^3$$
          <p>${m < 0 ? 'El signo negativo sólo indica que la terna $(\\vec u,\\vec v,\\vec w)$ tiene orientación izquierda.' : 'El signo positivo indica que la terna $(\\vec u,\\vec v,\\vec w)$ tiene orientación derecha.'}</p>`,
        visual: { u, v, w }
      };
    }
  },
  {
    titulo: '1.5 Volumen de un tetraedro',
    generar() {
      let A, B, C, D, m;
      do {
        A = vectorAzar(-2, 2, { sinCero: false }); B = vectorAzar(-3, 3, { sinCero: false });
        C = vectorAzar(-3, 3, { sinCero: false }); D = vectorAzar(-3, 3, { sinCero: false });
        m = mixto(resta(B, A), resta(C, A), resta(D, A));
      } while (m === 0);
      const AB = resta(B, A), AC = resta(C, A), AD = resta(D, A);
      return {
        enunciado: `Calcula el volumen del tetraedro con vértices $A${fmtVec(A)}$, $B${fmtVec(B)}$, $C${fmtVec(C)}$ y $D${fmtVec(D)}$.`,
        campos: [{ etiqueta: 'V =', valor: Math.abs(m) / 6 }],
        pista: 'El volumen del tetraedro es la sexta parte del volumen del paralelepípedo: $V = \\tfrac16\\left|\\overrightarrow{AB}\\cdot(\\overrightarrow{AC}\\times\\overrightarrow{AD})\\right|$.',
        solucion: `$$\\overrightarrow{AB} = ${fmtVec(AB)},\\quad \\overrightarrow{AC} = ${fmtVec(AC)},\\quad \\overrightarrow{AD} = ${fmtVec(AD)}$$
          $$\\overrightarrow{AB}\\cdot(\\overrightarrow{AC}\\times\\overrightarrow{AD}) = \\begin{vmatrix} ${AB.join(' & ')} \\\\ ${AC.join(' & ')} \\\\ ${AD.join(' & ')} \\end{vmatrix} = ${m}$$
          $$V = \\frac{|${m}|}{6} = ${fraccion(Math.abs(m), 6)} \\approx ${fmt(Math.abs(m) / 6, 3)}\\ \\text{u}^3$$`,
        visual: { A, B, C, D }
      };
    }
  },
  {
    titulo: '1.5 ¿Son coplanares?',
    generar() {
      const u = vectorAzar(-3, 3); let v; do { v = vectorAzar(-3, 3); } while (esCero(cruz(u, v)));
      const cop = Math.random() < 0.5;
      let w;
      if (cop) { let a, b; do { a = entero(-2, 2); b = entero(-2, 2); } while (a === 0 && b === 0); w = suma(escalar(a, u), escalar(b, v)); }
      else { do { w = vectorAzar(-3, 3); } while (mixto(u, v, w) === 0); }
      const m = mixto(u, v, w);
      return {
        enunciado: `¿Son coplanares $${NV('u')} = ${fmtVec(u)}$, $${NV('v')} = ${fmtVec(v)}$ y $${NV('w')} = ${fmtVec(w)}$? Calcula primero el producto mixto.`,
        campos: [
          { etiqueta: `${NV('u')}\\cdot(${NV('v')}\\times${NV('w')}) =`, valor: m },
          { tipo: 'opcion', etiqueta: '\\text{¿Coplanares?}', opciones: [SI, NO], correcta: m === 0 ? SI : NO }
        ],
        pista: 'Tres vectores son coplanares si y sólo si su producto mixto es cero (el paralelepípedo tiene volumen cero).',
        solucion: `$$\\begin{vmatrix} ${u.join(' & ')} \\\\ ${v.join(' & ')} \\\\ ${w.join(' & ')} \\end{vmatrix} = ${m}$$
          <p>${m === 0 ? 'Como el producto mixto es 0, <strong>sí</strong> son coplanares.' : 'Como el producto mixto no es 0, <strong>no</strong> son coplanares: generan un paralelepípedo de volumen ' + Math.abs(m) + '.'}</p>`,
        visual: { u, v, w }
      };
    }
  },
  {
    titulo: '1.5 Valor de k para coplanaridad',
    generar() {
      let u, v, b, c, d0, d1;
      do {
        u = vectorAzar(-3, 3); v = vectorAzar(-3, 3); b = entero(-3, 3); c = entero(-3, 3);
        d0 = mixto(u, v, [0, b, c]); d1 = mixto(u, v, [1, b, c]);
      } while (d1 - d0 === 0);
      const coef = d1 - d0, k = -d0 / coef;
      return {
        enunciado: `Determina $k$ para que $${NV('u')} = ${fmtVec(u)}$, $${NV('v')} = ${fmtVec(v)}$ y $${NV('w')} = (k,\\ ${b},\\ ${c})$ sean coplanares.`,
        campos: [{ etiqueta: 'k =', valor: k }],
        pista: 'Iguala a cero el determinante con renglones $\\vec u$, $\\vec v$, $\\vec w$; queda una ecuación lineal en $k$.',
        solucion: `$$\\begin{vmatrix} ${u.join(' & ')} \\\\ ${v.join(' & ')} \\\\ k & ${b} & ${c} \\end{vmatrix} = ${coef}k ${d0 >= 0 ? '+' : '-'} ${Math.abs(d0)} = 0$$
          $$k = ${fraccion(-d0, coef)}${Number.isInteger(k) ? '' : ` \\approx ${fmt(k, 3)}`}$$`,
        visual: { u, v, w: [k, b, c] }
      };
    }
  }
];

export const todos = [...g11, ...g12, ...g13, ...g14, ...g15];
