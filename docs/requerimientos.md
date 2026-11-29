# Requerimientos — Sistema de gestión de videojuegos

## 1. Roles del sistema (simulados con fines educativos)
- **Administrador:** Dueño/gestor de la colección. Puede registrar, editar, dar de baja, gestionar usuarios y registrar préstamos y devoluciones.
- **Lector:** Solo consulta el catálogo, la disponibilidad y los reportes; no ve ni ejecuta operaciones administrativas.

## 2. Requisitos Funcionales (RF01 a RF10)
- **RF01 — Registrar videojuegos y copias:** Permite registrar un videojuego con campos obligatorios completos y una o más copias con código único (ej. `VJ-001`), asignando `id` único y `fechaAlta`. (Responsable: Benjamín | Pruebas: CP01, CP02, CP14).
- **RF02 — Consultar, buscar y filtrar el catálogo:** Muestra videojuegos activos en tarjetas con disponibilidad, permite buscar por nombre o código de copia (sin distinguir mayúsculas/minúsculas) y filtrar por género, plataforma y estado. (Responsable: Gerónimo Pereira | Pruebas: CP03, CP13).
- **RF03 — Modificar videojuegos y copias:** Permite editar datos de un videojuego o el código de una copia conservando `id`, `fechaAlta`, copias y préstamos asociados, validando los datos. (Responsable: Gerónimo Mamani | Pruebas: CP04, CP19).
- **RF04 — Dar de baja copias y videojuegos:** Permite la baja lógica de copias y videojuegos solo si no tienen préstamos activos, conservando el historial de préstamos pasados. (Responsable: Gerónimo Mamani | Pruebas: CP05, CP18, CP19).
- **RF05 — Gestionar usuarios ficticios:** Permite registrar usuarios ficticios (nombre y rol) y listarlos, sin usar datos personales reales. (Responsable: Atu | Pruebas: CP20).
- **RF06 — Registrar préstamos:** Registra el préstamo de una copia disponible a un usuario con fecha de inicio y fecha límite (no anterior al inicio), impidiendo más de un préstamo activo por copia. (Responsable: Benjamín | Pruebas: CP06, CP07).
- **RF07 — Registrar devoluciones:** Registra la fecha real de devolución, libera la copia como disponible y rechaza devolver dos veces el mismo préstamo. (Responsable: Gerónimo Mamani | Pruebas: CP08).
- **RF08 — Consultar reportes:** Muestra listados de copias disponibles, copias prestadas y préstamos vencidos (activos con vencimiento anterior a hoy). (Responsable: Gerónimo Pereira | Pruebas: CP10).
- **RF09 — Persistir datos:** Guarda los datos en `LocalStorage` y carga `data/datos-iniciales.json` solo si no hay datos guardados previamente, manejando datos dañados sin romper la app. (Responsable: Mia | Pruebas: CP09, CP17).
- **RF10 — Diferenciar roles:** Cambia entre rol Administrador y Lector mediante selector simulado, ocultando y bloqueando operaciones administrativas para el Lector. (Responsable: Atu y Mateo | Pruebas: CP11).

## 3. Requisitos No Funcionales (RNF01 a RNF05)
- **RNF01 — Usabilidad, responsive y accesibilidad:** Interfaz adaptable a celular y PC, etiquetas en formularios, foco visible y navegación con teclado (`Tab`, `Enter`, `Esc`). (Responsable: Mateo | Prueba: CP12).
- **RNF02 — Validación y mensajes claros:** Toda operación valida antes de guardar y muestra mensajes comprensibles de error, éxito o aviso. (Responsable: Benjamín y Mateo | Pruebas: CP01, CP02, CP14, CP16).
- **RNF03 — Modularidad y tres capas:** Separación clara entre almacenamiento, reglas de negocio e interfaz, con funciones de responsabilidad única y sin duplicaciones innecesarias. (Responsable: Todos / Revisores de PR).
- **RNF04 — Privacidad y limpieza del repositorio:** Solo datos ficticios, sin datos personales reales, contraseñas ni claves, con `.gitignore` configurado. (Responsable: Mia | Prueba: CP21).
- **RNF05 — Reproducibilidad:** Instrucciones claras en `README.md` para clonar, abrir en VS Code y ejecutar con Live Server. (Responsable: Mia | Prueba: CP22).

## 4. Reglas de negocio y criterios de aceptación
- Una copia solo puede tener un préstamo activo a la vez (`fechaDevolucion` vacía/nula).
- El vencimiento de un préstamo no puede ser anterior a su fecha de inicio.
- Un préstamo está vencido si continúa activo y su fecha de vencimiento es anterior a la fecha actual (`AAAA-MM-DD`).
- La baja es lógica: no se borran registros históricos ni préstamos pasados.
- No se puede dar de baja una copia con préstamo activo ni un videojuego con alguna copia prestada (al dar de baja un videojuego válido, se dan de baja sus copias).
- No se puede devolver dos veces el mismo préstamo ni editar/eliminar un registro inexistente.
- Un lector no puede ejecutar operaciones administrativas.
- Las carátulas admiten selección predeterminada, subida de imagen válida (formato y tamaño acordados) o imagen por defecto, con vista previa y persistencia local.

## 5. Detalle de requisitos principales

### RF07 — Registrar devolución
- **Actor:** Administrador.
- **Precondición:** Existe un préstamo activo asociado a una copia.
- **Flujo:** Seleccionar el préstamo activo y confirmar la devolución.
- **Resultado:** Se registra la fecha real de devolución (`AAAA-MM-DD`), el préstamo deja de estar activo y la copia vuelve a quedar disponible.
- **Excepción:** Si el préstamo no existe, ya fue devuelto anteriormente o el rol actual no es administrador, se rechaza la operación y se informa el motivo sin modificar datos.
- **Prueba asociada:** CP08.

### RF03 — Modificar registros (videojuegos y copias)
- **Actor:** Administrador.
- **Precondición:** Existe el videojuego o copia a modificar y los datos nuevos son válidos.
- **Flujo:** Cargar datos en el formulario de edición, modificar campos permitidos y guardar.
- **Resultado:** Se actualizan los datos conservando `id`, `fechaAlta`, copias y préstamos asociados.
- **Excepción:** Si el registro no existe, el rol no es administrador o los datos son inválidos, se rechaza el guardado sin alterar registros.
- **Prueba asociada:** CP04, CP19.

### RF04 — Dar de baja copias y videojuegos
- **Actor:** Administrador.
- **Precondición:** El registro existe y no tiene préstamos activos.
- **Flujo:** Solicitar la baja (y confirmar en el caso de eliminar videojuego).
- **Resultado:** Se marca el registro (y las copias del videojuego) como dado de baja/inactivo sin borrar el historial de préstamos.
- **Excepción:** Si el registro no existe, tiene un préstamo activo, el usuario cancela la confirmación o el rol no es administrador, no se modifica nada.
- **Prueba asociada:** CP05, CP18, CP19.