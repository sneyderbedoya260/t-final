# 🚀 Guía de Despliegue - Microservicios SENA

Este documento explica cómo desplegar los 3 microservicios en **Render** o **Vercel**.

## Resumen de servicios

| Microservicio | Rama | Puerto local | Despliegue |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | Render Web Service o Vercel |
| Gestión personal | `srv-gestion` | 3000 | Render Web Service o Vercel |
| Reportes | `srv-reportes` | 3002 | Render Web Service o Vercel |

---

## Opción A: Desplegar en Render (Recomendado)

### Paso 1: Crear Web Services

1. Inicia sesión en [render.com](https://render.com)
2. Crea un **Web Service** por microservicio (3 en total)
3. Conecta tu repositorio de GitHub
4. En cada uno, selecciona la rama correspondiente:
   - `srv-autenticacion`
   - `srv-gestion`
   - `srv-reportes`
5. Configuración de compilación:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Runtime:** Node

### Paso 2: Variables de entorno en Render

En cada servicio, ve a **Environment** y agrega las variables (valores reales, no placeholders):

#### srv-autenticacion
```
DB_HOST=db.XXXXXXXX.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.XXXXXXXX
DB_PASSWORD=tu_password
SERVER_PORT=3001
JWT_SECRET=secreto_compartido_igual_en_los_tres
JWT_EXPIRES_IN=1h
APP_REDIRECT_URL=https://srv-autenticacion.onrender.com/api/auth/oauth/resultado
GOOGLE_CLIENT_ID=tu_google_client_id
GOOGLE_CLIENT_SECRET=tu_google_client_secret
FACEBOOK_APP_ID=tu_facebook_app_id
FACEBOOK_APP_SECRET=tu_facebook_app_secret
EMAILJS_SERVICE_ID=tu_service_id
EMAILJS_TEMPLATE_ID=tu_template_id
EMAILJS_PUBLIC_KEY=tu_public_key
EMAILJS_PRIVATE_KEY=tu_private_key
```

#### srv-gestion
```
DB_HOST=db.XXXXXXXX.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.XXXXXXXX
DB_PASSWORD=tu_password
SERVER_PORT=3000
JWT_SECRET=secreto_compartido_igual_en_los_tres
JWT_EXPIRES_IN=1h
CORS_ORIGIN=https://srv-autenticacion.onrender.com,http://localhost:3000
```

#### srv-reportes
```
SERVER_PORT=3002
JWT_SECRET=secreto_compartido_igual_en_los_tres
JWT_EXPIRES_IN=1h
GESTION_URL=https://srv-gestion.onrender.com
CORS_ORIGIN=https://srv-autenticacion.onrender.com,http://localhost:3000
```

> **Importante:** Los 3 servicios deben tener el **mismo JWT_SECRET**.

### Paso 3: Verificar despliegue

Una vez desplegados, prueba que cada servicio responde:
```bash
curl https://srv-autenticacion.onrender.com/
curl https://srv-gestion.onrender.com/
curl https://srv-reportes.onrender.com/
```

Cada uno debe responder JSON con un mensaje confirmando que está activo.

---

## Opción B: Desplegar en Vercel

### Paso 1: Crear proyectos

1. Inicia sesión en [vercel.com](https://vercel.com)
2. Crea un **New Project** por microservicio (3 en total)
3. Importa desde GitHub, selecciona la rama correspondiente
4. Configuración:
   - **Framework:** Otro (None)
   - **Build Command:** `npm install`
   - **Output Directory:** (vacío)
   - **Dev Command:** `npm start`
   - **Install Command:** `npm install`

### Paso 2: Branch Tracking

En cada proyecto, ve a **Settings → Environments → Production → Branch Tracking** y selecciona la rama del servicio.

### Paso 3: Variables de entorno

En cada proyecto, ve a **Settings → Environment Variables** y agrega las mismas variables que en Render (ver Opción A).

> **Nota en Vercel:** Usa el pooler de Supabase en modo **transaction**, puerto **6543**, y agrega `{ prepare: false }` en la conexión de pg.

---

## Base de datos en Supabase (ambas opciones)

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Ve al **SQL Editor** y ejecuta en orden:
   - `parametrization/01_esquema_authentication.sql`
   - `parametrization/02_esquema_personal_management.sql`
3. Ve a **Settings → Database** y copia el host/usuario del **pooler** (modo session, puerto 5432)
4. Usa conexión cifrada (SSL)

---

## Configuración OAuth (Google y Facebook)

### Google Cloud Console
1. Crea credenciales OAuth 2.0 (tipo: aplicación web)
2. Redirect URI autorizado: `https://<tu-servicio>/api/auth/google/callback`
3. Agrega correos de prueba (incluido el del instructor)
4. Copia `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`

### Meta for Developers (Facebook)
1. Crea una aplicación
2. Configura Facebook Login
3. Redirect URI: `https://<tu-servicio>/api/auth/facebook/callback`
4. En modo desarrollo, solo cuentas con rol en la app pueden ingresar
5. Copia `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`

---

## Configuración EmailJS

1. Conecta un servicio de correo (ej. Gmail) en EmailJS
2. Crea una plantilla con variables `{{to_email}}` y `{{codigo}}`
3. En Account → Security, activa "peticiones de aplicaciones que no son navegador"
4. Copia `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`
5. Prueba enviando a un correo distinto del tuyo

---

## Verificación final

Una vez desplegados los 3 servicios:

```bash
# 1. Los 3 servicios responden
curl https://srv-autenticacion.onrender.com/
curl https://srv-gestion.onrender.com/
curl https://srv-reportes.onrender.com/

# 2. Registro (crea cuenta y envía verificación)
curl -X POST https://srv-autenticacion.onrender.com/api/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"correo":"prueba@example.com","password":"Prueba123","nombre":"Usuario Prueba"}'

# 3. Login (después de verificar el correo)
curl -X POST https://srv-autenticacion.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"correo":"prueba@example.com","password":"Prueba123"}'

# 4. CRUD con token (reemplaza TU_TOKEN)
curl -H "Authorization: Bearer TU_TOKEN" \
  https://srv-gestion.onrender.com/api/usuarios

# 5. Reporte PDF
curl -H "Authorization: Bearer TU_TOKEN" \
  https://srv-reportes.onrender.com/api/reportes/personas \
  --output reporte.pdf
```

---

## Cuenta de prueba

Crea una cuenta verificada en Supabase (correo y contraseña) y entrégala al instructor por un medio privado. **No la escribas en el repositorio.**
