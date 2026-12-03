# 🎓 SENA - Evaluación Backend: Microservicios, OAuth 2.0 y Reportes en PDF

**Fichas:** 3406204 y 3406211  
**Instructor:** Mauricio Rivero  
**Modalidad:** Individual  
**Fecha límite:** Viernes 4 de diciembre de 2026, 11:59 p. m.  
**Tecnología:** Node.js 20.12+, Express, PostgreSQL en Supabase

---

## 📋 Tabla de Contenidos

1. [Descripción del proyecto](#descripción-del-proyecto)
2. [Arquitectura del sistema](#arquitectura-del-sistema)
3. [Ramas, plataformas y direcciones desplegadas](#ramas-plataformas-y-direcciones-desplegadas)
4. [Instalación local](#instalación-local)
5. [Despliegue en Vercel o Render](#despliegue-en-vercel-o-render)
6. [Variables de entorno](#variables-de-entorno)
7. [Configuración de proveedores OAuth y EmailJS](#configuración-de-proveedores-oauth-y-emailjs)
8. [Modelo de datos (scripts SQL)](#modelo-de-datos-scripts-sql)
9. [Tabla de endpoints](#tabla-de-endpoints)
10. [Tabla de patrones de diseño](#tabla-de-patrones-de-diseño)
11. [Paquete usado para el PDF](#paquete-usado-para-el-pdf)
12. [Colección de Postman](#colección-de-postman)
13. [Evidencias](#evidencias)
14. [Cuentas de prueba](#cuentas-de-prueba)
15. [Historial de commits](#historial-de-commits)

---

## 1. Descripción del proyecto

Backend desarrollado en Node.js con arquitectura de **microservicios** para administrar información de personal (personas, teléfonos y perfiles en redes sociales), consumido desde una aplicación móvil en React Native.

Antes de ver cualquier dato, el usuario debe iniciar sesión con **Google**, **Facebook** o con su **correo electrónico** (verificado mediante EmailJS). Además, puede obtener un **reporte en PDF** con todo el personal registrado.

Tres microservicios independientes:

| Microservicio | Rama | Puerto local | Esquema | Responsabilidad |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | `authentication` | Registro, verificación de correo, inicio de sesión (correo, Google, Facebook) y emisión del JWT. |
| Gestión de personal | `srv-gestion` | 3000 | `personal_management` | Personas, teléfonos, redes sociales y perfiles sociales. |
| Reportes | `srv-reportes` | 3002 | (sin propia) | Genera el PDF con los datos que entrega gestión de personal por HTTPS. |

Cada microservicio tiene su propio `package.json`, variables de entorno y comando `npm start`, y vive en su propia rama. Los tres comparten el mismo `JWT_SECRET`: uno firma el token y los otros lo verifican.

**Base de datos:** PostgreSQL en Supabase, con dos esquemas (`authentication` y `personal_management`). Supabase se usa solo como base de datos, sin Supabase Auth: el registro, la verificación, el ingreso con Google y Facebook y el JWT se implementan desde cero.

---

## 2. Arquitectura del sistema

```
┌──────────────────────────────────────────────────────────────────────┐
│                         CLIENTE (React Native / Postman)             │
│                                                                      │
│  App React Native ─────▶ Autenticación ─────▶ JWT (Authorization)   │
│  App React Native ─────▶ Gestión personal ──▶ CRUD de personal       │
│  App React Native ─────▶ Reportes ──────────▶ PDF (descarga)         │
└───────────────┬──────────────────────────────────────────────────────┘
                │ HTTPS + JWT
                ▼
┌──────────────────────────┐   ┌──────────────────────────┐   ┌──────────────────────────┐
│   SRV AUTENTICACIÓN      │   │    SRV GESTIÓN           │   │      SRV REPORTES        │
│   Rama srv-autenticacion │   │   Rama srv-gestion       │   │   Rama srv-reportes      │
│   Puerto 3001            │   │   Puerto 3000            │   │   Puerto 3002            │
│   Firma el JWT (HS256)   │   │   Verifica el JWT        │   │   Verifica el JWT        │
│   Esquema authentication │   │   Esquema personal_management││   Sin base propia       │
└───────────────┬──────────┘   └──────────────┬────────────┘   └──────────────┬────────────┘
                │                              │                              │
                ▼                              ▼                              │
┌──────────────────────────┐   ┌──────────────────────────┐                  │
│ Supabase: authentication │   │ Supabase: personal_management│◄─────────────┘
│ cuentas, identidades,    │   │ usuarios, telefonos, redes,  │   HTTPS
│ codigos, enlaces, oauth  │   │ perfiles_sociales            │   reenvía token
└──────────────────────────┘   └──────────────────────────┘                  │
                                                                              │
Externos: Google · Facebook · EmailJS (envío de verificación desde backend) │
                                                                              │
JWT_SECRET compartido: uno firma, los otros verifican                         │
```

### Reglas de arquitectura

- Cada microservicio tiene su propio `package.json`, sus variables de entorno y su comando `npm start`, y vive en su propia rama.
- Cada uno se despliega por separado, sin tocar los otros.
- Ningún microservicio consulta las tablas de otro. Reportes obtiene la información por HTTPS.
- Cada servicio se organiza por capas: **rutas → middleware → controladores → services → modelos**.
- Cada servicio protegido verifica el token por sí mismo y responde `401` si falta, es falso o expiró.
- Respuestas en JSON (excepto el PDF y las redirecciones de OAuth).
- Sesión por encabezado `Authorization: Bearer <token>`, sin depender de cookies.
- El mismo formato de error en los tres servicios: `{ "error": "mensaje", "detalles": [] }`.
- `GET /` en cada servicio responde un mensaje que confirma que está activo.

---

## 3. Ramas, plataformas y direcciones desplegadas

| Microservicio | Rama | Plataforma | Dirección pública (producción) |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Render / Vercel | `https://...` |
| Gestión de personal | `srv-gestion` | Render / Vercel | `https://...` |
| Reportes | `srv-reportes` | Render / Vercel | `https://...` |

> Las direcciones públicas se configuran una vez desplegado cada servicio en su rama. Las ramas de servicio **no se fusionan** entre sí ni en `main`.

---

## 4. Instalación local

Cada microservicio es un proyecto independiente con su propio `package.json` en la raíz de su rama.

```bash
# 1. Clonar el repositorio
git clone <URL-DEL-REPOSITORIO>
cd autentucacion

# 2. Crear la base de datos en Supabase (PostgreSQL)
#    - Crear un proyecto en Supabase
#    - Ejecutar parametrization/01_esquema_authentication.sql en el esquema authentication
#    - Ejecutar parametrization/02_esquema_personal_management.sql en el esquema personal_management
#    - Copiar el host/usuario del pooler (modo session, puerto 5432, conexión cifrada SSL)

# 3. Ejemplo: servicio de autenticación
cd <rama-srv-autenticacion>
cp .env.example .env
# editar .env con las credenciales propias
npm install
npm start   # http://localhost:3001

# 4. Ejemplo: servicio de gestión personal
cd <rama-srv-gestion>
cp .env.example .env
npm install
npm start   # http://localhost:3000

# 5. Ejemplo: servicio de reportes
cd <rama-srv-reportes>
cp .env.example .env
npm install
npm start   # http://localhost:3002
```

Los tres servicios usan el mismo `JWT_SECRET`.

---

## 5. Despliegue en Vercel o Render

Cada rama de servicio se despliega como una aplicación independiente con su propia dirección pública HTTPS.

### Render (Web Service)
1. Crear un **Web Service** por microservicio, eligiendo su rama (`srv-autenticacion`, `srv-gestion`, `srv-reportes`).
2. Compilación: `npm install`; arranque: `npm start`.
3. Configurar las variables de entorno en el panel de Render.
4. El servicio toma el puerto de la variable `PORT`.

### Vercel
1. Crear un **proyecto** por microservicio.
2. En Settings → Environments → Production → **Branch Tracking**, selecciona la rama del servicio.
3. Entregar el dominio de producción (las direcciones de vista previa pueden pedir inicio de sesión en Vercel).
4. Configurar las variables de entorno en el panel de Vercel.
5. Usar conexión al pooler de Supabase en modo **transaction**, puerto 6543, `{ prepare: false }`.

Los servicios se comunican por sus direcciones públicas, y los tres usan el mismo `JWT_SECRET`. `GET /` en cada servicio responde un mensaje que confirma que está activo.

---

## 6. Variables de entorno

Cada servicio lee sus propias variables de entorno. En local se usa `.env` (no se sube al repositorio); en la nube se configuran en el panel de la plataforma.

### srv-autenticacion (`.env.example`)

```env
# Base de datos PostgreSQL (Supabase, esquema authentication)
DB_HOST=db.<ref>.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.<ref>
DB_PASSWORD=tu_password

# Puerto del servidor
SERVER_PORT=3001

# Secreto compartido para firmar/verificar el JWT (igual en los 3 servicios)
JWT_SECRET=cambiar_por_un_secreto_seguro
JWT_EXPIRES_IN=1h

# Redirect tras el callback de OAuth (para pruebas: /api/auth/oauth/resultado)
APP_REDIRECT_URL=https://srv-autenticacion.onrender.com/api/auth/oauth/resultado

# Google OAuth 2.0
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret

# Facebook OAuth 2.0
FACEBOOK_APP_ID=tu_facebook_app_id
FACEBOOK_APP_SECRET=tu_facebook_app_secret

# EmailJS (envío de verificación desde el backend)
EMAILJS_SERVICE_ID=tu_service_id
EMAILJS_TEMPLATE_ID=tu_template_id
EMAILJS_PUBLIC_KEY=tu_public_key
EMAILJS_PRIVATE_KEY=tu_private_key
```

### srv-gestion (`.env.example`)

```env
DB_HOST=db.<ref>.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.<ref>
DB_PASSWORD=tu_password
SERVER_PORT=3000
JWT_SECRET=cambiar_por_un_secreto_seguro
JWT_EXPIRES_IN=1h
CORS_ORIGIN=https://tudominio.com,http://localhost:3000
```

### srv-reportes (`.env.example`)

```env
SERVER_PORT=3002
JWT_SECRET=cambiar_por_un_secreto_seguro
# Dirección pública del microservicio de gestión de personal
GESTION_URL=https://srv-gestion.onrender.com
CORS_ORIGIN=https://tudominio.com,http://localhost:3000
```

**Nunca escribir credenciales ni secretos en el código ni subirlos al repositorio.**

---

## 7. Configuración de proveedores OAuth y EmailJS

### Google (Google Cloud Console)
1. Crear credenciales OAuth 2.0 (tipo: aplicación web).
2. Registrar la dirección de retorno (redirect URI) del servicio desplegado:
   `https://<srv-autenticacion>/api/auth/google/callback`
3. Agregar el correo del revisor como usuario de prueba.
4. Copiar `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` en las variables de entorno.

### Facebook (Meta for Developers)
1. Crear la aplicación.
2. Registrar la dirección de retorno:
   `https://<srv-autenticacion>/api/auth/facebook/callback`
3. En modo desarrollo solo pueden ingresar las cuentas con un rol en la aplicación.
4. Copiar `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET` en las variables de entorno.

### EmailJS
1. Conectar un servicio de correo (por ejemplo Gmail).
2. Crear una plantilla con variables para el destinatario (`{{to_email}}` en To Email) y para el código o enlace.
3. En Account → Security, activar las peticiones de aplicaciones que no son un navegador (vienen desactivadas).
4. Copiar `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` en las variables de entorno.
5. Probar enviando a un correo distinto del suyo y cuidar la cuota mensual (200 envíos al mes en el plan gratuito).

---

## 8. Modelo de datos (scripts SQL)

Los scripts están en `parametrization/`:

| Archivo | Esquema | Contenido |
|---|---|---|
| `01_esquema_authentication.sql` | `authentication` | Cuentas, identidades de proveedor (Google/Facebook), códigos de verificación, enlaces de verificación, códigos OAuth. |
| `02_esquema_personal_management.sql` | `personal_management` | Usuarios, teléfonos, redes sociales, perfiles sociales. |

Cada servicio usa solo su esquema. Las tablas no se crean en `public`. Se conecta por el pooler de Supabase con conexión cifrada (SSL).

**Relaciones:**
- Un usuario puede tener muchos teléfonos (1:N).
- Un usuario puede tener muchos perfiles sociales (1:N).
- Una red social puede tener muchos perfiles sociales (1:N).
- `perfiles_sociales` es tabla intermedia (N:M) entre usuarios y redes sociales (llave primaria compuesta).
- El borrado de personas es lógico (`estado = 0`).
- Una persona no puede tener dos perfiles en la misma red social.
- No se puede eliminar una red social que tenga perfiles asociados.

---

## 9. Tabla de endpoints

Todas las respuestas son JSON (excepto el PDF y las redirecciones de OAuth). Formato de error uniforme: `{ "error": "mensaje", "detalles": [] }`.

### srv-autenticacion (sin token, excepto /perfil)

| Método | Ruta | Entrada | Resultado |
|---|---|---|---|
| GET | `/` | — | 200: servicio activo |
| POST | `/api/auth/registro` | `{ correo, password, nombre }` | 201 + envío de verificación; 409 si el correo ya existe |
| POST | `/api/auth/verificar` (código) | `{ correo, codigo }` | 200 verificado; 400 inválido/ya usado/vencido |
| GET | `/api/auth/verificar` (enlace) | `?token=...` | 200 verificado; 400 inválido/ya usado/vencido |
| POST | `/api/auth/reenviar-verificacion` | `{ correo }` | 200 (anula la verificación previa) |
| POST | `/api/auth/login` | `{ correo, password }` | 200 con token; 401 credenciales; 403 sin verificar |
| GET | `/api/auth/google` | — | Redirección a Google |
| GET | `/api/auth/google/callback` | — | Regresa con código de un solo uso |
| GET | `/api/auth/facebook` | — | Redirección a Facebook |
| GET | `/api/auth/facebook/callback` | — | Regresa con código de un solo uso |
| POST | `/api/auth/oauth/token` | `{ codigo }` | 200 con el token; 401 código inválido/usado/vencido |
| GET | `/api/auth/oauth/resultado` | `?codigo=...` | 200 mostrando el código recibido (pruebas desde navegador) |
| GET | `/api/auth/perfil` | `Authorization: Bearer <token>` | 200 con datos de la cuenta, sin información sensible |

### srv-gestion (todas exigen token válido)

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/api/usuarios` | 200: lista personas activas |
| GET | `/api/usuarios/:id` | 200: detalle con teléfonos y perfiles |
| POST | `/api/usuarios` | 201: crea persona |
| PUT | `/api/usuarios/:id` | 200: actualiza persona |
| DELETE | `/api/usuarios/:id` | 200: borrado lógico |
| GET | `/api/telefonos` | 200: lista teléfonos |
| GET | `/api/telefonos/usuario/:usuarioId` | 200: teléfonos de un usuario |
| POST | `/api/telefonos` | 201: crea teléfono |
| PUT | `/api/telefonos/:id` | 200: actualiza teléfono |
| DELETE | `/api/telefonos/:id` | 200: elimina teléfono |
| GET | `/api/redes-sociales` | 200: lista redes sociales |
| POST | `/api/redes-sociales` | 201: crea red social |
| PUT | `/api/redes-sociales/:id` | 200: actualiza red social |
| DELETE | `/api/redes-sociales/:id` | 200 / 409 si tiene perfiles asociados |
| GET | `/api/perfiles-sociales` | 200: lista perfiles sociales |
| GET | `/api/perfiles-sociales/usuario/:usuarioId` | 200: perfiles de un usuario |
| POST | `/api/perfiles-sociales` | 201: crea perfil social |
| PUT | `/api/perfiles-sociales/:redSocialId/:usuarioId` | 200: actualiza perfil |
| DELETE | `/api/perfiles-sociales/:redSocialId/:usuarioId` | 200 / 409 duplicado |

### srv-reportes (exige token válido)

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/` | 200: servicio activo |
| GET | `/api/reportes/personas` | 200: archivo PDF (attachment) |

---

## 10. Tabla de patrones de diseño

Mínimo 3 patrones distintos, implementados por el alumno y usados en el flujo real. No cuenta lo que ya trae una librería.

| Patrón | Servicio | Archivo | Problema que resuelve | Justificación |
|---|---|---|---|---|
| **Strategy** | srv-autenticacion | `src/services/authStrategies.js` | Un método de ingreso distinto por proveedor (correo, Google, Facebook). | Permite cambiar el algoritmo de autenticación en tiempo de ejecución sin modificar el contexto que lo usa. |
| **Factory Method** | srv-autenticacion | `src/services/authStrategyFactory.js` | Crear la estrategia de autenticación según el método solicitado. | Centraliza la creación de estrategias y evita condicionales dispersos en el controlador. |
| **Repository** | srv-gestion | `src/repositories/*` | Aislar el SQL y el acceso a datos de la lógica de negocio. | Los services no conocen SQL ni la base de datos; el repository encapsula la persistencia. |
| **Facade** | srv-reportes | `src/services/reporteFacade.js` | Un método `generarReporte()` que consulta, organiza y dibuja el PDF. | Oculta la complejidad de llamar a gestión, unir datos y generar el PDF detrás de una interfaz simple. |
| **Observer** | srv-autenticacion | `src/events/eventEmitter.js` | Evento "cuenta registrada" que dispara el correo de verificación. | Desacopla el registro del envío de correo; varios observadores pueden reaccionar al mismo evento. |

> Cada patrón está implementado por el alumno y usado en el funcionamiento real del sistema, no en un ejemplo aislado.

---

## 11. Paquete usado para el PDF

- **Paquete:** `pdfkit`
- **Instalación:** `npm install pdfkit`
- **Declarado en:** `dependencies` del `package.json` de la rama `srv-reportes`
- **Uso:** `src/services/pdfGenerator.js` genera el PDF directamente y lo envía como respuesta (no se guarda archivo en el servidor).
- **No se acepta:** construir el PDF a mano ni copiar el código de una librería dentro del proyecto.

---

## 12. Colección de Postman

La colección de Postman está en `postman/autentucacion.postman_collection.json`.

- Apunta a las direcciones desplegadas mediante variables de entorno (`baseUrlAuth`, `baseUrlGestion`, `baseUrlReportes`).
- Incluye una variable `token` para reutilizar el JWT entre peticiones.
- Contiene casos correctos y casos de error para cada endpoint (registro, verificación, login, Google, Facebook, CRUD de personal, reporte PDF, errores 400/401/403/404/409).

---

## 13. Evidencias (`docs/`)

La carpeta `docs/` contiene:

| Archivo/Carpeta | Contenido |
|---|-----------|
| `docs/reporte_ejemplo.pdf` | PDF generado por el sistema (usando `pdfkit`, misma librería que `srv-reportes`) con datos ficticios del esquema. |
| `docs/evidencias/README.md` | Lista de capturas requeridas para la entrega (despliegue, registro, OAuth, CRUD, errores, reporte descargado). |

**Pendiente por el estudiante:** Agregar las capturas de pantalla reales en `docs/evidencias/` (ver `docs/evidencias/README.md` para la lista completa). No incluir secretos visibles.

---

## 14. Cuentas de prueba

Una cuenta de prueba ya verificada se entrega al instructor por un medio privado (correo y contraseña). **No se escribe en el repositorio.**

---

## 15. Historial de commits

El historial es progresivo y con mensajes descriptivos (no un solo commit final). Cada avance tiene su propio commit.

---

**Autor:** Estudiante SENA  
**Fecha:** Noviembre 2026  
**Tecnologías:** Node.js, Express, PostgreSQL (Supabase), JWT, OAuth 2.0, EmailJS, pdfkit
