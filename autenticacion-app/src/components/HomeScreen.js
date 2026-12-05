import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList, ScrollView } from 'react-native';
import { api } from '../services/api';
import { obtenerToken, borrarToken } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    cargarToken();
    cargarUsuarios();
  }, []);

  const cargarToken = async () => {
    const t = await obtenerToken();
    setToken(t);
  };

  const cargarUsuarios = async () => {
    const t = await obtenerToken();
    if (!t) return;

    try {
      const { ok, datos } = await api.listarUsuarios(t);
      if (ok) {
        setUsuarios(datos);
      } else {
        Alert.alert('Error', datos.mensaje || 'No se pudieron cargar las personas');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  const cerrarSesion = async () => {
    await borrarToken();
    navigation.replace('Login');
  };

  const descargarReporte = async () => {
    const t = await obtenerToken();
    if (!t) {
      Alert.alert('Error', 'No hay sesión activa');
      return;
    }

    try {
      const r = await api.descargarReporte(t);
      if (r.ok) {
        const buffer = await r.arrayBuffer();
        const blob = new Blob([buffer], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'reporte_personas.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        Alert.alert('Éxito', 'Reporte descargado correctamente');
      } else {
        const err = await r.json();
        Alert.alert('Error', err.mensaje || 'No se pudo generar el reporte');
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo descargar el reporte');
    }
  };

  return (
    <ScrollView style={styles.contenedor}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Gestión de Personal</Text>
        <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
          <Text style={styles.botonTextoSalir}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      {cargando ? (
        <View style={styles.cargando}>
          <Text>Cargando...</Text>
        </View>
      ) : (
        <View style={styles.listaContainer}>
          <Text style={styles.subtitulo}>Personas registradas ({usuarios.length})</Text>
          <FlatList
            data={usuarios}
            keyExtractor={(item) => String(item.id ?? item._id || Math.random())}
            renderItem={({ item }) => (
              <View style={styles.tarjeta}>
                <Text style={styles.nombreTarjeta}>{item.nombreCompleto || `${item.nombre} ${item.apellido}`}</Text>
                <Text style={styles.detalleTarjeta}>{item.ciudadDomicilio} • Edad: {item.edad}</Text>
              </View>
            )}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a3c5a',
  },
  botonSalir: {
    backgroundColor: '#e74c3c',
    padding: 10,
    borderRadius: 8,
  },
  botonTexto