  import React, { useState } from 'react';
  import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
  import { api } from '../services/api';

  export default function RegisterScreen({ navigation }) {
    const [nombre, setNombre] = useState('');
    const [correo, setCorreo] = useState('');
    const [password, setPassword] = useState('');
    const [cargando, setCargando] = useState(false);

    const registrar = async () => {
      if (!nombre || !correo || !password) return Alert.alert('Error', 'Todos los campos son obligatorios');
      if (password.length < 8) return Alert.alert('Error', 'La contraseña debe tener mínimo 8 caracteres');
      setCargando(true);
      try {
        const { ok, datos } = await api.registro(correo.trim(), password, nombre.trim());
        if (ok) {
          Alert.alert('Cuenta creada', 'Te enviamos un código de verificación a tu correo.');
          navigation.replace('Verificar', { correo: correo.trim() });
        } else {
          Alert.alert('Error', datos.mensaje || datos.error || 'Error al registrar');
        }
      } catch (e) {
        Alert.alert('Error', 'No se pudo conectar al servidor');
      } finally { setCargando(false); }
    };

    return (
      <ScrollView style={s.c} keyboardShouldPersistTaps="handled">
        <View style={s.tc}>
          <Text style={s.t}>Crear cuenta</Text>
          <Text style={s.s}>Regístrate gratis</Text>
        </View>
        <View style={s.f}>
          <TextInput style={s.i} placeholder="Nombre completo" value={nombre} onChangeText={setNombre} />
          <TextInput style={s.i} placeholder="Correo electrónico" value={correo} onChangeText={setCorreo}
            autoCapitalize="none" keyboardType="email-address" />
          <TextInput style={s.i} placeholder="Contraseña (mínimo 8 caracteres)" value={password}
            onChangeText={setPassword} secureTextEntry />
          <TouchableOpacity style={s.b} onPress={registrar} disabled={cargando}>
            {cargando ? <ActivityIndicator color="#fff" /> : <Text style={s.bt}>Crear cuenta</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={() => navigation.navigate('Login')}>
            <Text style={s.btr}>Ya tengo cuenta, iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  const s = StyleSheet.create({
    c: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
    tc: { alignItems: 'center', marginTop: 60, marginBottom: 30 },
    t: { fontSize: 32, fontWeight: 'bold', color: '#1a3c5a' },
    s: { fontSize: 18, color: '#666', marginTop: 8 },
    f: { gap: 15 },
    i: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
    b: { backgroundColor: '#1a3c5a', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    bt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    br: { marginTop: 15, alignItems: 'center' },
    btr: { color: '#1a3c5a', fontSize: 14, fontWeight: '600' },
  });
