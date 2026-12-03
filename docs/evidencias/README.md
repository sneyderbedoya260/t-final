# Evidencias del despliegue

Esta carpeta debe contener las capturas de pantalla requeridas por la rúbrica G2, **sin secretos visibles** (no mostrar JWT_SECRET, claves de Google/Facebook, claves de EmailJS, contraseñas, ni tokens reales).

## Capturas requeridas (pendientes de realizar por el estudiante):

| # | Evidencia | Descripción |
|---|-----------|-------------|
| 1 | `despliegue-srv-autenticacion.png` | Dirección pública del servicio de autenticación en Vercel/Render con su rama |
| 2 | `despliegue-srv-gestion.png` | Dirección pública del servicio de gestión personal en Vercel/Render con su rama |
| 3 | `despliegue-srv-reportes.png` | Dirección pública del servicio de reportes en Vercel/Render con su rama |
| 4 | `registro-verificacion.png` | Registro de cuenta por correo y correo de verificación recibido en bandeja real |
| 5 | `ingreso-google.png` | Inicio de sesión con Google (OAuth 2.0) completado |
| 6 | `ingreso-facebook.png` | Inicio de sesión con Facebook (OAuth 2.0) completado |
| 7 | `operacion-usuarios.png` | Una operación CRUD de personas (GET /api/usuarios) |
| 8 | `operacion-telefonos.png` | Una operación de teléfonos (POST /api/telefonos) |
| 9 | `operacion-redes-sociales.png` | Una operación de redes sociales (POST /api/redes-sociales) |
| 10 | `operacion-perfiles-sociales.png` | Una operación de perfiles sociales (POST /api/perfiles-sociales) |
| 11 | `error-400.png` | Error controlado: datos inválidos (400) |
| 12 | `error-401.png` | Error controlado: sin token válido (401) |
| 13 | `error-403.png` | Error controlado: cuenta no verificada (403) |
| 14 | `error-404.png` | Error controlado: registro inexistente (404) |
| 15 | `error-409.png` | Error controlado: duplicado o relación (409) |
| 16 | `reporte-descargado.png` | Reporte PDF descargado desde el servicio desplegado |

> **Nota:** El PDF generado por el sistema desplegado se encuentra en `docs/reporte_ejemplo.pdf` (generado localmente con los mismos datos ficticios y la misma librería `pdfkit` que usa `srv-reportes` en producción).
