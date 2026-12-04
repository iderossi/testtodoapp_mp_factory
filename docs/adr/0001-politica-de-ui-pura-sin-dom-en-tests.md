# La interacción de la UI se testea como política pura, sin DOM en Node

Las decisiones de interacción de la **Vista** Tareas (a dónde va el foco después de una acción y qué hace una edición en curso ante Enter, Escape, blur o un cambio de hash) viven en un módulo puro, testeado con `node --test`. `ui.js` queda como un adapter fino sobre el DOM, que se prueba a mano. Lo elegimos para cubrir con tests los bugs de foco y edición que ya tuvimos sin sumar dependencias: el proyecto sigue sin `package.json` ni `npm install`.

## Considered Options

- **Testear `montarUI` con un DOM liviano en Node (`happy-dom` o `jsdom`).** Cubre también los listeners reales, pero suma `package.json` y `npm install`, y la semántica de foco y blur de esos DOM no es fiel al navegador. Descartada.

## Consequences

- El cableado entre eventos reales y la política (qué listener llama a qué) no tiene tests automáticos. Un cambio ahí se prueba a mano en el navegador.
- Si alguna vez se suma un DOM de test o tests e2e, este ADR se reemplaza.
