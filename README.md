# Vectores en el espacio: material interactivo

Material interactivo para la unidad de aprendizaje **Geometría Analítica del Espacio** (CBIMAT-232), Universidad Autónoma de Nayarit. Cada sección combina una explicación breve, una escena tridimensional que el estudiante puede girar y manipular, preguntas para explorar y ejercicios aleatorios con retroalimentación inmediata y solución paso a paso.

**Sitio:** https://gina26-pl.github.io/vectores-3d/ (una vez activado GitHub Pages)

## Créditos

**Mtra. Georgina Elizabeth Partida López**
Universidad Autónoma de Nayarit
[gina.partida@uan.edu.mx](mailto:gina.partida@uan.edu.mx)
ORCID: [https://orcid.org/0000-0001-5183-0846](https://orcid.org/0000-0001-5183-0846)

## Contenido

| Página | Subtema | Qué incluye |
|---|---|---|
| `1-1-vectores.html` | 1.1 Vectores en el espacio | Definición, componentes, vector de posición, vector entre dos puntos, magnitud, vector unitario, cosenos y números directores |
| `1-2-operaciones.html` | 1.2 Operaciones con vectores | Suma (paralelogramo y triángulo), resta, producto por escalar, combinación lineal, propiedades |
| `1-3-producto-escalar.html` | 1.3 Producto escalar | Propiedades, ángulo entre vectores, ortogonalidad, componente y vector proyección, ángulo entre rectas dirigidas |
| `1-4-producto-vectorial.html` | 1.4 Producto vectorial | Determinante, propiedades, regla de la mano derecha, área del paralelogramo y del triángulo, recta perpendicular a dos dadas |
| `1-5-producto-mixto.html` | 1.5 Producto mixto y volúmenes | Triple producto escalar, volumen del paralelepípedo y del tetraedro, orientación, coplanaridad |
| `practica.html` | Práctica integradora | 23 tipos de ejercicios aleatorios de los cinco subtemas, con visualización 3D |

## Publicar con GitHub Pages

1. En el repositorio, entra a **Settings > Pages**.
2. En *Build and deployment*, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
3. En uno o dos minutos el sitio queda disponible en `https://gina26-pl.github.io/vectores-3d/`.

En el plan gratuito de GitHub, Pages requiere que el repositorio sea público.

## Usarlo sin internet

Descarga el repositorio (botón **Code > Download ZIP**), descomprímelo y sirve la carpeta con cualquier servidor local, por ejemplo:

```bash
python -m http.server 8000
```

y abre `http://localhost:8000`. (Abrir los archivos con doble clic no funciona en todos los navegadores porque las escenas usan módulos de JavaScript.) Las bibliotecas están incluidas en `lib/`, así que no se necesita conexión.

## Estructura

```
index.html, 1-*.html, practica.html   páginas
css/estilo.css                         estilos
js/escena.js                           escena 3D reutilizable (ejes, flechas, arcos, planos, paralelepípedos)
js/controles.js                        controles deslizantes y casillas
js/mate.js                             álgebra vectorial, formato de números y evaluación segura de respuestas
js/generadores.js                      generadores de ejercicios aleatorios por subtema
js/ejercicios.js                       motor de ejercicios con retroalimentación
lib/                                   three.js 0.170.0 y KaTeX 0.16.11 (licencia MIT)
```

Para agregar un tipo de ejercicio, añade un objeto con `titulo` y `generar()` al arreglo del subtema en `js/generadores.js`; aparecerá en la página del subtema y en la práctica integradora.

## Licencia

- **Contenido** (textos, explicaciones, ejercicios): [Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es). Ver `LICENSE-CONTENIDO.md`.
- **Código** (archivos de `js/` y `css/`): licencia MIT. Ver `LICENSE`.
- **Bibliotecas de terceros:** [three.js](https://threejs.org) y [KaTeX](https://katex.org), ambas con licencia MIT (ver `lib/three/LICENSE` y `lib/katex/LICENSE`).

## Cómo citar

Partida López, G. E. (2026). *Vectores en el espacio: material interactivo para Geometría Analítica del Espacio* [Recurso educativo abierto]. Universidad Autónoma de Nayarit. https://github.com/gina26-pl/vectores-3d

Los datos de cita también están en `CITATION.cff`.
