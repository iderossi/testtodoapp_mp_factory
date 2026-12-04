# testtodoapp_mp_factory

Todo app de una sola página hecha con HTML, CSS y JavaScript vanilla (ES modules), sin dependencias ni paso de build. La **Lista** de **Tareas** se guarda en el `localStorage` del navegador. Vocabulario: [`GLOSSARY.md`](GLOSSARY.md).

## Levantar la app

Los ES modules no cargan desde `file://`, así que hay que servir la carpeta con un server estático cualquiera. Desde la raíz del repo:

```sh
python3 -m http.server 8000
```

y abrir <http://localhost:8000/>.

## Correr los tests

Requiere Node (sin `npm install`). Desde la raíz del repo:

```sh
node --test
```

Los tests (`test/*.test.js`) cubren el módulo de la Lista (`src/lista.js`). La UI se prueba a mano.

## Estructura

- `index.html`, `styles.css` — página y estilos.
- `src/lista.js` — módulo de la Lista: funciones puras, sin DOM.
- `src/almacen.js` — adaptador de `localStorage` (clave `todoapp.lista`).
- `src/ui.js` — render de la Lista y eventos del DOM (despacha acciones).
- `src/app.js` — arranque: carga, aplica acciones, guarda y redibuja.
- `test/` — tests con `node --test`.
