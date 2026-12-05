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
// para la Vista activa (Tareas, Calculadora, Pomodoro o Acerca de), que
// también sale del hash. El contenido de la Calculadora lo maneja
// ui-calculadora.js y el del Pomodoro, ui-pomodoro.js.

import { contarPendientes, textoContador, filtrar } from "./lista.js";
import {
  VISTA_CALCULADORA,
  VISTA_POMODORO,
  rutaDesdeHash,
  tituloDeVista,
} from "./ruta.js";
import {
  destinoDelFoco,
  enfocarTituloDeVista,
  SIN_EDICION,
  siguienteSesion,
} from "./interaccion.js";

// Monta la UI sobre el documento y devuelve `{ render }`. `titulo(vista)`
// da el título del documento con esa Vista activa; por defecto el de la
// Vista, pero app.js pasa el del Pomodoro, que muestra el reloj si corre.
export function montarUI(documento, despachar, titulo = tituloDeVista) {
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
    [VISTA_CALCULADORA]: documento.querySelector("#vista-calculadora"),
    [VISTA_POMODORO]: documento.querySelector("#vista-pomodoro"),
    "acerca-de": documento.querySelector("#vista-acerca-de"),
  };

  // Última Lista dibujada, para redibujar cuando cambia el Filtro.
  let ultimaLista = [];
  // Vista dibujada en el último render; null antes del primero.
  let vistaActual = null;
  // Sesión de edición (ver interaccion.js): qué Tarea se está editando.
  let sesion = SIN_EDICION;
  // Texto de la Tarea (<span>) que reemplaza cada campo de edición abierto,
  // para restaurarlo al cerrar la edición.
  const etiquetaDeCampo = new WeakMap();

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
    enviarASesion({ tipo: "cambioDeHash", texto: campoDeEdicion()?.value });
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
    documento.title = titulo(vista);
    const enfocarTitulo = enfocarTituloDeVista(vistaActual, vista);
    vistaActual = vista;
    if (enfocarTitulo) vistas[vista].querySelector("h1").focus();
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
  // el foco en el control `selector` de la Tarea que decide `destinoDelFoco`
  // o, si no hay ninguna, en el campo de nueva Tarea.
  function despacharEnTarea(accion, selector) {
    const visiblesAntes = idsVisibles();
    despachar(accion);
    const destino = destinoDelFoco({
      visiblesAntes,
      visiblesDespues: idsVisibles(),
      afectada: accion.id,
    });
    (liDeTarea(destino)?.querySelector(selector) ?? campoNueva).focus();
  }

  // Ids de las Tareas dibujadas, en orden.
  function idsVisibles() {
    return [...ulTareas.children].map((li) => li.dataset.id);
  }

  // <li> dibujado de la Tarea `id` en la Lista actual (undefined si no está).
  function liDeTarea(id) {
    return [...ulTareas.children].find((li) => li.dataset.id === id);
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
    const editar = () => entrarEnEdicion(tarea.id);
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

  // Pasa un evento a la sesión de edición y aplica su efecto. La sesión se
  // actualiza antes de aplicar el efecto, así el blur que dispara el
  // replaceWith (o el redibujo) ya no tiene efecto.
  function enviarASesion(evento) {
    const paso = siguienteSesion(sesion, evento);
    sesion = paso.estado;
    const { efecto } = paso;
    if (efecto.tipo === "guardar") {
      // Vacío ⇒ la Lista borra la Tarea; el foco sigue a destinoDelFoco.
      cerrarCampo(efecto.id);
      despacharEnTarea(
        { tipo: "editar", id: efecto.id, texto: efecto.texto },
        ".texto-tarea",
      );
    } else if (efecto.tipo === "cancelar") {
      cerrarCampo(efecto.id)?.focus();
    }
  }

  // Campo de edición abierto, si hay alguno.
  function campoDeEdicion() {
    return ulTareas.querySelector(".editar-tarea");
  }

  // Vuelve a poner el texto de la Tarea `id` en lugar de su campo de
  // edición y lo devuelve (undefined si el campo ya no está).
  function cerrarCampo(id) {
    const li = liDeTarea(id);
    const campo = li?.querySelector(".editar-tarea");
    if (!campo) return undefined;
    const etiquetaTexto = etiquetaDeCampo.get(campo);
    li.classList.remove("editando");
    campo.replaceWith(etiquetaTexto);
    return etiquetaTexto;
  }

  // Reemplaza el texto de la Tarea por un campo de edición con el foco.
  // Enter o blur guardan (vacío ⇒ se borra); Escape cancela y restaura.
  // Si había otra edición abierta, la sesión la guarda primero; como eso
  // puede redibujar la Lista, el campo se abre en la etiqueta de la Tarea
  // `id` de la Lista actual, con su texto actual. Si la Tarea ya no está
  // dibujada no se abre nada: la sesión queda sin campo en pantalla y el
  // próximo evento la cierra sin efecto (ver interaccion.js).
  function entrarEnEdicion(id) {
    enviarASesion({ tipo: "abrir", id, texto: campoDeEdicion()?.value });
    const li = liDeTarea(id);
    const etiquetaTexto = li?.querySelector(".texto-tarea");
    if (!etiquetaTexto) return;
    const texto = etiquetaTexto.textContent;

    const campo = documento.createElement("input");
    campo.type = "text";
    campo.className = "editar-tarea";
    campo.value = texto;
    campo.setAttribute("aria-label", `Editar tarea: ${texto}`);
    etiquetaDeCampo.set(campo, etiquetaTexto);

    campo.addEventListener("keydown", (evento) => {
      if (evento.key === "Enter") {
        evento.preventDefault();
        enviarASesion({ tipo: "enter", id, texto: campo.value });
      } else if (evento.key === "Escape") {
        evento.preventDefault();
        enviarASesion({ tipo: "escape", id });
      }
    });
    campo.addEventListener("blur", () => {
      enviarASesion({ tipo: "blur", id, texto: campo.value });
    });

    li.classList.add("editando");
    etiquetaTexto.replaceWith(campo);
    campo.focus();
    campo.setSelectionRange(campo.value.length, campo.value.length);
  }

  return { render };
}
