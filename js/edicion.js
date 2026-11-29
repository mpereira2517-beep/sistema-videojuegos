/**
 * Módulo de edición y baja lógica de videojuegos y copias (RF03 y RF04).
 * Responsable: Gerónimo Nahuel Mamani
 */

/** Busca un videojuego por su id numérico. Devuelve el objeto o null si no existe. */
function buscarVideojuegoPorId(id) {
  const videojuegos = obtenerVideojuegos();
  const idNumerico = Number(id);
  return videojuegos.find(v => v.id === idNumerico) || null;
}

/** Busca una copia por su id numérico. Devuelve el objeto o null si no existe. */
function buscarCopiaPorId(id) {
  const copias = obtenerCopias();
  const idNumerico = Number(id);
  return copias.find(c => c.id === idNumerico) || null;
}

/**
 * Carga los datos de un videojuego existente en #formulario-videojuego
 * y abre #modal-videojuego. Si no existe o no hay permisos, avisa y no abre.
 */
function cargarFormularioEdicion(id) {
  if (typeof puedeAdministrar === "function" && !puedeAdministrar()) {
    mostrarMensaje("No tenés permisos para editar videojuegos.", "error");
    return false;
  }

  const videojuego = buscarVideojuegoPorId(id);
  if (!videojuego || videojuego.activo === false) {
    mostrarMensaje("El videojuego que intentás editar no existe.", "error");
    return false;
  }

  const formulario = document.getElementById("formulario-videojuego");
  const modal = document.getElementById("modal-videojuego");
  if (!formulario || !modal) {
    mostrarMensaje("No se encontró el formulario de videojuego.", "error");
    return false;
  }

  formulario.dataset.modo = "edicion";
  formulario.dataset.videojuegoId = String(videojuego.id);

  const campoNombre = document.getElementById("campo-nombre");
  const campoGenero = document.getElementById("campo-genero");
  const campoPlataforma = document.getElementById("campo-plataforma");
  const campoAnio = document.getElementById("campo-anio");
  const campoEstado = document.getElementById("campo-estado");
  const vistaPrevia = document.getElementById("vista-previa-caratula");

  if (campoNombre) campoNombre.value = videojuego.nombre || "";
  if (campoGenero) campoGenero.value = videojuego.genero || "";
  if (campoPlataforma) campoPlataforma.value = videojuego.plataforma || "";
  if (campoAnio) campoAnio.value = videojuego.anio || "";
  if (campoEstado) campoEstado.value = (videojuego.estado || "pendiente").toLowerCase();

  if (typeof previsualizarCaratula === "function") {
    previsualizarCaratula(videojuego.caratula || "img/caratula-default.png");
  } else if (vistaPrevia) {
    vistaPrevia.src = videojuego.caratula || "img/caratula-default.png";
  }

  if (typeof abrirModal === "function") {
    abrirModal("modal-videojuego");
  } else if (typeof modal.showModal === "function" && !modal.open) {
    modal.showModal();
  }

  return true;
}