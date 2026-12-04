# testtodoapp_mp_factory

Todo app de una sola página hecha con HTML, CSS y JavaScript vanilla (ES modules), sin dependencias ni paso de build. La **Lista** de **Tareas** se guarda en el `localStorage` del navegador. Vocabulario: [`GLOSSARY.md`](GLOSSARY.md).

## Qué hace

- **Menú** con tres **Vistas**: Tareas (`#/`), Calculadora (`#/calculadora`) y Acerca de (`#/acerca-de`). Se navega con Tab y Enter; al cambiar de **Vista** el foco va a su título y cambia el título del documento.
- Agregar **Tareas**, marcarlas como **Completadas** (una o todas), editarlas y borrarlas.
- Contador de **Tareas** **Pendientes**.
- **Filtro** de las **Tareas** (Todas, Pendientes, Completadas) guardado en el hash de la URL (`#/`, `#/pendientes`, `#/completadas`): sobrevive a recargar y responde a atrás/adelante. Un hash desconocido equivale a "todas".
- Botón "Borrar completadas", visible sólo si hay alguna **Tarea** **Completada**.
- **Calculadora** de bolsillo con botones (dígitos, punto, + − × ÷, =, C y ⌫): cada operación se resuelve al ingresar el siguiente operador, sin precedencia (`2 + 3 × 4` = 20). Entrada de hasta 12 dígitos, resultado redondeado a 12 cifras significativas (notación exponencial si no entra) y "Error" al dividir por cero, del que sólo sale C. El estado se mantiene al cambiar de **Vista**, pero no se guarda al recargar.
  Casos borde: un resultado demasiado grande (overflow) también da "Error"; ⌫ sólo borra el número que se está ingresando, nunca un resultado; y `2 + =` descarta el operador y muestra 2.
- Teclado físico en la **Calculadora** (sólo con esa **Vista** activa): dígitos y `.`, `+ - * /` como operadores, Enter o `=` para el resultado, Escape para C y Backspace para ⌫. Las teclas con Ctrl, Meta o Alt quedan para los atajos del navegador, y Enter sobre un botón o enlace con foco hace sólo su acción nativa (el botón 7 con foco + Enter ingresa 7, no da el resultado).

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

Los tests (`test/*.test.js`) cubren el módulo de la Lista (`src/lista.js`), la ruta del hash (`src/ruta.js`), la política de interacción de la UI (`src/interaccion.js`: a dónde va el foco y qué hace una edición en curso), el módulo de la Calculadora (`src/calculadora.js`: secuencia de teclas ⇒ texto en pantalla) y su teclado físico (`src/teclado-calculadora.js`: evento de teclado ⇒ tecla de la Calculadora). Los adapters DOM (`src/ui.js` y `src/ui-calculadora.js`) se prueban a mano con la checklist de abajo (ver [ADR 0001](docs/adr/0001-politica-de-ui-pura-sin-dom-en-tests.md)).

## Pruebas manuales

Para cada PR que toque `src/ui.js` o `src/ui-calculadora.js`, en el navegador y sólo con teclado:

- [ ] Alternar una **Tarea** con Espacio: el foco queda en su checkbox; con el **Filtro** Pendientes, pasa a la siguiente visible (o la anterior, o el campo de nueva **Tarea**).
- [ ] Borrar una **Tarea** (primera, del medio, última, única): el foco va a la siguiente, si no a la anterior, si no al campo de nueva **Tarea**.
- [ ] Editar (Enter o F2 sobre el texto) y confirmar con Enter: se guarda y el foco queda en el texto de la **Tarea**. Editar a vacío la borra.
- [ ] Editar y apretar Escape: se restaura el texto y el foco queda en el texto de la **Tarea**.
- [ ] Editar y salir con Tab (blur): se guarda una sola vez.
- [ ] Con una edición abierta, cambiar de **Filtro** (atrás/adelante o el enlace): la edición se guarda y el foco no va al título.
- [ ] Con una edición abierta, cambiar de **Vista**: la edición se guarda y el foco va al título de la nueva **Vista**.
- [ ] Con una edición abierta, abrir la edición de otra **Tarea** (doble clic): la anterior se guarda primero.
- [ ] Elegir "Calculadora" en el **Menú** (está entre Tareas y Acerca de): la URL pasa a `#/calculadora`, el enlace queda con `aria-current="page"`, el título del documento es "Calculadora — Tareas" y el foco va al título de la **Vista**. Recargar mantiene la **Vista**; atrás y adelante funcionan.
- [ ] Con Tab y Enter/Espacio sobre los botones de la **Calculadora**, hacer `2 + 3 × 4 =`: la pantalla muestra 20 y el lector de pantalla lo anuncia (región `aria-live`). Los botones se leen con su label ("dividir", "borrar todo", "borrar último", "punto decimal", …).
- [ ] Dividir por cero: la pantalla muestra "Error"; sólo C la vuelve a 0.
- [ ] Hacer una cuenta, ir a Tareas y volver a la **Calculadora**: la pantalla sigue igual. Recargar la vuelve a 0.
- [ ] En la **Calculadora**, con el foco en el título (recién llegado por el **Menú**), teclear `12.5*2-1=`: la pantalla muestra 24; `9/3` y Enter muestra 3. Backspace borra el último dígito y Escape vuelve a 0. `/` no abre la búsqueda rápida del navegador.
- [ ] En la **Calculadora**, poner el foco en el botón 7 con Tab y apretar Enter: ingresa un solo 7 (no da el resultado). Enter sobre un enlace del **Menú** sólo cambia de **Vista**.
- [ ] Ctrl/Cmd + `+`, `-` o `0` siguen haciendo zoom en la **Calculadora**, sin tocar la pantalla.
- [ ] En Tareas, escribir `1+2=` y usar Backspace/Escape en el campo de nueva **Tarea**: se escribe normal y la **Calculadora** no cambia.

## Estructura

- `index.html`, `styles.css` — página y estilos.
- `src/lista.js` — módulo de la Lista: funciones puras, sin DOM.
- `src/ruta.js` — traduce el hash a la Vista activa y su Filtro, y da el título de cada Vista: funciones puras, sin DOM.
- `src/interaccion.js` — política de interacción de la UI (destino del foco, sesión de edición, foco de Vista): funciones puras, sin DOM.
- `src/calculadora.js` — módulo de la Calculadora: máquina de estados `pulsar(estado, tecla)` y `textoEnPantalla(estado)`, funciones puras, sin DOM.
- `src/teclado-calculadora.js` — traduce una tecla física a una tecla de la Calculadora (o ninguna) según la Vista activa, los modificadores y el foco: función pura, sin DOM.
- `src/ui-calculadora.js` — adapter DOM de la Vista Calculadora: guarda su estado en memoria, traduce los botones y el teclado físico a teclas y dibuja la pantalla.
- `src/almacen.js` — adaptador de `localStorage` (clave `todoapp.lista`).
- `src/ui.js` — render de la Vista activa y de la Lista (según el Filtro del hash) y eventos del DOM: adapter que despacha acciones y aplica las decisiones de `src/interaccion.js`.
- `src/app.js` — arranque: carga, aplica acciones, guarda y redibuja; monta la Calculadora.
- `test/` — tests con `node --test`.
