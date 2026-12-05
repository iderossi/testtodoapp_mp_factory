# testtodoapp_mp_factory

Todo app de una sola página hecha con HTML, CSS y JavaScript vanilla (ES modules), sin dependencias ni paso de build. La **Lista** de **Tareas** se guarda en el `localStorage` del navegador. Vocabulario: [`GLOSSARY.md`](GLOSSARY.md).

## Qué hace

- **Menú** con cuatro **Vistas**: Tareas (`#/`), Calculadora (`#/calculadora`), Pomodoro (`#/pomodoro`) y Acerca de (`#/acerca-de`). Se navega con Tab y Enter; al cambiar de **Vista** el foco va a su título y cambia el título del documento.
- Agregar **Tareas**, marcarlas como **Completadas** (una o todas), editarlas y borrarlas.
- Contador de **Tareas** **Pendientes**.
- **Filtro** de las **Tareas** (Todas, Pendientes, Completadas) guardado en el hash de la URL (`#/`, `#/pendientes`, `#/completadas`): sobrevive a recargar y responde a atrás/adelante. Un hash desconocido equivale a "todas".
- Botón "Borrar completadas", visible sólo si hay alguna **Tarea** **Completada**.
- **Calculadora** de bolsillo con botones (dígitos, punto, + − × ÷, =, C y ⌫): cada operación se resuelve al ingresar el siguiente operador, sin precedencia (`2 + 3 × 4` = 20). Entrada de hasta 12 dígitos, resultado redondeado a 12 cifras significativas (notación exponencial si no entra) y "Error" al dividir por cero, del que sólo sale C. El estado se mantiene al cambiar de **Vista**, pero no se guarda al recargar.
  Casos borde: un resultado demasiado grande (overflow) también da "Error"; ⌫ sólo borra el número que se está ingresando, nunca un resultado; y `2 + =` descarta el operador y muestra 2.
- Teclado físico en la **Calculadora** (sólo con esa **Vista** activa): dígitos y `.`, `+ - * /` como operadores, Enter o `=` para el resultado, Escape para C y Backspace para ⌫. Las teclas con Ctrl, Meta o Alt quedan para los atajos del navegador, y Enter sobre un botón o enlace con foco hace sólo su acción nativa (el botón 7 con foco + Enter ingresa 7, no da el resultado).
- Reloj **Pomodoro**: **Pomodoro** de 25 minutos, **Descanso** corto de 5 y, después del 4.º **Pomodoro**, un **Descanso** largo de 15 que cierra el **Ciclo** y vuelve al **Pomodoro** 1. Muestra el tiempo restante (`mm:ss`), el tipo de intervalo y "Pomodoro N de 4", con botones para iniciar o pausar, reiniciar (vuelve el intervalo a su duración completa, pausado) y saltar al siguiente intervalo (pausado). Al terminar un intervalo, el siguiente queda listo y pausado. El reloj sigue corriendo al cambiar de **Vista**, pero no se guarda: al recargar vuelve al **Pomodoro** 1, pausado, en 25:00.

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

Los tests (`test/*.test.js`) cubren el módulo de la Lista (`src/lista.js`), la ruta del hash (`src/ruta.js`), la política de interacción de la UI (`src/interaccion.js`: a dónde va el foco y qué hace una edición en curso), el módulo de la Calculadora (`src/calculadora.js`: secuencia de teclas ⇒ texto en el visor) y su teclado físico (`src/teclado-calculadora.js`: evento de teclado ⇒ tecla de la Calculadora) y el reloj del Pomodoro (`src/pomodoro.js`: operaciones con la hora inyectada ⇒ tiempo, tipo e indicador, y qué hacer si el intervalo terminó entre dos ticks, y el texto del aviso de fin y del título del documento). Los adapters DOM (`src/ui.js`, `src/ui-calculadora.js` y `src/ui-pomodoro.js`) se prueban a mano con la checklist de abajo (ver [ADR 0001](docs/adr/0001-politica-de-ui-pura-sin-dom-en-tests.md)).

## Pruebas manuales

Para cada PR que toque `src/ui.js`, `src/ui-calculadora.js` o `src/ui-pomodoro.js`, en el navegador y sólo con teclado:

- [ ] Alternar una **Tarea** con Espacio: el foco queda en su checkbox; con el **Filtro** Pendientes, pasa a la siguiente visible (o la anterior, o el campo de nueva **Tarea**).
- [ ] Borrar una **Tarea** (primera, del medio, última, única): el foco va a la siguiente, si no a la anterior, si no al campo de nueva **Tarea**.
- [ ] Editar (Enter o F2 sobre el texto) y confirmar con Enter: se guarda y el foco queda en el texto de la **Tarea**. Editar a vacío la borra.
- [ ] Editar y apretar Escape: se restaura el texto y el foco queda en el texto de la **Tarea**.
- [ ] Editar y salir con Tab (blur): se guarda una sola vez.
- [ ] Con una edición abierta, cambiar de **Filtro** (atrás/adelante o el enlace): la edición se guarda y el foco no va al título.
- [ ] Con una edición abierta, cambiar de **Vista**: la edición se guarda y el foco va al título de la nueva **Vista**.
- [ ] Con una edición abierta, abrir la edición de otra **Tarea** (doble clic): la anterior se guarda primero.
- [ ] Elegir "Calculadora" en el **Menú** (está entre Tareas y Acerca de): la URL pasa a `#/calculadora`, el enlace queda con `aria-current="page"`, el título del documento es "Calculadora — Tareas" y el foco va al título de la **Vista**. Recargar mantiene la **Vista**; atrás y adelante funcionan.
- [ ] Con Tab y Enter/Espacio sobre los botones de la **Calculadora**, hacer `2 + 3 × 4 =`: el visor muestra 20 y el lector de pantalla lo anuncia (región `aria-live`). Los botones se leen con su label ("dividir", "borrar todo", "borrar último", "punto decimal", …).
- [ ] Dividir por cero: el visor muestra "Error"; sólo C lo vuelve a 0.
- [ ] Hacer una cuenta, ir a Tareas y volver a la **Calculadora**: el visor sigue igual. Recargar lo vuelve a 0.
- [ ] En la **Calculadora**, con el foco en el título (recién llegado por el **Menú**), teclear `12.5*2-1=`: el visor muestra 24; `9/3` y Enter muestra 3. Backspace borra el último dígito y Escape vuelve a 0. `/` no abre la búsqueda rápida del navegador.
- [ ] En la **Calculadora**, poner el foco en el botón 7 con Tab y apretar Enter: ingresa un solo 7 (no da el resultado). Enter sobre un enlace del **Menú** sólo cambia de **Vista**.
- [ ] Ctrl/Cmd + `+`, `-` o `0` siguen haciendo zoom en la **Calculadora**, sin tocar el visor.
- [ ] En Tareas, escribir `1+2=` y usar Backspace/Escape en el campo de nueva **Tarea**: se escribe normal y la **Calculadora** no cambia.
- [ ] Elegir "Pomodoro" en el **Menú** (está entre Calculadora y Acerca de): la URL pasa a `#/pomodoro`, el enlace queda con `aria-current="page"`, el título del documento es "Pomodoro — Tareas" y el foco va al título de la **Vista**. Atrás y adelante funcionan.
- [ ] Al entrar (o recargar) se ve "Pomodoro", `25:00`, "Pomodoro 1 de 4" y el botón "Iniciar".
- [ ] Con Tab y Enter/Espacio: "Iniciar" arranca el reloj y el botón pasa a "Pausar"; "Pausar" lo detiene y al reanudar sigue desde el mismo tiempo. Los botones se leen con su label ("Reiniciar el intervalo", "Saltar al siguiente intervalo").
- [ ] "Reiniciar" con el reloj corriendo: vuelve a la duración completa del intervalo y queda pausado.
- [ ] "Saltar" recorre el **Ciclo**: Descanso corto `05:00` (Pomodoro 1 de 4), Pomodoro 2, …, tras el Pomodoro 4 un Descanso largo `15:00`, y luego Pomodoro 1. Cada intervalo queda pausado.
- [ ] Iniciar un **Pomodoro**, ir a Tareas unos segundos y volver: el tiempo siguió bajando. Recargar lo vuelve a Pomodoro 1, pausado, `25:00`.
- [ ] Iniciar un Descanso corto y esperar a que llegue a `00:00`: pasa al siguiente **Pomodoro**, pausado en `25:00`.
- [ ] Iniciar un Descanso corto y apretar "Pausar" justo cuando llega a `00:00` (o con la pestaña en segundo plano, cuando los ticks se atrasan): el siguiente **Pomodoro** queda pausado en `25:00`, no arranca.
- [ ] Al terminar un intervalo suena un beep corto y el lector de pantalla anuncia el fin (por ejemplo, "Terminó el Descanso corto: Pomodoro listo"). También pasa si al terminar está activa otra **Vista** (Tareas, Calculadora, Acerca de).
- [ ] Mientras el reloj corre, el título de la pestaña muestra el tiempo restante y el tipo (por ejemplo, `12:34 · Pomodoro`), también al cambiar de **Vista**. Al pausar, reiniciar o saltar vuelve a "Pomodoro — Tareas"; si el intervalo termina con otra **Vista** activa, vuelve al título de esa **Vista** (por ejemplo, "Tareas").
- [ ] Recargar y, sin tocar nada más, dejar que el navegador bloquee el audio (por ejemplo, con la reproducción automática bloqueada en la configuración del sitio) y completar un intervalo: no hay errores en la consola y el anuncio igual ocurre.

## Estructura

- `index.html`, `styles.css` — página y estilos.
- `src/lista.js` — módulo de la Lista: funciones puras, sin DOM.
- `src/ruta.js` — traduce el hash a la Vista activa y su Filtro, y da el título de cada Vista: funciones puras, sin DOM.
- `src/interaccion.js` — política de interacción de la UI (destino del foco, sesión de edición, foco de Vista): funciones puras, sin DOM.
- `src/calculadora.js` — módulo de la Calculadora: máquina de estados `pulsar(estado, tecla)` y `textoEnVisor(estado)`, funciones puras, sin DOM.
- `src/teclado-calculadora.js` — traduce una tecla física a una tecla de la Calculadora (o ninguna) según la Vista activa, los modificadores y el foco: función pura, sin DOM.
- `src/ui-calculadora.js` — adapter DOM de la Vista Calculadora: guarda su estado en memoria, traduce los botones y el teclado físico a teclas y dibuja el visor.
- `src/pomodoro.js` — módulo del Pomodoro: máquina de estados con la hora inyectada (`iniciar`, `pausar`, `alternar`, `reiniciar`, `saltar`, `avanzar`, `operar` y `leer`) y textos del aviso (`textoDelAnuncio`, `textoDelAviso`, `tituloDelDocumento`), funciones puras, sin DOM ni timers. `operar` avanza antes de cada operación: si el intervalo terminó entre dos ticks, descarta la operación y deja el siguiente listo y pausado.
- `src/ui-pomodoro.js` — adapter DOM de la Vista Pomodoro: guarda su estado en memoria, traduce los botones a operaciones (con `operar`), avanza con un tick cada 250 ms, dibuja el reloj y avisa el fin de cada intervalo (beep con Web Audio, anuncio `aria-live` y tiempo restante en el título del documento).
- `src/almacen.js` — adaptador de `localStorage` (clave `todoapp.lista`).
- `src/ui.js` — render de la Vista activa y de la Lista (según el Filtro del hash) y eventos del DOM: adapter que despacha acciones y aplica las decisiones de `src/interaccion.js`.
- `src/app.js` — arranque: carga, aplica acciones, guarda y redibuja; monta la Calculadora y el Pomodoro.
- `test/` — tests con `node --test`.
