// Escena 3D reutilizable para el material "Vectores en el espacio".
// Se usan las coordenadas matemáticas directamente: el eje z apunta hacia arriba.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { tex } from './mate.js';

export const COLORES = {
  u: '#1f6feb', v: '#d1495b', r: '#2a9d3f', w: '#8e44ad', p: '#e67e22',
  gris: '#6b7280', oscuro: '#333333'
};

const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export class Escena {
  constructor(contenedor, opciones = {}) {
    this.cont = contenedor;
    this.rango = opciones.rango ?? 6;
    this.escala = this.rango / 6;
    contenedor.classList.add('escena');
    contenedor.setAttribute('role', 'img');
    if (!contenedor.getAttribute('aria-label')) {
      contenedor.setAttribute('aria-label', 'Escena tridimensional interactiva con los ejes x, y, z.');
    }

    const ancho = contenedor.clientWidth || 600, alto = contenedor.clientHeight || 450;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#fbfbfd');

    this.camera = new THREE.PerspectiveCamera(38, ancho / alto, 0.1, 2000);
    this.camera.up.set(0, 0, 1);
    this.direccionInicial = new THREE.Vector3(1.55, 0.95, 0.85).normalize();
    this.distanciaInicial = this.rango * 2.8;

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(ancho, alto);
    contenedor.appendChild(this.renderer.domElement);

    this.etiquetas = new CSS2DRenderer();
    this.etiquetas.setSize(ancho, alto);
    Object.assign(this.etiquetas.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
    contenedor.appendChild(this.etiquetas.domElement);

    this.controles = new OrbitControls(this.camera, this.renderer.domElement);
    this.controles.enableDamping = true;
    this.controles.dampingFactor = 0.1;
    this.controles.minDistance = this.rango * 0.6;
    this.controles.maxDistance = this.rango * 12;

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const luz = new THREE.DirectionalLight(0xffffff, 1.6);
    luz.position.set(8, 5, 12);
    this.scene.add(luz);
    const luz2 = new THREE.DirectionalLight(0xffffff, 0.5);
    luz2.position.set(-6, -8, -4);
    this.scene.add(luz2);

    this.fijo = new THREE.Group();
    this.dinamico = new THREE.Group();
    this.scene.add(this.fijo, this.dinamico);
    this.dibujarEjes();
    this.vistaInicial();
    this.crearBarra(opciones.botones !== false);

    const ayuda = document.createElement('div');
    ayuda.className = 'ayuda';
    ayuda.textContent = 'Arrastra para girar · rueda o pellizco para acercar · clic derecho para desplazar';
    contenedor.appendChild(ayuda);

    new ResizeObserver(() => this.ajustarTamano()).observe(contenedor);
    this.renderer.setAnimationLoop(() => {
      this.controles.update();
      this.renderer.render(this.scene, this.camera);
      this.etiquetas.render(this.scene, this.camera);
    });
  }

  ajustarTamano() {
    const w = this.cont.clientWidth, h = this.cont.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.etiquetas.setSize(w, h);
  }

  vistaInicial() {
    this.controles?.target.set(0, 0, 0);
    this.camera.position.copy(this.direccionInicial).multiplyScalar(this.distanciaInicial);
    this.camera.lookAt(0, 0, 0);
  }

  vistaDesde(dir) {
    const d = this.camera.position.distanceTo(this.controles.target);
    this.controles.target.set(0, 0, 0);
    const v = V3(dir).normalize();
    this.camera.position.copy(v.multiplyScalar(d));
    this.camera.lookAt(0, 0, 0);
  }

  // Aleja la cámara para que quepa una esfera de radio dado
  encuadrar(radio) {
    const r = Math.max(radio, this.rango);
    const dir = this.camera.position.clone().sub(this.controles.target).normalize();
    this.controles.target.set(0, 0, 0);
    this.camera.position.copy(dir.multiplyScalar(r * 2.8));
  }

  crearBarra(conBotones) {
    if (!conBotones) return;
    const barra = document.createElement('div');
    barra.className = 'barra';
    const boton = (texto, titulo, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = texto; b.title = titulo;
      b.addEventListener('click', fn);
      barra.appendChild(b);
      return b;
    };
    boton('Vista inicial', 'Regresar a la vista en perspectiva', () => this.vistaInicial());
    boton('Plano xy', 'Ver desde arriba (eje z hacia el observador)', () => this.vistaDesde([0.0001, -0.0001, 1]));
    boton('Plano yz', 'Ver desde el eje x positivo', () => this.vistaDesde([1, 0.0001, 0.0001]));
    boton('Plano xz', 'Ver desde el eje y negativo', () => this.vistaDesde([0.0001, -1, 0.0001]));
    boton('Rejilla', 'Mostrar u ocultar la rejilla del plano xy', () => { this.rejilla.visible = !this.rejilla.visible; });
    this.cont.appendChild(barra);
  }

  dibujarEjes() {
    const R = this.rango, s = this.escala;
    const ejes = [
      { d: [1, 0, 0], n: 'x' }, { d: [0, 1, 0], n: 'y' }, { d: [0, 0, 1], n: 'z' }
    ];
    const matPos = new THREE.LineBasicMaterial({ color: 0x333333 });
    const matNeg = new THREE.LineDashedMaterial({ color: 0x9aa1ad, dashSize: 0.18 * s, gapSize: 0.12 * s });
    for (const e of ejes) {
      const d = V3(e.d);
      const pos = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), d.clone().multiplyScalar(R)]);
      this.fijo.add(new THREE.Line(pos, matPos));
      const neg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), d.clone().multiplyScalar(-R)]);
      const lneg = new THREE.Line(neg, matNeg); lneg.computeLineDistances();
      this.fijo.add(lneg);
      // punta del eje
      const cono = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.32 * s, 16), new THREE.MeshBasicMaterial({ color: 0x333333 }));
      cono.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      cono.position.copy(d.clone().multiplyScalar(R + 0.16 * s));
      this.fijo.add(cono);
      this.fijo.add(this.crearEtiqueta(d.clone().multiplyScalar(R + 0.6 * s), e.n, { clase: 'etq-eje', latex: true }));
      // marcas
      const paso = R > 8 ? 2 : 1;
      for (let k = -Math.floor(R); k <= Math.floor(R); k += paso) {
        if (k === 0) continue;
        const p = d.clone().multiplyScalar(k);
        const desv = e.n === 'z' ? new THREE.Vector3(0.22 * s, -0.22 * s, 0) : new THREE.Vector3(0, 0, -0.25 * s);
        this.fijo.add(this.crearEtiqueta(p.add(desv), String(k).replace('-', '−'), { clase: 'etq-marca' }));
      }
    }
    this.fijo.add(this.crearEtiqueta(new THREE.Vector3(-0.25 * s, -0.25 * s, -0.25 * s), 'O', { clase: 'etq-marca' }));
    const n = Math.floor(R) * 2;
    this.rejilla = new THREE.GridHelper(n, n, 0xc9ced8, 0xe4e7ee);
    this.rejilla.rotation.x = Math.PI / 2;
    this.rejilla.material.transparent = true;
    this.rejilla.material.opacity = 0.8;
    this.fijo.add(this.rejilla);
  }

  crearEtiqueta(pos, contenido, { color, clase = 'etq', latex = false } = {}) {
    const div = document.createElement('div');
    div.className = clase;
    if (color) div.style.color = color;
    if (latex) tex(div, contenido); else div.textContent = contenido;
    const obj = new CSS2DObject(div);
    obj.position.copy(pos instanceof THREE.Vector3 ? pos : V3(pos));
    return obj;
  }

  // ---- Objetos dinámicos (se borran con limpiar) ----
  limpiar() {
    this.dinamico.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    this.dinamico.clear();
  }

  etiqueta(pos, contenido, color, latex = true) {
    const e = this.crearEtiqueta(pos, contenido, { color, latex });
    this.dinamico.add(e);
    return e;
  }

  flecha(origen, destino, color, { etiqueta = null, grosor = 1, opacidad = 1, desplazamientoEtiqueta = null } = {}) {
    const a = V3(origen), b = V3(destino), s = this.escala * grosor;
    const dir = b.clone().sub(a);
    const largo = dir.length();
    const grupo = new THREE.Group();
    const mat = new THREE.MeshPhongMaterial({ color, shininess: 40, transparent: opacidad < 1, opacity: opacidad });
    if (largo < 1e-6) {
      const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 16, 12), mat);
      esfera.position.copy(a);
      grupo.add(esfera);
    } else {
      dir.normalize();
      const largoPunta = Math.min(0.42 * this.escala, largo * 0.4);
      const radioPunta = Math.min(0.15 * s, largoPunta * 0.5);
      const largoCuerpo = largo - largoPunta;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      if (largoCuerpo > 1e-6) {
        const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.045 * s, largoCuerpo, 16), mat);
        cuerpo.quaternion.copy(q);
        cuerpo.position.copy(a.clone().add(dir.clone().multiplyScalar(largoCuerpo / 2)));
        grupo.add(cuerpo);
      }
      const punta = new THREE.Mesh(new THREE.ConeGeometry(radioPunta, largoPunta, 20), mat);
      punta.quaternion.copy(q);
      punta.position.copy(a.clone().add(dir.clone().multiplyScalar(largoCuerpo + largoPunta / 2)));
      grupo.add(punta);
    }
    this.dinamico.add(grupo);
    if (etiqueta) {
      const pos = desplazamientoEtiqueta ? b.clone().add(V3(desplazamientoEtiqueta))
        : b.clone().add(b.clone().sub(a).normalize().multiplyScalar(0.35 * this.escala)).add(new THREE.Vector3(0, 0, 0.15 * this.escala));
      this.etiqueta(pos, etiqueta, color);
    }
    return grupo;
  }

  punto(p, color, etiqueta = null) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.1 * this.escala, 20, 14), new THREE.MeshPhongMaterial({ color }));
    m.position.copy(V3(p));
    this.dinamico.add(m);
    if (etiqueta) this.etiqueta(V3(p).add(new THREE.Vector3(0.2, 0.2, 0.25).multiplyScalar(this.escala)), etiqueta, color);
    return m;
  }

  segmento(a, b, color, { discontinuo = false, opacidad = 1 } = {}) {
    const g = new THREE.BufferGeometry().setFromPoints([V3(a), V3(b)]);
    const s = this.escala;
    const mat = discontinuo
      ? new THREE.LineDashedMaterial({ color, dashSize: 0.14 * s, gapSize: 0.1 * s, transparent: opacidad < 1, opacity: opacidad })
      : new THREE.LineBasicMaterial({ color, transparent: opacidad < 1, opacity: opacidad });
    const l = new THREE.Line(g, mat);
    if (discontinuo) l.computeLineDistances();
    this.dinamico.add(l);
    return l;
  }

  // Arco del ángulo entre las direcciones u y v, con vértice en c
  arco(c, u, v, radio, color, etiqueta = null) {
    const U = V3(u), W = V3(v);
    if (U.length() < 1e-9 || W.length() < 1e-9) return null;
    U.normalize(); W.normalize();
    const theta = Math.acos(Math.max(-1, Math.min(1, U.dot(W))));
    let perp = W.clone().sub(U.clone().multiplyScalar(U.dot(W)));
    if (perp.length() < 1e-9) {
      // vectores paralelos: elegir cualquier perpendicular
      perp = Math.abs(U.x) < 0.9 ? new THREE.Vector3(1, 0, 0).cross(U) : new THREE.Vector3(0, 1, 0).cross(U);
    }
    perp.normalize();
    const C = V3(c), pts = [];
    const n = Math.max(8, Math.ceil(theta * 24));
    for (let i = 0; i <= n; i++) {
      const t = theta * i / n;
      pts.push(C.clone().add(U.clone().multiplyScalar(Math.cos(t) * radio)).add(perp.clone().multiplyScalar(Math.sin(t) * radio)));
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
    this.dinamico.add(l);
    if (etiqueta) {
      const t = theta / 2, r = radio * 1.35;
      const pos = C.clone().add(U.clone().multiplyScalar(Math.cos(t) * r)).add(perp.clone().multiplyScalar(Math.sin(t) * r));
      this.etiqueta(pos, etiqueta, color);
    }
    return l;
  }

  // Polígono plano translúcido (abanico de triángulos)
  poligono(puntos, color, opacidad = 0.25) {
    const P = puntos.map(V3);
    const pos = [];
    for (let i = 1; i < P.length - 1; i++) pos.push(...P[0].toArray(), ...P[i].toArray(), ...P[i + 1].toArray());
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacidad, side: THREE.DoubleSide, depthWrite: false }));
    this.dinamico.add(m);
    return m;
  }

  // Paralelepípedo generado por u, v, w desde el origen o
  paralelepipedo(o, u, v, w, color, opacidad = 0.12) {
    const O = V3(o), U = V3(u), Vv = V3(v), W = V3(w);
    const p = (a, b, c) => O.clone().add(U.clone().multiplyScalar(a)).add(Vv.clone().multiplyScalar(b)).add(W.clone().multiplyScalar(c)).toArray();
    const caras = [
      [p(0,0,0), p(1,0,0), p(1,1,0), p(0,1,0)], [p(0,0,1), p(1,0,1), p(1,1,1), p(0,1,1)],
      [p(0,0,0), p(1,0,0), p(1,0,1), p(0,0,1)], [p(0,1,0), p(1,1,0), p(1,1,1), p(0,1,1)],
      [p(0,0,0), p(0,1,0), p(0,1,1), p(0,0,1)], [p(1,0,0), p(1,1,0), p(1,1,1), p(1,0,1)]
    ];
    caras.forEach((c) => this.poligono(c, color, opacidad));
    const aristas = [
      [p(1,0,0), p(1,1,0)], [p(0,1,0), p(1,1,0)], [p(0,0,1), p(1,0,1)], [p(0,0,1), p(0,1,1)],
      [p(1,0,1), p(1,1,1)], [p(0,1,1), p(1,1,1)], [p(1,0,0), p(1,0,1)], [p(0,1,0), p(0,1,1)], [p(1,1,0), p(1,1,1)]
    ];
    aristas.forEach(([a, b]) => this.segmento(a, b, color, { discontinuo: true }));
  }
}

export { THREE };
