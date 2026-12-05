import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { API_AUTH } from '../config';

WebBrowser.maybeCompleteAuthSession();

/**
 * Abre GET /api/auth/google en el navegador del sistema.
 *
 * El backend debe terminar en el callback de la app, agregando el código como query param.
 * En web, configure APP_REDIRECT_URL con el origen de la app y /auth
 * (por ejemplo, http://localhost:19006/auth). En builds nativos use el esquema de app.
 * Si apunta a /api/auth/oauth/resultado, el navegador muestra esa página y no vuelve a la app.
 */
export async function abrirLoginGoogle() {
  const redirectUrl = Linking.createURL('auth');
  const res = await WebBrowser.openAuthSessionAsync(API_AUTH + '/google', redirectUrl);

  if (res.type === 'success' && res.url) {
    const { queryParams } = Linking.parse(res.url);
    return { codigo: queryParams?.codigo || queryParams?.code || null, token: queryParams?.token || null };
  }
  return null;
}
