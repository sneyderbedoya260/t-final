// ===== URLs de los microservicios en Render =====
export const API_AUTH = 'https://srv-autenticacion-pk43.onrender.com/api/auth';
export const API_GESTION = 'https://srv-gestion-f5e0.onrender.com/api';
export const API_REPORTES = 'https://srv-reportes.onrender.com/api';

// Render (plan gratis) duerme los servicios: la primera petición puede tardar ~50 s.
export const TIMEOUT_MS = 60000;

// Campo que espera POST /api/auth/oauth/token (validado contra authController.oauthToken).
export const CAMPO_CODIGO_OAUTH = 'codigo';
