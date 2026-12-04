# testtodoapp_mp_factory

Todo app de una sola página hecha con HTML, CSS y JavaScript vanilla (ES modules), sin dependencias ni paso de build. La **Lista** de **Tareas** se guarda en el `localStorage` del navegador. Vocabulario: [`GLOSSARY.md`](GLOSSARY.md).

## Qué hace

- **Menú** con dos **Vistas**: Tareas (`#/`) y Acerca de (`#/acerca-de`). Se navega con Tab y Enter; al cambiar de **Vista** el foco va a su título y cambia el título del documento.
- Agregar **Tareas**, marcarlas como **Completadas** (una o todas), editarlas y borrarlas.
- Contador de **Tareas** **Pendientes**.
- **Filtro** de las **Tareas** (Todas, Pendientes, Completadas) guardado en el hash de la URL (`#/`, `#/pendientes`, `#/completadas`): sobrevive a recargar y responde a atrás/adelante. Un hash desconocido equivale a "todas".
- Botón "Borrar completadas", visible sólo si hay alguna **Tarea** **Completada**.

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

Los tests (`test/*.test.js`) cubren el módulo de la Lista (`src/lista.js`), la ruta del hash (`src/ruta.js`) y la política de interacción de la UI (`src/interaccion.js`: a dónde va el foco y qué hace una edición en curso). El adapter DOM (`src/ui.js`) se prueba a mano con la checklist de abajo (ver [ADR 0001](docs/adr/0001-politica-de-ui-pura-sin-dom-en-tests.md)).

## Pruebas manuales

Para cada PR que toque `src/ui.js`, en el navegador y sólo con teclado:

- [ ] Alternar una **Tarea** con Espacio: el foco queda en su checkbox; con el **Filtro** Pendientes, pasa a la siguiente visible (o la anterior, o el campo de nueva **Tarea**).
- [ ] Borrar una **Tarea** (primera, del medio, última, única): el foco va a la siguiente, si no a la anterior, si no al campo de nueva **Tarea**.
- [ ] Editar (Enter o F2 sobre el texto) y confirmar con Enter: se guarda y el foco queda en el texto de la **Tarea**. Editar a vacío la borra.
- [ ] Editar y apretar Escape: se restaura el texto y el foco queda en el texto de la **Tarea**.
- [ ] Editar y salir con Tab (blur): se guarda una sola vez.
- [ ] Con una edición abierta, cambiar de **Filtro** (atrás/adelante o el enlace): la edición se guarda y el foco no va al título.
- [ ] Con una edición abierta, cambiar de **Vista**: la edición se guarda y el foco va al título de la nueva **Vista**.
- [ ] Con una edición abierta, abrir la edición de otra **Tarea** (doble clic): la anterior se guarda primero.

## Estructura

- `index.html`, `styles.css` — página y estilos.
- `src/lista.js` — módulo de la Lista: funciones puras, sin DOM.
- `src/ruta.js` — traduce el hash a la Vista activa y su Filtro, y da el título de cada Vista: funciones puras, sin DOM.
- `src/interaccion.js` — política de interacción de la UI (destino del foco, sesión de edición, foco de Vista): funciones puras, sin DOM.
- `src/almacen.js` — adaptador de `localStorage` (clave `todoapp.lista`).
- `src/ui.js` — render de la Vista activa y de la Lista (según el Filtro del hash) y eventos del DOM: adapter que despacha acciones y aplica las decisiones de `src/interaccion.js`.
- `src/app.js` — arranque: carga, aplica acciones, guarda y redibuja.
- `test/` — tests con `node --test`.
