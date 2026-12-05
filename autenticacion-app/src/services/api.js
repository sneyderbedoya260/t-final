const API_AUTH = 'https://srv-autenticacion-pk43.onrender.com/api/auth';
const API_GESTION = 'https://srv-gestion-f5e0.onrender.com/api';
const API_REPORTES = 'https://srv-reportes.onrender.com/api';

// El campo del código OAuth debe ser exactamente "codigo" según tu backend
const CAMPO_CODIGO_OAUTH = 'codigo';
const TIMEOUT_MS = 10000;

const json = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

const conToken = (token) => ({
  headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
});

export const api = {
  // ---------- AUTENTICACIÓN ----------
  async login(correo, password) {
    const r = await fetch(API_AUTH + '/login', json({ correo, password }));
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async registro(correo, password, nombre) {
    const r = await fetch(API_AUTH + '/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password, nombre })
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async verificar(correo, codigo) {
    const r = await fetch(API_AUTH + '/verificar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, codigo })
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async reenviarVerificacion(correo) {
    const r = await fetch(API_AUTH + '/reenviar-verificacion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo })
    });
    const d = await r.json();
    return { ok: r.ok, status: r.status, datos: d };
  },
  async canjearCodigoOauth(codigo) {
    const r = await fetch(API_AUTH + '/oauth/token', json({ [CAMPO_CODIGO_OAUTH]: codigo }));
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async obtenerPerfil(token) {
    const r = await fetch(API_AUTH + '/perfil', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    });
    const d = await r.json();
    return { ok: r.ok, status: r.status, datos: d };
  },

  // ---------- GESTIÓN ----------
  async listarUsuarios(token) {
    const r = await fetch(API_GESTION + '/usuarios', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async crearUsuario(token, datosUsuario) {
    const r = await fetch(API_GESTION + '/usuarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(datosUsuario)
    });
    const d = await r.json();
    return { ok: r.ok, status: r.status, datos: d };
  },
  async listarTelefonos(token) {
    const r = await fetch(API_GESTION + '/telefonos', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async crearTelefono(token, telefono) {
    const r = await fetch(API_GESTION + '/telefonos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(telefono)
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async listarRedesSociales(token) {
    const r = await fetch(API_GESTION + '/redes-sociales', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async crearRedSocial(token, redSocial) {
    const r = await fetch(API_GESTION + '/redes-sociales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(redSocial)
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async listarPerfilesSociales(token) {
    const r = await fetch(API_GESTION + '/perfiles-sociales', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },
  async crearPerfilSocial(token, perfil) {
    const r = await fetch(API_GESTION + '/perfiles-sociales', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify(perfil)
    });
    const d = await r.json();
    return { ok: r.ok, datos: d };
  },

  // ---------- REPORTES ----------
  async descargarReporte(token) {
    const r = await fetch(API_REPORTES + '/reportes/personas', {
      method: 'GET',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    return r;
  }
};