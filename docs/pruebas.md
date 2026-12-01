# Registro de Pruebas — Issue #6 (Registro de videojuegos)

## Entorno de pruebas
- Navegador y herramienta: Live Server (puerto 5500) + Consola (F12)
- Clave de LocalStorage: `catalogo_videojuegos`

## Casos de prueba

### CP01 — Alta de videojuego válido desde el formulario
- **Datos ingresados:** Nombre `"Celeste"`, Género `"PLATAFORMAS"`, Plataforma `"PC"`, Año `2018`
- **Resultado esperado:** Se genera un `id` incremental, se guarda el objeto en formato JSON dentro de `localStorage` bajo `catalogo_videojuegos` y se limpia el formulario.
- **Resultado obtenido:** Aprobado — el objeto quedó guardado en `localStorage` con `id: 1`.

### CP02 — Intento de registro con campos obligatorios vacíos o inválidos
- **Datos ingresados:** Campos vacíos o año fuera de rango / nombre inválido
- **Resultado esperado:** `validarVideojuego` detecta el error, impide guardar datos corruptos y devuelve un mensaje descriptivo.
- **Resultado obtenido:** Aprobado / Pendiente de verificar en formulario.