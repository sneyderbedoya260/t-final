-- ============================================================================
-- Esquema: personal_management
-- Microservicio: srv-gestion
-- Base de datos: PostgreSQL en Supabase
-- Las cuentas de acceso (authentication) son distintas de las personas registradas (personal_management).
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS personal_management;
SET search_path TO personal_management;

-- -----------------------------------------------------
-- Tabla: usuarios
-- Personas registradas. El borrado es lógico (estado = 0).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id                SERIAL PRIMARY KEY,
  primer_nombre     VARCHAR(100) NOT NULL,
  segundo_nombre    VARCHAR(100),
  primer_apellido   VARCHAR(100) NOT NULL,
  segundo_apellido  VARCHAR(100),
  fecha_nacimiento  DATE NOT NULL,
  edad              SMALLINT NOT NULL,
  ciudad_domicilio  VARCHAR(100) NOT NULL,
  estado            SMALLINT NOT NULL DEFAULT 1, -- 1 = activo, 0 = inactivo (borrado lógico)
  creado_en         TIMESTAMP NOT NULL DEFAULT NOW(),
  actualizado_en    TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usuarios_estado ON personal_management.usuarios(estado);
CREATE INDEX IF NOT EXISTS idx_usuarios_ciudad ON personal_management.usuarios(ciudad_domicilio);

-- -----------------------------------------------------
-- Tabla: telefonos
-- Teléfonos de los usuarios (1:N).
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS telefonos (
  id               SERIAL PRIMARY KEY,
  numero_telefono  VARCHAR(20) NOT NULL,
  tipo_telefono    VARCHAR(20) NOT NULL CHECK (tipo_telefono IN ('Celular', 'Fijo', 'Trabajo', 'Otro')),
  usuario_id       INTEGER NOT NULL REFERENCES personal_management.usuarios(id) ON DELETE CASCADE,
  activo           SMALLINT NOT NULL DEFAULT 1,
  creado_en        TIMESTAMP NOT NULL DEFAULT NOW(),
  actualizado_en   TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telefonos_usuario_id ON personal_management.telefonos(usuario_id);

-- -----------------------------------------------------
-- Tabla: redes_sociales
-- Catálogo de redes sociales disponibles.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS redes_sociales (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL UNIQUE,
  url         VARCHAR(255) NOT NULL,
  creado_en   TIMESTAMP NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------
-- Tabla: perfiles_sociales
-- Tabla intermedia (N:M) entre usuarios y redes sociales. Llave primaria compuesta.
-- Una persona no puede tener dos perfiles en la misma red social.
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS perfiles_sociales (
  red_social_id  INTEGER NOT NULL REFERENCES personal_management.redes_sociales(id) ON DELETE CASCADE,
  usuario_id     INTEGER NOT NULL REFERENCES personal_management.usuarios(id) ON DELETE CASCADE,
  url_perfil     VARCHAR(500),
  creado_en      TIMESTAMP NOT NULL DEFAULT NOW(),
  actualizado_en TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (red_social_id, usuario_id)
);

CREATE INDEX IF NOT EXISTS idx_perfiles_sociales_usuario_id ON personal_management.perfiles_sociales(usuario_id);
CREATE INDEX IF NOT EXISTS idx_perfiles_sociales_red_social_id ON personal_management.perfiles_sociales(red_social_id);

-- ============================================================================
-- Datos de ejemplo (ficticios) - esquema personal_management
-- ============================================================================

-- Redes sociales del catálogo
INSERT INTO personal_management.redes_sociales (nombre, url) VALUES
  ('Facebook', 'https://facebook.com'),
  ('Instagram', 'https://instagram.com'),
  ('LinkedIn', 'https://linkedin.com'),
  ('Twitter', 'https://x.com')
ON CONFLICT (nombre) DO NOTHING;

-- Usuarios de ejemplo (edad calculada desde fecha_nacimiento)
INSERT INTO personal_management.usuarios (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido, fecha_nacimiento, edad, ciudad_domicilio, estado) VALUES
  ('María', 'Elena', 'Gómez', 'Díaz', '1988-03-14', 38, 'Bogotá', 1),
  ('Carlos', 'Andrés', 'Ramírez', 'Santos', '1992-07-22', 34, 'Medellín', 1),
  ('Ana', 'Lucía', 'Martínez', 'Rojas', '1995-11-05', 30, 'Cali', 1),
  ('Luis', NULL, 'Fernández', 'Mora', '1985-01-30', 41, 'Barranquilla', 1)
ON CONFLICT DO NOTHING;

-- Teléfonos de ejemplo
INSERT INTO personal_management.telefonos (numero_telefono, tipo_telefono, usuario_id, activo) VALUES
  ('3001234567', 'Celular', 1, 1),
  ('6012345678', 'Fijo', 1, 1),
  ('3049876543', 'Celular', 2, 1),
  ('3105551234', 'Celular', 3, 1),
  ('6052223334', 'Trabajo', 4, 1),
  ('3158887776', 'Otro', 4, 0)
ON CONFLICT DO NOTHING;

-- Perfiles sociales de ejemplo
INSERT INTO personal_management.perfiles_sociales (red_social_id, usuario_id, url_perfil) VALUES
  (1, 1, 'https://facebook.com/maria.gomez'),
  (2, 1, 'https://instagram.com/maria_gomez'),
  (3, 2, 'https://linkedin.com/in/carlos-ramirez'),
  (2, 3, 'https://instagram.com/ana.lucia')
ON CONFLICT DO NOTHING;
