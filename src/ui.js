// UI: dibuja la Lista en el DOM y traduce eventos en acciones.
//
// La UI no modifica la Lista: sólo llama a `despachar(accion)`, donde
// `accion` es un objeto `{ tipo, ...datos }`. app.js aplica la función pura
// correspondiente, guarda y vuelve a llamar a `render(lista)`, que redibuja
// todo desde cero.
//
// Para extenderla (tickets siguientes):
// - nuevos controles por Tarea ⇒ agregarlos en `crearItem`;
// - controles globales (contador, marcar todas, filtros) ⇒ engancharlos en
//   `montarUI` y actualizarlos en `render`;
// - nuevas acciones ⇒ despacharlas aquí y registrarlas en `ACCIONES` de app.js.

import { contarPendientes, textoContador } from "./lista.js";

// Monta la UI sobre el documento y devuelve `{ render }`.
export function montarUI(documento, despachar) {
  const formulario = documento.querySelector("#form-nueva-tarea");
  const campoNueva = documento.querySelector("#nueva-tarea");
  const listaTareas = documento.querySelector("#lista-tareas");
  const pie = documento.querySelector("#pie");
  const marcarTodas = documento.querySelector("#marcar-todas");
  const contador = documento.querySelector("#contador");

  marcarTodas.addEventListener("change", () => {
    despachar({ tipo: "marcarTodas" });
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    despachar({ tipo: "agregar", texto: campoNueva.value });
    campoNueva.value = "";
  });

  function render(lista) {
    listaTareas.replaceChildren(
      ...lista.map((tarea) => crearItem(documento, tarea, despachar)),
    );
    renderPie(lista);
  }

  // Contador y "marcar todas": ocultos con la Lista vacía.
  function renderPie(lista) {
    const pendientes = contarPendientes(lista);
    pie.hidden = lista.length === 0;
    marcarTodas.checked = lista.length > 0 && pendientes === 0;
    contador.textContent = textoContador(pendientes);
  }

  return { render };
}

// Crea el <li> de una Tarea.
function crearItem(documento, tarea, despachar) {
  const item = documento.createElement("li");
  item.className = "tarea";
  item.dataset.id = tarea.id;
  item.classList.toggle("completada", tarea.completada);

  const casilla = documento.createElement("input");
  casilla.type = "checkbox";
  casilla.className = "alternar";
  casilla.checked = tarea.completada;
  casilla.setAttribute("aria-label", `Completar tarea: ${tarea.texto}`);
  casilla.addEventListener("change", () => {
    despachar({ tipo: "alternar", id: tarea.id });
    // render() redibujó la Lista: devolver el foco a la casilla de esta Tarea.
    documento
      .querySelector(`.tarea[data-id="${CSS.escape(tarea.id)}"] .alternar`)
      ?.focus();
  });

  const texto = documento.createElement("span");
  texto.className = "texto-tarea";
  texto.textContent = tarea.texto;

  item.append(casilla, texto);
  return item;
}
