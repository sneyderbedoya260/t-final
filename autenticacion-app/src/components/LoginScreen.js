import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { api } from '../services/api';
import { guardarToken } from '../utils/storage';

export default function LoginScreen({ navigation }) {
  const [c, setC] = useState('');
  const [p, setP] = useState('');
  const [cargando, setCargando] = useState(false);

  const GOOGLE_CLIENT_ID = 'TU_GOOGLE_CLIENT_ID_AQUI';
  const REDIRECT_URI = 'https://srv-autenticacion-pk43.onrender.com/api/auth/google/callback';

  const h = async () => {
    if (!c || !p) { Alert.alert('Error', 'Ingresa correo y contraseña'); return; }
    setCargando(true);
    try {
      const { ok, datos } = await api.login(c, p);
      if (ok && datos.token) {
        await guardarToken(datos.token);
        navigation.replace('Home');
      } else {
        Alert.alert('Error', datos.mensaje || 'Credenciales incorrectas');
      }
    } catch (e) { Alert.alert('Error', 'No se pudo conectar'); } finally { setCargando(false); }
  };

  const iniciarGoogle = async () => {
    setCargando(true);
    try {
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code&scope=openid%20email%20profile`;
      const result = await WebBrowser.authenticateAsync(authUrl, REDIRECT_URI);

      if (result.type === 'success') {
        const codigo = result.code;
        const r = await api.canjearCodigoOauth(codigo);
        if (r.ok && datos.token) {
          await guardarToken(datos.token);
          navigation.replace('Home');
        } else {
          Alert.alert('Error', datos.mensaje || 'Error al autenticar con Google');
        }
      } else {
        Alert.alert('Error', 'El usuario canceló el inicio de sesión');
      }
    } catch (e) {
      Alert.alert('Error', 'Error en el flujo de Google OAuth');
    } finally { setCargando(false); }
  };

  return (
    <View style={styles.contenedor}>
      <View style={styles.tituloContainer}>
        <Text style={styles.titulo}>Autenticación</Text>
        <Text style={styles.subtitulo}>Inicia sesión</Text>
      </View>

      <View style={styles.formulario}>
        <TextInput style={styles.input} placeholder="Correo electrónico" value={c} onChangeText={setC} autoCapitalize="none" keyboardType="email-address" />
        <TextInput style={styles.input} placeholder="Contraseña" value={p} onChangeText={setP} secureTextEntry />
        <TouchableOpacity style={styles.boton} onPress={h} disabled={cargando}>
          <Text style={styles.botonTexto}>{cargando ? 'Ingresando...' : 'Ingresar'}</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.linea} />
          <Text style={styles.lineaTexto}>o</Text>
          <View style={styles.linea} />
        </View>

        <TouchableOpacity style={styles.botonGoogle} onPress={iniciarGoogle} disabled={cargando}>
          <Text style={styles.botonTextoGoogle}>Iniciar con Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonRegistro} onPress={() => navigation.navigate('Registro')}>
          <Text style={styles.botonTextoRegistro}>¿No tienes cuenta? Regístrate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  tc: { alignItems: 'center', marginTop: 80, marginBottom: 40 },
  t: { fontSize: 32, fontWeight: 'bold', color: '#1a3c5a' },
  s: { fontSize: 18, color: '#666', marginTop: 8 },
  f: { gap: 15 },
  i: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
  b: { backgroundColor: '#1a3c5a', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  bt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  br: { marginTop: 15, alignItems: 'center' },
  btr: { color: '#1a3c5a', fontSize: 14, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
  linea: { flex: 1, height: 1, backgroundColor: '#ddd' },
  lineaTexto: { color: '#999', marginHorizontal: 10 },
  botonGoogle: { backgroundColor: '#4285f4', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  botonTextoGoogle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});