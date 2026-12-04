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
//
// El Filtro es estado de vista: vive en el hash de la URL (no se guarda en
// localStorage). render lo lee en cada llamada y se vuelve a llamar ante
// `hashchange`, así recargar, atrás y adelante lo respetan.

import {
  contarPendientes,
  textoContador,
  filtrar,
  filtroDesdeHash,
} from "./lista.js";

// Monta la UI sobre el documento y devuelve `{ render }`.
export function montarUI(documento, despachar) {
  const ventana = documento.defaultView;
  const formulario = documento.querySelector("#form-nueva-tarea");
  const campoNueva = documento.querySelector("#nueva-tarea");
  const listaTareas = documento.querySelector("#lista-tareas");
  const pie = documento.querySelector("#pie");
  const marcarTodas = documento.querySelector("#marcar-todas");
  const contador = documento.querySelector("#contador");
  const enlacesFiltro = [...documento.querySelectorAll("[data-filtro]")];
  const botonBorrarCompletadas = documento.querySelector("#borrar-completadas");

  // Última Lista dibujada, para redibujar cuando cambia el Filtro.
  let ultimaLista = [];

  marcarTodas.addEventListener("change", () => {
    despachar({ tipo: "marcarTodas" });
  });

  botonBorrarCompletadas.addEventListener("click", () => {
    despachar({ tipo: "borrarCompletadas" });
    // El botón queda oculto: llevar el foco al campo de nueva Tarea.
    campoNueva.focus();
  });

  ventana.addEventListener("hashchange", () => render(ultimaLista));

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    despachar({ tipo: "agregar", texto: campoNueva.value });
    campoNueva.value = "";
  });

  // Muestra sólo las Tareas del Filtro activo; el pie (contador, marcar
  // todas, borrar completadas) opera siempre sobre la Lista completa.
  function render(lista) {
    ultimaLista = lista;
    const filtro = filtroDesdeHash(ventana.location.hash);
    listaTareas.replaceChildren(
      ...filtrar(lista, filtro).map((tarea) =>
        crearItem(documento, tarea, despachar),
      ),
    );
    renderPie(lista, filtro);
  }

  // Todo el pie (contador, marcar todas, Filtros) se oculta con la Lista vacía.
  function renderPie(lista, filtro) {
    const pendientes = contarPendientes(lista);
    pie.hidden = lista.length === 0;
    marcarTodas.checked = lista.length > 0 && pendientes === 0;
    contador.textContent = textoContador(pendientes);
    for (const enlace of enlacesFiltro) {
      if (enlace.dataset.filtro === filtro) {
        enlace.setAttribute("aria-current", "page");
      } else {
        enlace.removeAttribute("aria-current");
      }
    }
    botonBorrarCompletadas.hidden = pendientes === lista.length;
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
  // Enfocable para poder iniciar la edición con teclado (Enter o F2).
  texto.tabIndex = 0;
  texto.title = "Doble clic, Enter o F2 para editar";
  const editar = () => entrarEnEdicion(documento, item, texto, tarea, despachar);
  texto.addEventListener("dblclick", editar);
  texto.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === "F2") {
      evento.preventDefault();
      editar();
    }
  });

  const borrar = documento.createElement("button");
  borrar.type = "button";
  borrar.className = "borrar-tarea";
  borrar.textContent = "×";
  borrar.setAttribute("aria-label", `Borrar tarea: ${tarea.texto}`);
  borrar.addEventListener("click", () => {
    despachar({ tipo: "borrar", id: tarea.id });
  });

  item.append(casilla, texto, borrar);
  return item;
}

// Reemplaza el texto de la Tarea por un campo de edición con el foco.
// Enter o blur guardan (vacío ⇒ se borra); Escape cancela y restaura.
function entrarEnEdicion(documento, item, texto, tarea, despachar) {
  const campo = documento.createElement("input");
  campo.type = "text";
  campo.className = "editar-tarea";
  campo.value = tarea.texto;
  campo.setAttribute("aria-label", `Editar tarea: ${tarea.texto}`);

  // Evita que el blur que sigue a Enter/Escape (o al redibujar) actúe otra vez.
  let terminado = false;

  function guardar() {
    if (terminado) return;
    terminado = true;
    despachar({ tipo: "editar", id: tarea.id, texto: campo.value });
    // Si la acción no redibujó la Lista, salir igual del modo edición.
    if (campo.isConnected) salir();
    enfocarTarea(documento, tarea.id);
  }

  function cancelar() {
    if (terminado) return;
    terminado = true;
    salir();
    texto.focus();
  }

  function salir() {
    item.classList.remove("editando");
    campo.replaceWith(texto);
  }

  campo.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") {
      evento.preventDefault();
      guardar();
    } else if (evento.key === "Escape") {
      evento.preventDefault();
      cancelar();
    }
  });
  campo.addEventListener("blur", guardar);

  item.classList.add("editando");
  texto.replaceWith(campo);
  campo.focus();
  campo.setSelectionRange(campo.value.length, campo.value.length);
}

// Devuelve el foco al texto de la Tarea tras redibujar, si sigue existiendo.
function enfocarTarea(documento, id) {
  const item = [...documento.querySelectorAll("li.tarea")].find(
    (li) => li.dataset.id === id,
  );
  item?.querySelector(".texto-tarea")?.focus();
}
