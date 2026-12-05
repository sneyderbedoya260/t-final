import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { api } from '../services/api';

export default function VerifyScreen({ navigation, route }) {
  const correo = route.params?.correo || '';
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);

  const verificar = async () => {
    if (codigo.length !== 6) return Alert.alert('Error', 'El código tiene 6 dígitos');
    setCargando(true);
    try {
      const { ok, datos } = await api.verificar(correo, codigo);
      if (ok) {
        Alert.alert('Listo', 'Correo verificado. Ya puedes iniciar sesión.');
        navigation.replace('Login');
      } else {
        Alert.alert('Error', datos.mensaje || datos.error || 'Código incorrecto');
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo conectar al servidor');
    } finally { setCargando(false); }
  };

  const reenviar = async () => {
    try {
      const { ok, datos } = await api.reenviarVerificacion(correo);
      Alert.alert(ok ? 'Enviado' : 'Error', ok ? 'Te enviamos un nuevo código.' : (datos.mensaje || datos.error || 'No se pudo reenviar'));
    } catch (e) {
      Alert.alert('Error', 'No se pudo conectar al servidor');
    }
  };

  return (
    <View style={s.c}>
      <View style={s.tc}>
        <Text style={s.t}>Verifica tu correo</Text>
        <Text style={s.s}>Código enviado a {correo}</Text>
      </View>
      <View style={s.f}>
        <TextInput style={[s.i, s.codigo]} placeholder="000000" value={codigo} onChangeText={setCodigo}
          keyboardType="number-pad" maxLength={6} />
        <TouchableOpacity style={s.b} onPress={verificar} disabled={cargando}>
          {cargando ? <ActivityIndicator color="#fff" /> : <Text style={s.bt}>Verificar</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={s.br} onPress={reenviar}><Text style={s.btr}>Reenviar código</Text></TouchableOpacity>
        <TouchableOpacity style={s.br} onPress={() => navigation.replace('Login')}><Text style={s.btr}>Volver al inicio</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  tc: { alignItems: 'center', marginTop: 80, marginBottom: 30 },
  t: { fontSize: 28, fontWeight: 'bold', color: '#1a3c5a' },
  s: { fontSize: 15, color: '#666', marginTop: 8, textAlign: 'center' },
  f: { gap: 15 },
  i: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
  codigo: { textAlign: 'center', fontSize: 28, letterSpacing: 8 },
  b: { backgroundColor: '#1a3c5a', padding: 15, borderRadius: 8, alignItems: 'center' },
  bt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  br: { marginTop: 10, alignItems: 'center' },
  btr: { color: '#1a3c5a', fontSize: 14, fontWeight: '600' },
});
