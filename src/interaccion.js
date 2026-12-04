// Política de interacción de la Vista Tareas: decisiones puras, sin DOM.
// ui.js aplica el resultado sobre el documento (ver ADR 0001).

// Devuelve el id de la Tarea que debe recibir el foco tras una acción sobre
// la Tarea `afectada`.
export function destinoDelFoco({ visiblesAntes, visiblesDespues, afectada }) {
  const posicion = visiblesAntes.indexOf(afectada);
  const candidatos = [
    afectada,
    ...visiblesAntes.slice(posicion + 1),
    ...visiblesAntes.slice(0, Math.max(posicion, 0)).reverse(),
  ];
  return candidatos.find((id) => visiblesDespues.includes(id)) ?? null;
}
