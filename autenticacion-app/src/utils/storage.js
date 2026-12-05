import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@autenticacion_token';

export const guardarToken = async (token) => {
  try { await AsyncStorage.setItem(KEY, token); } catch (e) { console.error('guardarToken', e); }
};
export const obtenerToken = async () => {
  try { return await AsyncStorage.getItem(KEY); } catch (e) { console.error('obtenerToken', e); return null; }
};
export const borrarToken = async () => {
  try { await AsyncStorage.removeItem(KEY); } catch (e) { console.error('borrarToken', e); }
};
