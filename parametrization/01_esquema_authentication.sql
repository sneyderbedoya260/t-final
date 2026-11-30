-- ============================================================================
-- Esquema: authentication
-- Microservicio: srv-autenticacion
-- Base de datos: PostgreSQL en Supabase
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS authentication;
SET search_path TO authentication;

-- -----------------------------------------------------
-- Tabla: cuentas
-- Almacena las cuentas de acceso (correo, contraseña con hash y sal, verificación).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS cuentas (
  id              SERIAL PRIMARY KEY,
  correo          VARCHAR(255) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  nombre          VARCHAR(100) NOT NULL,
  verificado      BOOLEAN NOT NULL DEFAULT FALSE,
  verificado_en   TIMESTAMP,
  estado          SMALLINT NOT NULL DEFAULT 1, -- 1 = activo, 0 = inactivo
  creado_en       TIMESTAMP NOT NULL DEFAULT NOW(),
  actualizado_en  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cuentas_correo ON authentication.cuentas(correo);

-- -----------------------------------------------------
-- Tabla: identidades_proveedor
-- Vincula una cuenta con identidades de Google y Facebook (OAuth 2.0).
-- Una sola cuenta por correo: varias identidades pueden compartir la misma cuenta.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS identidades_proveedor (
  id             SERIAL PRIMARY KEY,
  cuenta_id      INTEGER NOT NULL REFERENCES authentication.cuentas(id) ON DELETE CASCADE,
  proveedor      VARCHAR(20) NOT NULL CHECK (proveedor IN ('google', 'facebook')),
  proveedor_id   VARCHAR(255) NOT NULL,
  creado_en      TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT identidades_proveedor_proveedor_proveedor_id_key UNIQUE (proveedor, proveedor_id)
);

CREATE INDEX IF NOT EXISTS idx_identidades_cuenta_id ON authentication.identidades_proveedor(cuenta_id);
CREATE INDEX IF NOT EXISTS idx_identidades_proveedor_id ON authentication.identidades_proveedor(proveedor, proveedor_id);

-- -----------------------------------------------------
-- Tabla: codigos_verificacion
-- Códigos de un solo uso para verificación de correo (máximo 5 intentos, vencen a los 15 min).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS codigos_verificacion (
  id             SERIAL PRIMARY KEY,
  cuenta_id      INTEGER NOT NULL REFERENCES authentication.cuentas(id) ON DELETE CASCADE,
  codigo_hash    VARCHAR(255) NOT NULL,
  intentos       SMALLINT NOT NULL DEFAULT 0,
  max_intentos   SMALLINT NOT NULL DEFAULT 5,
  expira_en      TIMESTAMP NOT NULL,
  usado          BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_codigos_cuenta_id ON authentication.codigos_verificacion(cuenta_id);
CREATE INDEX IF NOT EXISTS idx_codigos_expira_en ON authentication.codigos_verificacion(expira_en);

-- -----------------------------------------------------
-- Tabla: enlaces_verificacion
-- Enlaces de verificación de un solo uso (vencen a las 24 horas).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS enlaces_verificacion (
  id             SERIAL PRIMARY KEY,
  cuenta_id      INTEGER NOT NULL REFERENCES authentication.cuentas(id) ON DELETE CASCADE,
  token_hash     VARCHAR(255) NOT NULL UNIQUE,
  expira_en      TIMESTAMP NOT NULL,
  usado          BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en      TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enlaces_cuenta_id ON authentication.enlaces_verificacion(cuenta_id);
CREATE INDEX IF NOT EXISTS idx_enlaces_token ON authentication.enlaces_verificacion(token_hash);
CREATE INDEX IF NOT EXISTS idx_enlaces_expira_en ON authentication.enlaces_verificacion(expira_en);

-- -----------------------------------------------------
-- Tabla: codigos_oauth
-- Códigos de un solo uso devueltos en el callback de OAuth (vencen en 5 minutos).
-- El cliente los cambia por el JWT en /api/auth/oauth/token.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS codigos_oauth (
  id            SERIAL PRIMARY KEY,
  codigo        VARCHAR(255) NOT NULL UNIQUE,
  cuenta_id     INTEGER NOT NULL REFERENCES authentication.cuentas(id) ON DELETE CASCADE,
  proveedor     VARCHAR(20) NOT NULL CHECK (proveedor IN ('google', 'facebook')),
  expira_en     TIMESTAMP NOT NULL,
  usado         BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en     TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_codigos_oauth_codigo ON authentication.codigos_oauth(codigo);
CREATE INDEX IF NOT EXISTS idx_codigos_oauth_expira_en ON authentication.codigos_oauth(expira_en);

-- ============================================================================
-- Datos de ejemplo (ficticios) - esquema authentication
-- ============================================================================

-- Cuenta de ejemplo ya verificada (contraseña: Prueba123)
-- Hash generado con SHA-256 + sal: sal:hash
INSERT INTO authentication.cuentas (correo, password_hash, nombre, verificado, verificado_en, estado)
VALUES (
  'juan.perez@example.com',
  'a1b2c3d4e5f6:7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8',
  'Juan Pérez',
  TRUE,
  NOW() - INTERVAL '10 days',
  1
) ON CONFLICT (correo) DO NOTHING;

-- Identidad de Google vinculada a la cuenta de ejemplo
INSERT INTO authentication.identidades_proveedor (cuenta_id, proveedor, proveedor_id)
SELECT id, 'google', '123456789012345678901'
FROM authentication.cuentas
WHERE correo = 'juan.perez@example.com'
ON CONFLICT (proveedor, proveedor_id) DO NOTHING;

-- Identidad de Facebook vinculada a la cuenta de ejemplo
INSERT INTO authentication.identidades_proveedor (cuenta_id, proveedor, proveedor_id)
SELECT id, 'facebook', 'fb_987654321098765432'
FROM authentication.cuentas
WHERE correo = 'juan.perez@example.com'
ON CONFLICT (proveedor, proveedor_id) DO NOTHING;
