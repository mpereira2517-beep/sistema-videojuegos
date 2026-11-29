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


/**
 * Actualiza los datos de un videojuego existente conservando su id, fechaAlta,
 * copias y préstamos asociados (RF03).
 */
function actualizarVideojuego(id, datos) {
  if (typeof puedeAdministrar === "function" && !puedeAdministrar()) {
    const mensaje = "No tenés permisos para modificar videojuegos.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const videojuegos = obtenerVideojuegos();
  const indice = videojuegos.findIndex(v => v.id === Number(id));

  if (indice === -1 || videojuegos[indice].activo === false) {
    const mensaje = "No se encontró el videojuego que intentás modificar.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  if (typeof validarVideojuego === "function") {
    const errores = validarVideojuego(datos);
    if (errores && errores.length > 0) {
      const mensaje = Array.isArray(errores) ? errores.join(" ") : String(errores);
      mostrarMensaje(mensaje, "error");
      return { ok: false, mensaje, errores };
    }
  }

  const original = videojuegos[indice];
  videojuegos[indice] = {
    ...original,
    nombre: String(datos.nombre).trim(),
    genero: String(datos.genero).trim(),
    plataforma: String(datos.plataforma).trim(),
    anio: Number(datos.anio),
    estado: String(datos.estado || original.estado || "pendiente").toLowerCase(),
    caratula: datos.caratula || original.caratula,
    id: original.id,
    fechaAlta: original.fechaAlta,
    activo: original.activo !== false
  };

  guardarVideojuegos(videojuegos);

  if (typeof actualizarCatalogo === "function") {
    actualizarCatalogo();
  }

  const mensaje = "Videojuego actualizado correctamente.";
  mostrarMensaje(mensaje, "exito");
  return { ok: true, mensaje, videojuego: videojuegos[indice] };
}


/**
 * Modifica el código único de una copia validando que no se repita
 * en otras copias existentes (sin contarse a sí misma).
 */
function actualizarCopia(id, nuevoCodigo) {
  if (typeof puedeAdministrar === "function" && !puedeAdministrar()) {
    const mensaje = "No tenés permisos para modificar copias.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const copias = obtenerCopias();
  const indice = copias.findIndex(c => c.id === Number(id));

  if (indice === -1 || copias[indice].estado === "baja") {
    const mensaje = "La copia indicada no existe o ya fue dada de baja.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const codigoLimpio = String(nuevoCodigo || "").trim();
  if (!codigoLimpio) {
    const mensaje = "El código de la copia no puede estar vacío.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const otrasCopias = copias.filter(c => c.id !== Number(id));
  if (typeof validarCodigoUnico === "function") {
    const validacion = validarCodigoUnico(codigoLimpio, otrasCopias);
    if (validacion === false || (validacion && validacion.ok === false)) {
      const mensaje = (validacion && validacion.mensaje) || "Ya existe otra copia con ese código.";
      mostrarMensaje(mensaje, "error");
      return { ok: false, mensaje };
    }
  } else if (otrasCopias.some(c => String(c.codigo).toLowerCase() === codigoLimpio.toLowerCase())) {
    const mensaje = "Ya existe otra copia con ese código.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  copias[indice] = {
    ...copias[indice],
    codigo: codigoLimpio
  };

  guardarCopias(copias);

  if (typeof actualizarCatalogo === "function") {
    actualizarCatalogo();
  }

  const mensaje = "Código de copia actualizado correctamente.";
  mostrarMensaje(mensaje, "exito");
  return { ok: true, mensaje, copia: copias[indice] };
}


/**
 * Da de baja lógica una copia individual solo si existe y no tiene préstamo activo (RF04).
 * Conserva el historial de préstamos pasados.
 */
function darDeBajaCopia(copiaId) {
  if (typeof puedeAdministrar === "function" && !puedeAdministrar()) {
    const mensaje = "No tenés permisos para dar de baja copias.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const copias = obtenerCopias();
  const indice = copias.findIndex(c => c.id === Number(copiaId));

  if (indice === -1) {
    const mensaje = "La copia que intentás dar de baja no existe.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  if (copias[indice].estado === "baja") {
    const mensaje = "Esta copia ya se encuentra dada de baja.";
    mostrarMensaje(mensaje, "aviso");
    return { ok: false, mensaje };
  }

  const prestamos = typeof obtenerPrestamos === "function" ? obtenerPrestamos() : [];
  const prestada = typeof tienePrestamoActivo === "function"
    ? tienePrestamoActivo(Number(copiaId), prestamos)
    : prestamos.some(p => p.copiaId === Number(copiaId) && p.fechaDevolucion === null);

  if (prestada || copias[indice].estado === "prestada") {
    const mensaje = "No se puede dar de baja la copia porque tiene un préstamo activo.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  copias[indice] = {
    ...copias[indice],
    estado: "baja"
  };

  guardarCopias(copias);

  if (typeof actualizarCatalogo === "function") {
    actualizarCatalogo();
  }

  const mensaje = "Copia dada de baja correctamente (historial conservado).";
  mostrarMensaje(mensaje, "exito");
  return { ok: true, mensaje };
}

/**
 * Da de baja lógica un videojuego y todas sus copias si ninguna tiene préstamo activo (RF04).
 * Pide confirmación antes de ejecutar y conserva todos los préstamos pasados.
 */
function eliminarVideojuego(id, confirmarAccion = true) {
  if (typeof puedeAdministrar === "function" && !puedeAdministrar()) {
    const mensaje = "No tenés permisos para eliminar videojuegos.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const videojuegos = obtenerVideojuegos();
  const indiceJuego = videojuegos.findIndex(v => v.id === Number(id));

  if (indiceJuego === -1 || videojuegos[indiceJuego].activo === false) {
    const mensaje = "El videojuego que intentás eliminar no existe.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  const juego = videojuegos[indiceJuego];

  if (confirmarAccion) {
    const confirmado = window.confirm(
      `¿Seguro que querés dar de baja "${juego.nombre}" y todas sus copias? El historial de préstamos se conservará.`
    );
    if (!confirmado) {
      const mensaje = "Eliminación cancelada.";
      mostrarMensaje(mensaje, "aviso");
      return { ok: false, mensaje };
    }
  }

  const copias = obtenerCopias();
  const prestamos = typeof obtenerPrestamos === "function" ? obtenerPrestamos() : [];
  const copiasDelJuego = copias.filter(c => c.videojuegoId === juego.id);

  const algunaPrestada = copiasDelJuego.some(copia => {
    const prestamoActivo = typeof tienePrestamoActivo === "function"
      ? tienePrestamoActivo(copia.id, prestamos)
      : prestamos.some(p => p.copiaId === copia.id && p.fechaDevolucion === null);
    return prestamoActivo || copia.estado === "prestada";
  });

  if (algunaPrestada) {
    const mensaje = "No se puede dar de baja el videojuego porque tiene al menos una copia prestada.";
    mostrarMensaje(mensaje, "error");
    return { ok: false, mensaje };
  }

  videojuegos[indiceJuego] = {
    ...juego,
    activo: false
  };

  const copiasActualizadas = copias.map(copia =>
    copia.videojuegoId === juego.id ? { ...copia, estado: "baja" } : copia
  );

  guardarVideojuegos(videojuegos);
  guardarCopias(copiasActualizadas);

  if (typeof actualizarCatalogo === "function") {
    actualizarCatalogo();
  }

  const mensaje = "Videojuego y sus copias dados de baja correctamente.";
  mostrarMensaje(mensaje, "exito");
  return { ok: true, mensaje };
}