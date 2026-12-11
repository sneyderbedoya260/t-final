// Controlador de autenticación: traduce la petición HTTP en llamadas al service.
// Implementa Strategy y Factory Method: crea la estrategia según el método de ingreso.
const { AuthService } = require('../services/authService');
const { AuthStrategyFactory } = require('../services/authStrategyFactory');
const { crearError } = require('../utils/helpers');
const { elegirRedireccion, leerDestinoDelState, agregarParametros } = require('../utils/oauthRedirect');

const authService = new AuthService();
const strategyFactory = new AuthStrategyFactory();
const environment = require('../config/environment');

// Opciones para validar a dónde se puede volver después de OAuth
const opcionesRedireccion = () => ({
  appRedirectUrl: environment.oauth.appRedirectUrl,
  appScheme: environment.oauth.appScheme
});

// GET /api/auth/<proveedor>?redirect=... -> guarda el destino (si está permitido) y va al proveedor
function iniciarProveedor(proveedor) {
  return async (req, res, next) => {
    try {
      const destino = elegirRedireccion(req.query.redirect, opcionesRedireccion());
      const { authUrl } = await authService.iniciarOauth(proveedor, destino);
      res.redirect(authUrl);
    } catch (error) {
      next(error);
    }
  };
}

// GET /api/auth/<proveedor>/callback -> crea el código de un solo uso y vuelve a la web o a la app
function callbackProveedor(proveedor, nombre) {
  return async (req, res, next) => {
    try {
      const { code, state, error: errorParam, error_description } = req.query;
      const destino = elegirRedireccion(leerDestinoDelState(state), opcionesRedireccion());
      const esApp = destino !== environment.oauth.appRedirectUrl;

      if (errorParam) {
        // En la app se vuelve con el error para que se cierre el navegador
        if (esApp) return res.redirect(agregarParametros(destino, { error: error_description || errorParam }));
        throw crearError(`El usuario canceló o ${nombre} devolvió un error: ${error_description || errorParam}`, 400);
      }
      if (!code) throw crearError(`Falta el código de autorización de ${nombre}`, 400);
      const resultado = await authService.manejarCallbackOauth(proveedor, code, state);
      res.redirect(agregarParametros(destino, { codigo: resultado.codigoOauth }));
    } catch (error) {
      next(error);
    }
  };
}

// POST /api/auth/registro
async function registrar(req, res, next) {
  try {
    const { correo, password, nombre } = req.body;
    const resultado = await authService.registrar({ correo, password, nombre });
    res.status(201).json({
      mensaje: 'Cuenta creada. Se envió el código de verificación al correo.',
      cuenta: resultado.cuenta
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/verificar (código)
async function verificarCodigo(req, res, next) {
  try {
    const { correo, codigo } = req.body;
    const resultado = await authService.verificarCodigo({ correo, codigo });
    res.status(200).json({
      mensaje: 'Cuenta verificada correctamente.',
      cuenta: resultado.cuenta
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/verificar (enlace) ?token=...
async function verificarEnlace(req, res, next) {
  try {
    const { token } = req.query;
    if (!token) throw crearError('Falta el token de verificación', 400);
    const resultado = await authService.verificarEnlace(token);
    res.status(200).json({
      mensaje: 'Cuenta verificada correctamente mediante el enlace.',
      cuenta: resultado.cuenta
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/reenviar-verificacion
async function reenviarVerificacion(req, res, next) {
  try {
    const { correo } = req.body;
    await authService.reenviarVerificacion({ correo });
    res.status(200).json({ mensaje: 'Se reenvió el código de verificación al correo.' });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { correo, password } = req.body;
    const cuenta = await authService.login({ correo, password });
    const token = require('../utils/token').firmarToken(cuenta);
    res.status(200).json({
      mensaje: 'Inicio de sesión exitoso.',
      token,
      cuenta: { id: cuenta.id, correo: cuenta.correo, nombre: cuenta.nombre }
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/google
const googleAuth = iniciarProveedor('google');

// GET /api/auth/google/callback
const googleCallback = callbackProveedor('google', 'Google');

// GET /api/auth/facebook
const facebookAuth = iniciarProveedor('facebook');

// GET /api/auth/facebook/callback
const facebookCallback = callbackProveedor('facebook', 'Facebook');

// POST /api/auth/oauth/token
async function oauthToken(req, res, next) {
  try {
    const { codigo } = req.body;
    const resultado = await authService.canjearCodigoOauth(codigo);
    res.status(200).json({
      mensaje: 'Código canjeado por token.',
      token: resultado.token
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/oauth/resultado ?codigo=...
async function oauthResultado(req, res, next) {
  try {
    const { codigo } = req.query;
    res.status(200).send(`
      <html><body style="font-family:sans-serif;text-align:center;padding:2rem">
        <h2>Resultado de OAuth</h2>
        <p>Código de un solo uso recibido:</p>
        <code style="font-size:1.2rem;background:#f0f0f0;padding:0.5rem;border-radius:4px">${codigo || '—'}</code>
        <p>Cámbialo por el JWT llamando a POST /api/auth/oauth/token con { "codigo": "<codigo>" }.</p>
      </body></html>
    `);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/perfil (requiere token)
async function perfil(req, res, next) {
  try {
    const resultado = await authService.perfil(req.cuenta.id);
    res.status(200).json(resultado);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registrar,
  verificarCodigo,
  verificarEnlace,
  reenviarVerificacion,
  login,
  googleAuth,
  googleCallback,
  facebookAuth,
  facebookCallback,
  oauthToken,
  oauthResultado,
  perfil
};
