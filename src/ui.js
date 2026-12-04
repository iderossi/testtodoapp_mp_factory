// UI: dibuja la Lista en el DOM y traduce eventos en acciones.
//
// La UI no modifica la Lista: sólo llama a `despachar(accion)`, donde
// `accion` es un objeto `{ tipo, ...datos }`. app.js aplica la función pura
// correspondiente (registrada en su `ACCIONES`), guarda y vuelve a llamar a
// `render(lista)`, que redibuja todo desde cero.
//
// El Filtro es estado de la URL: vive en el hash (no se guarda en
// localStorage). render lo lee en cada llamada y se vuelve a llamar ante
// `hashchange`, así recargar, atrás y adelante lo respetan. Lo mismo vale
// para la Vista activa (Tareas o Acerca de), que también sale del hash.

import { contarPendientes, textoContador, filtrar } from "./lista.js";
import { rutaDesdeHash, tituloDeVista } from "./ruta.js";

// Monta la UI sobre el documento y devuelve `{ render }`.
export function montarUI(documento, despachar) {
  const ventana = documento.defaultView;
  const formulario = documento.querySelector("#form-nueva-tarea");
  const campoNueva = documento.querySelector("#nueva-tarea");
  const ulTareas = documento.querySelector("#lista-tareas");
  const pie = documento.querySelector("#pie");
  const casillaMarcarTodas = documento.querySelector("#marcar-todas");
  const etiquetaMarcarTodas = documento.querySelector("#texto-marcar-todas");
  const contador = documento.querySelector("#contador");
  const enlacesFiltro = [...documento.querySelectorAll("[data-filtro]")];
  const botonBorrarCompletadas = documento.querySelector("#borrar-completadas");
  const enlacesMenu = [...documento.querySelectorAll(".menu [data-vista]")];
  const vistas = {
    tareas: documento.querySelector("#vista-tareas"),
    "acerca-de": documento.querySelector("#vista-acerca-de"),
  };

  // Última Lista dibujada, para redibujar cuando cambia el Filtro.
  let ultimaLista = [];
  // Vista dibujada en el último render; null antes del primero.
  let vistaActual = null;
  // Si hay una Tarea en edición, la función que guarda esa edición.
  let guardarEdicionEnCurso = null;

  casillaMarcarTodas.addEventListener("change", () => {
    despachar({ tipo: "marcarTodas" });
  });

  botonBorrarCompletadas.addEventListener("click", () => {
    despachar({ tipo: "borrarCompletadas" });
    // El botón queda oculto: llevar el foco al campo de nueva Tarea.
    campoNueva.focus();
  });

  ventana.addEventListener("hashchange", () => {
    // Atrás/adelante con una edición abierta: guardarla antes de redibujar,
    // como harían Enter o blur, para no perder el texto.
    guardarEdicionEnCurso?.();
    render(ultimaLista);
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    despachar({ tipo: "agregar", texto: campoNueva.value });
    campoNueva.value = "";
  });

  // Muestra la Vista activa y, en Tareas, sólo las Tareas del Filtro activo;
  // el pie (contador, marcar todas, borrar completadas) opera siempre sobre
  // la Lista completa.
  function render(lista) {
    ultimaLista = lista;
    const { vista, filtro } = rutaDesdeHash(ventana.location.hash);
    renderVista(vista);
    ulTareas.replaceChildren(...filtrar(lista, filtro).map(crearElementoTarea));
    renderPie(lista, filtro);
  }

  // Muestra sólo la Vista activa, la marca en el Menú y pone su título.
  // Al cambiar de Vista (no en la carga inicial ni al cambiar sólo de
  // Filtro) lleva el foco a su <h1> para que se anuncie.
  function renderVista(vista) {
    for (const [nombre, elemento] of Object.entries(vistas)) {
      elemento.hidden = nombre !== vista;
    }
    marcarActivo(
      enlacesMenu,
      (enlace) => enlace.dataset.vista === vista,
      "page",
    );
    documento.title = tituloDeVista(vista);
    const cambioDeVista = vistaActual !== null && vistaActual !== vista;
    vistaActual = vista;
    if (cambioDeVista) vistas[vista].querySelector("h1").focus();
  }

  // Todo el pie (contador, marcar todas, Filtros) se oculta con la Lista vacía.
  function renderPie(lista, filtro) {
    const pendientes = contarPendientes(lista);
    const todasCompletadas = lista.length > 0 && pendientes === 0;
    pie.hidden = lista.length === 0;
    casillaMarcarTodas.checked = todasCompletadas;
    etiquetaMarcarTodas.textContent = todasCompletadas
      ? "Marcar todas como pendientes"
      : "Marcar todas como completadas";
    contador.textContent = textoContador(pendientes);
    marcarActivo(
      enlacesFiltro,
      (enlace) => enlace.dataset.filtro === filtro,
      "true",
    );
    botonBorrarCompletadas.hidden = pendientes === lista.length;
  }

  // Pone `aria-current` con `valor` sólo en el enlace activo: "page" para
  // la Vista del Menú y "true" para el Filtro, así hay una sola "page".
  function marcarActivo(enlaces, esActivo, valor) {
    for (const enlace of enlaces) {
      if (esActivo(enlace)) {
        enlace.setAttribute("aria-current", valor);
      } else {
        enlace.removeAttribute("aria-current");
      }
    }
  }

  // Despacha una acción sobre la Tarea `accion.id` y, tras redibujar, deja
  // el foco en el control `selector` de esa Tarea si sigue visible; si no
  // (se borró o el Filtro activo la oculta), en el de la Tarea visible
  // siguiente o, si no hay, la anterior; si no queda ninguna, en el campo
  // de nueva Tarea.
  function despacharEnTarea(accion, selector) {
    const idsAntes = [...ulTareas.children].map((li) => li.dataset.id);
    const posicion = idsAntes.indexOf(accion.id);
    despachar(accion);
    const candidatos = [
      accion.id,
      ...idsAntes.slice(posicion + 1),
      ...idsAntes.slice(0, Math.max(posicion, 0)).reverse(),
    ];
    const visibles = new Map(
      [...ulTareas.children].map((li) => [li.dataset.id, li]),
    );
    const destino = candidatos.map((id) => visibles.get(id)).find(Boolean);
    (destino?.querySelector(selector) ?? campoNueva).focus();
  }

  // Crea el <li> de una Tarea.
  function crearElementoTarea(tarea) {
    const li = documento.createElement("li");
    li.className = "tarea";
    li.dataset.id = tarea.id;
    li.classList.toggle("completada", tarea.completada);

    const casilla = documento.createElement("input");
    casilla.type = "checkbox";
    casilla.className = "alternar";
    casilla.checked = tarea.completada;
    casilla.setAttribute("aria-label", `Completar tarea: ${tarea.texto}`);
    casilla.addEventListener("change", () => {
      despacharEnTarea({ tipo: "alternar", id: tarea.id }, ".alternar");
    });

    const etiquetaTexto = documento.createElement("span");
    etiquetaTexto.className = "texto-tarea";
    etiquetaTexto.textContent = tarea.texto;
    // Enfocable para poder iniciar la edición con teclado (Enter o F2).
    etiquetaTexto.tabIndex = 0;
    etiquetaTexto.title = "Doble clic, Enter o F2 para editar";
    const editar = () => entrarEnEdicion(li, etiquetaTexto, tarea);
    etiquetaTexto.addEventListener("dblclick", editar);
    etiquetaTexto.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter" || evento.key === "F2") {
        evento.preventDefault();
        editar();
      }
    });

    const botonBorrar = documento.createElement("button");
    botonBorrar.type = "button";
    botonBorrar.className = "borrar-tarea";
    botonBorrar.textContent = "×";
    botonBorrar.setAttribute("aria-label", `Borrar tarea: ${tarea.texto}`);
    botonBorrar.addEventListener("click", () => {
      despacharEnTarea({ tipo: "borrar", id: tarea.id }, ".borrar-tarea");
    });

    li.append(casilla, etiquetaTexto, botonBorrar);
    return li;
  }

  // Reemplaza el texto de la Tarea por un campo de edición con el foco.
  // Enter o blur guardan (vacío ⇒ se borra); Escape cancela y restaura.
  function entrarEnEdicion(li, etiquetaTexto, tarea) {
    const campo = documento.createElement("input");
    campo.type = "text";
    campo.className = "editar-tarea";
    campo.value = tarea.texto;
    campo.setAttribute("aria-label", `Editar tarea: ${tarea.texto}`);

    // Evita que el blur que sigue a Enter/Escape (o al redibujar) actúe otra vez.
    let terminado = false;

    function guardar() {
      if (terminado) return;
      salir();
      despacharEnTarea(
        { tipo: "editar", id: tarea.id, texto: campo.value },
        ".texto-tarea",
      );
    }

    function cancelar() {
      if (terminado) return;
      salir();
      etiquetaTexto.focus();
    }

    function salir() {
      terminado = true;
      guardarEdicionEnCurso = null;
      li.classList.remove("editando");
      campo.replaceWith(etiquetaTexto);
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

    guardarEdicionEnCurso = guardar;
    li.classList.add("editando");
    etiquetaTexto.replaceWith(campo);
    campo.focus();
    campo.setSelectionRange(campo.value.length, campo.value.length);
  }

  return { render };
}
