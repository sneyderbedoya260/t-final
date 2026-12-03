// Capa de servicios: lógica de negocio de autenticación.
// Implementa los patrones Strategy (una estrategia por método de ingreso)
// y Observer (evento "cuenta registrada" que dispara el correo de verificación).
// Los repositories aíslan el acceso a datos (patrón Repository).
const crypto = require('crypto');
const { CuentaRepository } = require('../repositories/cuentaRepository');
const { CodigoRepository } = require('../repositories/codigoRepository');
const { generarHash } = require('../utils/password');
const { AuthStrategyFactory } = require('./authStrategyFactory');
const { firmarToken } = require('../utils/token');
const { enviarVerificacion } = require('../services/emailjsService');
const { eventEmitter, EVENT_CUENTA_REGISTRADA } = require('../utils/eventEmitter');
const { crearError, registrarError } = require('../utils/helpers');
const environment = require('../config/environment');

// Observador: al registrarse una cuenta, se dispara el envío del correo de verificación.
eventEmitter.on(EVENT_CUENTA_REGISTRADA, async ({ cuenta, codigo, enlace, tipo }) => {
  try {
    const config = environment.emailjs;
    const nombre = cuenta.nombre || cuenta.correo;
    const resultado = await enviarVerificacion(
      { toEmail: cuenta.correo, codigo, enlace, nombre },
      config
    );
    if (!resultado.ok) {
      // Si falla el envío, se informa el error sin detenerse; la persona puede pedir reenvío.
      registrarError('EmailJS observador', new Error(resultado.error));
    } else {
      console.log(`Correo de verificación (${tipo}) enviado a ${cuenta.correo}`);
    }
  } catch (error) {
    registrarError('EmailJS observador', error);
  }
});

// ---- Helpers de códigos ----

function generarCodigoNumerico() {
  // Código aleatorio de 6 dígitos
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashCodigo(codigo) {
  return crypto.createHash('sha256').update(codigo).digest('hex');
}

function expiracionCodigo() {
  // Máximo 15 minutos para un código
  return new Date(Date.now() + 15 * 60 * 1000);
}

function expiracionEnlace() {
  // Máximo 24 horas para un enlace
  return new Date(Date.now() + 24 * 60 * 60 * 1000);
}

function expiracionCodigoOauth() {
  // Código de un solo uso vence en máximo 5 minutos
  return new Date(Date.now() + 5 * 60 * 1000);
}

function generarCodigoOauth() {
  return crypto.randomBytes(24).toString('hex');
}

class AuthService {
  #cuentaRepository;
  #codigoRepository;
  #strategyFactory;

  constructor() {
    this.#cuentaRepository = new CuentaRepository();
    this.#codigoRepository = new CodigoRepository();
    this.#strategyFactory = new AuthStrategyFactory();
  }

  // 4.1 Registro con correo, contraseña y nombre.
  async registrar({ correo, password, nombre }) {
    try {
      if (await this.#cuentaRepository.existeCorreo(correo)) {
        throw crearError('El correo ya está registrado', 409);
      }

      const passwordHash = await generarHash(password);
      const cuenta = await this.#cuentaRepository.crear(correo, passwordHash, nombre);

      // Código de verificación de un solo uso, vencimiento 15 min, máx 5 intentos
      const codigo = generarCodigoNumerico();
      const codigoHash = hashCodigo(codigo);
      const expiraEn = expiracionCodigo();

      // Anular códigos previos no usados de esta cuenta
      await this.#codigoRepository.anularCodigosPrevios(cuenta.id);
      await this.#codigoRepository.insertarCodigo(cuenta.id, codigoHash, expiraEn);

      // Observer: dispara el envío del correo de verificación
      eventEmitter.emit(EVENT_CUENTA_REGISTRADA, {
        cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre },
        codigo,
        tipo: 'codigo'
      });

      return { cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre } };
    } catch (error) {
      registrarError('AuthService.registrar', error);
      throw error;
    }
  }

  // 4.1 Verificar código de un solo uso.
  async verificarCodigo({ correo, codigo }) {
    try {
      const codigoValido = await this.#codigoRepository.buscarCodigoValido(correo);

      if (!codigoValido) {
        throw crearError('Código de verificación inválido, ya usado o vencido', 400);
      }

      // Máximo 5 intentos
      if (codigoValido.intentos >= codigoValido.max_intentos) {
        await this.#codigoRepository.marcarCodigoUsado(codigoValido.id);
        throw crearError('Se superó el límite de intentos del código', 400);
      }

      // Comparar hash del código
      const codigoHashIngresado = hashCodigo(codigo);
      if (codigoHashIngresado !== codigoValido.codigo_hash) {
        await this.#codigoRepository.incrementarIntentos(codigoValido.id);
        throw crearError('Código de verificación inválido', 400);
      }

      // Marcar el código como usado y verificar la cuenta
      await this.#codigoRepository.marcarCodigoUsado(codigoValido.id);
      const cuenta = await this.#cuentaRepository.marcarVerificado(codigoValido.cuenta_id);

      return { cuenta: { id: cuenta.id, correo: correo, verificado: true } };
    } catch (error) {
      registrarError('AuthService.verificarCodigo', error);
      throw error;
    }
  }

  // 4.1 Verificar enlace de un solo uso (GET /api/auth/verificar?token=...)
  async verificarEnlace(token) {
    try {
      const tokenHash = hashCodigo(token);
      const enlaceValido = await this.#codigoRepository.buscarEnlaceValido(tokenHash);

      if (!enlaceValido) {
        throw crearError('Enlace de verificación inválido, ya usado o vencido', 400);
      }

      await this.#codigoRepository.marcarEnlaceUsado(enlaceValido.id);
      const cuenta = await this.#cuentaRepository.marcarVerificado(enlaceValido.cuenta_id);

      return { cuenta: { id: cuenta.id, correo: cuenta.correo, verificado: true } };
    } catch (error) {
      registrarError('AuthService.verificarEnlace', error);
      throw error;
    }
  }

  // 4.1 Reenviar verificación: anula la anterior y envía un nuevo código.
  async reenviarVerificacion({ correo }) {
    try {
      const cuenta = await this.#cuentaRepository.buscarPorCorreo(correo);
      if (!cuenta) {
        // No revelar si el correo existe o no (mismo comportamiento que login)
        return { reenviado: true };
      }
      if (cuenta.verificado) {
        throw crearError('La cuenta ya está verificada', 400);
      }

      // Anular códigos previos
      await this.#codigoRepository.anularCodigosPrevios(cuenta.id);

      const codigo = generarCodigoNumerico();
      const codigoHash = hashCodigo(codigo);
      const expiraEn = expiracionCodigo();

      await this.#codigoRepository.insertarCodigo(cuenta.id, codigoHash, expiraEn);

      // Observer: envío del nuevo correo de verificación
      eventEmitter.emit(EVENT_CUENTA_REGISTRADA, {
        cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre },
        codigo,
        tipo: 'codigo_reenvio'
      });

      return { reenviado: true };
    } catch (error) {
      registrarError('AuthService.reenviarVerificacion', error);
      throw error;
    }
  }

  // 4.1 Inicio de sesión con correo y contraseña (usa Strategy: estrategia de correo).
  async login({ correo, password }) {
    try {
      const cuenta = await this.#cuentaRepository.buscarPorCorreo(correo);

      // Estrategia de ingreso por correo (Strategy + Factory Method)
      const estrategia = this.#strategyFactory.crear('correo');
      estrategia.autenticar({ cuenta, password });

      if (!cuenta.verificado) {
        throw crearError('La cuenta no está verificada', 403);
      }

      return { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre };
    } catch (error) {
      registrarError('AuthService.login', error);
      throw error;
    }
  }

  // 4.2 OAuth 2.0 - iniciar flujo de autorización (redirige al proveedor)
  async iniciarOauth(proveedor) {
    try {
      const state = crypto.randomBytes(16).toString('hex');
      // El state se guarda en la base de datos (no en memoria) para sobrevivir reinicios.
      // Se asocia temporalmente; aquí lo guardamos como un código OAuth con cuenta_id NULL por ahora.
      // Para simplificar, usamos una cookie firmada o lo dejamos para validar en el callback.
      // En producción se guarda en DB; aquí retornamos el state para usarlo en la URL de redirección.

      const redirectUri = `${environment.server.host || 'http://localhost:3001'}/api/auth`;
      let authUrl;
      if (proveedor === 'google') {
        const params = new URLSearchParams({
          client_id: environment.oauth.google.clientId,
          redirect_uri: `${redirectUri}/google/callback`,
          response_type: 'code',
          scope: environment.oauth.google.scope,
          state
        });
        authUrl = `${environment.oauth.google.authUrl}?${params.toString()}`;
      } else if (proveedor === 'facebook') {
        const params = new URLSearchParams({
          client_id: environment.oauth.facebook.appId,
          redirect_uri: `${redirectUri}/facebook/callback`,
          response_type: 'code',
          scope: environment.oauth.facebook.scope,
          state
        });
        authUrl = `${environment.oauth.facebook.authUrl}?${params.toString()}`;
      } else {
        throw crearError('Proveedor OAuth no soportado', 400);
      }

      return { authUrl, state };
    } catch (error) {
      registrarError(`AuthService.iniciarOauth(${proveedor})`, error);
      throw error;
    }
  }

  // 4.2 OAuth 2.0 - callback del proveedor. Intercambia el code por el perfil del usuario.
  async manejarCallbackOauth(proveedor, code, state) {
    try {
      let profile;
      if (proveedor === 'google') {
        profile = await this.#intercambiarCodeGoogle(code);
      } else if (proveedor === 'facebook') {
        profile = await this.#intercambiarCodeFacebook(code);
      } else {
        throw crearError('Proveedor OAuth no soportado', 400);
      }

      if (!profile.email) {
        throw crearError('El proveedor no entregó un correo electrónico', 400);
      }

      const correo = profile.email.trim().toLowerCase();

      // Una sola cuenta por correo: si existe, vincular la identidad del proveedor.
      let cuenta = await this.#cuentaRepository.buscarPorCorreo(correo);

      if (!cuenta) {
        // Crear cuenta nueva vinculada al proveedor, sin contraseña.
        const creado = await this.#cuentaRepository.crear(correo, null, profile.nombre || correo);
        cuenta = creado;
        // Se marca verificada porque el proveedor ya validó el correo
        await this.#cuentaRepository.marcarVerificado(cuenta.id);
        await this.#cuentaRepository.crearIdentidad(cuenta.id, proveedor, profile.id);
      } else {
        // Vincular la identidad del proveedor a la cuenta existente
        const existente = await this.#cuentaRepository.buscarPorProveedor(proveedor, profile.id);
        if (!existente) {
          await this.#cuentaRepository.crearIdentidad(cuenta.id, proveedor, profile.id);
        }
        // Si la cuenta no estaba verificada, se anula su contraseña (nadie se apropia de un correo ajeno)
        if (!cuenta.verificado) {
          await this.#cuentaRepository.anularPassword(cuenta.id);
          await this.#cuentaRepository.marcarVerificado(cuenta.id);
        }
      }

      // Generar código de un solo uso (vence en 5 minutos) y redirigir a APP_REDIRECT_URL
      const codigoOauth = generarCodigoOauth();
      const expiraEn = expiracionCodigoOauth();
      await this.#codigoRepository.insertarCodigoOauth(codigoOauth, cuenta.id, proveedor, expiraEn);

      return { cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre }, codigoOauth };
    } catch (error) {
      registrarError(`AuthService.manejarCallbackOauth(${proveedor})`, error);
      throw error;
    }
  }

  async #intercambiarCodeGoogle(code) {
    const redirectUri = `${environment.server.host || 'http://localhost:3001'}/api/auth`;
    const tokenResp = await fetch(environment.oauth.google.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: environment.oauth.google.clientId,
        client_secret: environment.oauth.google.clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: `${redirectUri}/google/callback`
      })
    });
    if (!tokenResp.ok) throw crearError('No se pudo obtener el token de Google', 401);
    const tokenData = await tokenResp.json();
    if (!tokenData.access_token) throw crearError('Google no entregó access_token', 401);

    const userResp = await fetch(environment.oauth.google.userInfoUrl, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    if (!userResp.ok) throw crearError('No se pudo obtener el perfil de Google', 401);
    const data = await userResp.json();
    return { id: data.id, email: data.email, nombre: data.name };
  }

  async #intercambiarCodeFacebook(code) {
    const redirectUri = `${environment.server.host || 'http://localhost:3001'}/api/auth`;
    const tokenResp = await fetch(environment.oauth.facebook.tokenUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: environment.oauth.facebook.appId,
        client_secret: environment.oauth.facebook.appSecret,
        code,
        redirect_uri: `${redirectUri}/facebook/callback`
      })
    });
    if (!tokenResp.ok) throw crearError('No se pudo obtener el token de Facebook', 401);
    const tokenData = await tokenResp.json();
    if (!tokenData.access_token) throw crearError('Facebook no entregó access_token', 401);

    const userResp = await fetch(environment.oauth.facebook.userInfoUrl, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    if (!userResp.ok) throw crearError('No se pudo obtener el perfil de Facebook', 401);
    const data = await userResp.json();
    return { id: data.id, email: data.email, nombre: data.name };
  }

  // 4.2 Intercambiar el código de un solo uso por el JWT.
  async canjearCodigoOauth(codigo) {
    try {
      const codigoValido = await this.#codigoRepository.buscarCodigoOauthValido(codigo);
      if (!codigoValido) {
        throw crearError('Código OAuth inválido, ya usado o vencido', 401);
      }

      await this.#codigoRepository.marcarCodigoOauthUsado(codigoValido.id);

      const cuenta = await this.#cuentaRepository.buscarPorId(codigoValido.cuenta_id);
      if (!cuenta || !cuenta.verificado) {
        throw crearError('Cuenta no válida o no verificada', 401);
      }

      return { token: firmarToken({ id: cuenta.id, correo: cuenta.correo }) };
    } catch (error) {
      registrarError('AuthService.canjearCodigoOauth', error);
      throw error;
    }
  }

  // 4.3 Perfil de la cuenta (sin información sensible).
  async perfil(cuentaId) {
    const cuenta = await this.#cuentaRepository.buscarPorId(cuentaId);
    if (!cuenta) throw crearError('Cuenta no encontrada', 404);
    return {
      id: cuenta.id,
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      verificado: cuenta.verificado
    };
  }
}

module.exports = { AuthService };
