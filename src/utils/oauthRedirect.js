// Decide a dónde volver después del inicio de sesión con Google o Facebook.
// - En la web se vuelve a APP_REDIRECT_URL (como siempre).
// - En la app del celular se vuelve al esquema propio de la app (por ejemplo autenticacionapp://auth),
//   que la app pide con ?redirect=... al abrir /api/auth/google.
// El destino viaja dentro del "state" de OAuth y se vuelve a validar en el callback,
// así nadie puede usar el servicio para mandar el código a una dirección ajena.
const crypto = require('crypto');

// true si la dirección es la de la web o usa el esquema de la app
function esRedireccionPermitida(url, { appRedirectUrl, appScheme }) {
  if (typeof url !== 'string' || !url.trim()) return false;
  if (url === appRedirectUrl) return true;
  if (!appScheme) return false;
  try {
    return new URL(url).protocol === `${appScheme.toLowerCase()}:`;
  } catch {
    return false;
  }
}

// Devuelve el destino pedido si está permitido; si no, la dirección de la web
function elegirRedireccion(solicitada, opciones) {
  return esRedireccionPermitida(solicitada, opciones) ? solicitada : opciones.appRedirectUrl;
}

// state = <aleatorio>.<destino en base64url>
function crearState(destino) {
  const aleatorio = crypto.randomBytes(16).toString('hex');
  if (!destino) return aleatorio;
  return `${aleatorio}.${Buffer.from(destino, 'utf8').toString('base64url')}`;
}

// Lee el destino guardado en el state (o null si no trae uno)
function leerDestinoDelState(state) {
  if (typeof state !== 'string') return null;
  const punto = state.indexOf('.');
  if (punto === -1) return null;
  try {
    return Buffer.from(state.slice(punto + 1), 'base64url').toString('utf8') || null;
  } catch {
    return null;
  }
}

// Agrega parámetros a la dirección de regreso (con ? o & según corresponda)
function agregarParametros(url, parametros) {
  const consulta = new URLSearchParams(parametros).toString();
  return `${url}${url.includes('?') ? '&' : '?'}${consulta}`;
}

module.exports = {
  esRedireccionPermitida,
  elegirRedireccion,
  crearState,
  leerDestinoDelState,
  agregarParametros
};
