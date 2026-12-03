// Cliente HTTP para consultar al microservicio de gestión de personal.
// Usa fetch nativo de Node.js 18+ (no requiere dependencias externas).
// Patrón Decorator: la función base se envuelve con reintentos para tolerar
// demoras o caídas temporales del servicio dependiente (numeral 6.3 / 9.3).

const TIEMPO_ESPERA_MS = 10000; // 10 s de espera por petición (Render gratuito se suspende)

function crearCabeceras(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  };
}

// Función base: consulta un endpoint de gestión reenviando el token del usuario.
async function obtener(url, token) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TIEMPO_ESPERA_MS);

  try {
    const respuesta = await fetch(url, {
      method: 'GET',
      headers: crearCabeceras(token),
      signal: controlador.signal
    });

    if (!respuesta.ok) {
      const cuerpo = await respuesta.text().catch(() => '');
      const error = new Error(`Gestion respondió ${respuesta.status}: ${cuerpo}`);
      error.statusCode = respuesta.status >= 500 ? 502 : 503;
      throw error;
    }

    const contentType = respuesta.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return await respuesta.json();
    }
    return await respuesta.text();
  } finally {
    clearTimeout(temporizador);
  }
}

// Decorator: añade reintentos (con backoff) a una función de consulta.
function conReintentos(fn, maxIntentos = 3) {
  return async (...args) => {
    let ultimoError;
    for (let intento = 1; intento <= maxIntentos; intento++) {
      try {
        return await fn(...args);
      } catch (error) {
        ultimoError = error;
        // No reintentar errores de cliente (4xx) salvo 429/5xx
        if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500 && error.statusCode !== 429) {
          throw error;
        }
        if (intento < maxIntentos) {
          await new Promise(resolve => setTimeout(resolve, 1000 * intento)); // backoff 1s, 2s
        }
      }
    }
    throw ultimoError;
  };
}

module.exports = { obtener, conReintentos };
