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

// Monta la UI sobre el documento y devuelve `{ render }`.
export function montarUI(documento, despachar) {
  const formulario = documento.querySelector("#form-nueva-tarea");
  const campoNueva = documento.querySelector("#nueva-tarea");
  const listaTareas = documento.querySelector("#lista-tareas");

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    despachar({ tipo: "agregar", texto: campoNueva.value });
    campoNueva.value = "";
  });

  function render(lista) {
    listaTareas.replaceChildren(
      ...lista.map((tarea) => crearItem(documento, tarea, despachar)),
    );
  }

  return { render };
}

// Crea el <li> de una Tarea.
function crearItem(documento, tarea, despachar) {
  const item = documento.createElement("li");
  item.className = "tarea";
  item.dataset.id = tarea.id;
  item.classList.toggle("completada", tarea.completada);

  const texto = documento.createElement("span");
  texto.className = "texto-tarea";
  texto.textContent = tarea.texto;

  item.append(texto);
  return item;
}
