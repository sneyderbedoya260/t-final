import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { abrirLoginGoogle } from './src/services/googleAuth';
import { api } from './src/services/api';

const API_AUTH = 'https://srv-autenticacion-pk43.onrender.com/api/auth';
const API_GESTION = 'https://srv-gestion-f5e0.onrender.com/api';

function describirDetalleError(detalle) {
  if (typeof detalle === 'string') return detalle;
  if (!detalle || typeof detalle !== 'object') return String(detalle);

  const campo = detalle.campo || detalle.field || detalle.path || detalle.param;
  const mensaje = detalle.mensaje || detalle.message || detalle.msg || detalle.error;
  if (campo && mensaje) return `${campo}: ${mensaje}`;
  return mensaje || JSON.stringify(detalle);
}

function obtenerMensajeError(datos, mensajePredeterminado) {
  const mensaje = datos && (datos.mensaje || datos.error) || mensajePredeterminado;
  const detalles = datos && (datos.detalles || datos.details || datos.errors);
  const textoDetalles = Array.isArray(detalles)
    ? detalles.map(describirDetalleError).filter(Boolean).join('\n')
    : typeof detalles === 'string' ? detalles : '';

  return textoDetalles ? `${mensaje}\n${textoDetalles}` : mensaje;
}

export default function App() {
  const [pantalla, setPantalla] = useState('login');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [codigoVerificacion, setCodigoVerificacion] = useState('');
  const [token, setToken] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mostrarFormularioPersona, setMostrarFormularioPersona] = useState(false);
  const [primerNombrePersona, setPrimerNombrePersona] = useState('');
  const [segundoNombrePersona, setSegundoNombrePersona] = useState('');
  const [primerApellidoPersona, setPrimerApellidoPersona] = useState('');
  const [segundoApellidoPersona, setSegundoApellidoPersona] = useState('');
  const [fechaNacimientoPersona, setFechaNacimientoPersona] = useState('');
  const [ciudadPersona, setCiudadPersona] = useState('');
  const [guardandoPersona, setGuardandoPersona] = useState(false);
  const [aviso, setAviso] = useState(null);

  const mostrarAviso = (titulo, texto, tipo = 'error') => {
    setAviso({ titulo, texto, tipo });
  };

  const renderAviso = () => aviso ? (
    <View style={[s.aviso, aviso.tipo === 'exito' ? s.avisoExito : s.avisoError]}>
      <Text style={s.avisoTitulo}>{aviso.titulo}</Text>
      <Text style={s.avisoTexto}>{aviso.texto}</Text>
    </View>
  ) : null;

  useEffect(() => {
    const t = AsyncStorage.getItem('@autenticacion_token');
    t.then((tk) => { if (tk) setToken(tk); });
  }, []);

  const login = async () => {
    setAviso(null);
    if (!correo || !password) { mostrarAviso('Datos incompletos', 'Ingresa correo y contraseña.'); return; }
    setCargando(true);
    try {
      const r = await fetch(API_AUTH + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password })
      });
      const d = await r.json();
      if (r.ok && d.token) {
        await AsyncStorage.setItem('@autenticacion_token', d.token);
        setToken(d.token);
        setPantalla('home');
        await cargarUsuarios();
      } else {
        mostrarAviso('No se pudo iniciar sesión', d.mensaje || d.error || 'Credenciales incorrectas.');
      }
    } catch (e) {
      console.error('Error al iniciar sesión:', e);
      mostrarAviso('Error de conexión', 'No se pudo conectar con el servicio de autenticación.');
    } finally { setCargando(false); }
  };

  const iniciarGoogle = async () => {
    setAviso(null);
    setCargando(true);
    try {
      const resultado = await abrirLoginGoogle();
      if (!resultado) {
        mostrarAviso('Google', 'No se completó el inicio de sesión.');
        return;
      }

      let tokenGoogle = resultado.token;
      if (!tokenGoogle && resultado.codigo) {
        const respuesta = await api.canjearCodigoOauth(resultado.codigo);
        if (!respuesta.ok || !respuesta.datos.token) {
          mostrarAviso(
            'No se pudo validar Google',
            respuesta.datos.mensaje || respuesta.datos.error || 'No se pudo validar la sesión.'
          );
          return;
        }
        tokenGoogle = respuesta.datos.token;
      }

      if (!tokenGoogle) {
        mostrarAviso('Error de Google', 'Google no devolvió un código o token de acceso.');
        return;
      }

      await AsyncStorage.setItem('@autenticacion_token', tokenGoogle);
      setToken(tokenGoogle);
      setPantalla('home');
      await cargarUsuarios();
    } catch (e) {
      console.error('Error en inicio de sesión con Google:', e);
      mostrarAviso('Error de Google', 'No se pudo completar el inicio de sesión.');
    } finally {
      setCargando(false);
    }
  };

  const registrar = async () => {
    setAviso(null);
    if (!correo || !password || !nombre) { mostrarAviso('Datos incompletos', 'Completa todos los campos.'); return; }
    setCargando(true);
    try {
      const r = await fetch(API_AUTH + '/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, password, nombre })
      });
      const d = await r.json();
      if (r.ok) {
        setCodigoVerificacion('');
        setPantalla('verificar');
        mostrarAviso('Cuenta creada', d.mensaje || 'Se envió el código de verificación a tu correo.', 'exito');
      } else {
        const correoPendiente = r.status === 502;
        if (correoPendiente) {
          setCodigoVerificacion('');
          setPantalla('verificar');
        }
        mostrarAviso(
          correoPendiente ? 'Cuenta creada, correo pendiente' : 'No se pudo registrar',
          obtenerMensajeError(d, 'Error al crear la cuenta.')
        );
      }
    } catch (e) {
      console.error('Error al registrar cuenta:', e);
      mostrarAviso('Error de conexión', 'No se pudo conectar con el servicio de autenticación.');
    } finally { setCargando(false); }
  };

  const verificarCorreo = async () => {
    setAviso(null);
    const codigo = codigoVerificacion.trim();
    if (!/^\d{6}$/.test(codigo)) {
      mostrarAviso('Código inválido', 'Ingresa el código de 6 dígitos que recibiste por correo.');
      return;
    }

    setCargando(true);
    try {
      const resultado = await api.verificar(correo.trim(), codigo);
      if (resultado.ok) {
        setCodigoVerificacion('');
        setPantalla('login');
        mostrarAviso('Correo verificado', 'Ya puedes iniciar sesión.', 'exito');
      } else {
        mostrarAviso(
          'No se pudo verificar el correo',
          obtenerMensajeError(resultado.datos, 'Revisa el código e inténtalo de nuevo.')
        );
      }
    } catch (error) {
      console.error('Error al verificar el correo:', error);
      mostrarAviso('Error de conexión', 'No se pudo conectar con el servicio de autenticación.');
    } finally {
      setCargando(false);
    }
  };

  const reenviarCodigo = async () => {
    setAviso(null);
    const correoDestino = correo.trim();
    if (!correoDestino) {
      mostrarAviso('Correo requerido', 'Ingresa tu correo para solicitar el reenvío del código.');
      return;
    }

    setCargando(true);
    try {
      const resultado = await api.reenviarVerificacion(correoDestino);
      if (resultado.ok) {
        mostrarAviso(
          'Solicitud procesada',
          'Si la cuenta existe y no está verificada, recibirás un nuevo código. Revisa también la carpeta de spam.',
          'exito'
        );
      } else {
        mostrarAviso(
          'No se pudo reenviar el correo',
          obtenerMensajeError(resultado.datos, 'Inténtalo de nuevo más tarde.')
        );
      }
    } catch (error) {
      console.error('Error al reenviar el código:', error);
      mostrarAviso('Error de conexión', 'No se pudo contactar el servicio de autenticación.');
    } finally {
      setCargando(false);
    }
  };

  const abrirVerificacion = () => {
    const correoDestino = correo.trim();
    if (!correoDestino) {
      mostrarAviso('Correo requerido', 'Ingresa tu correo antes de confirmar el código.');
      return;
    }

    setCorreo(correoDestino);
    setCodigoVerificacion('');
    setAviso(null);
    setPantalla('verificar');
  };

  const diagnosticarToken = async (t) => {
    try {
      const resultado = await api.obtenerPerfil(t);
      if (resultado.ok) {
        return 'Autenticación acepta el token, pero Gestión lo rechaza. Revisa la configuración JWT_SECRET o si srv-gestion ejecuta el despliegue esperado.';
      }
      if (resultado.status === 401) {
        return 'Autenticación también rechaza el token. Cierra sesión e inicia sesión con Google nuevamente para obtener uno nuevo.';
      }
      return `No se pudo confirmar el token con autenticación (HTTP ${resultado.status}).`;
    } catch (error) {
      console.error('Error al comprobar el token con autenticación:', error);
      return 'No se pudo contactar el servicio de autenticación para comprobar el token.';
    }
  };

  const cargarUsuarios = async () => {
    const t = await AsyncStorage.getItem('@autenticacion_token');
    if (!t) {
      mostrarAviso('Sesión no disponible', 'Inicia sesión nuevamente para cargar las personas.');
      return false;
    }

    try {
      const r = await fetch(API_GESTION + '/usuarios', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t }
      });
      const d = await r.json();
      if (!r.ok) {
        const mensaje = r.status === 401
          ? await diagnosticarToken(t)
          : d.mensaje || d.error || 'El servicio de gestión rechazó la solicitud.';
        mostrarAviso('No se pudieron cargar las personas', mensaje);
        return false;
      }
      if (!Array.isArray(d)) {
        console.error('Respuesta inesperada al listar personas:', d);
        mostrarAviso('Error de respuesta', 'El servicio de gestión no devolvió una lista de personas.');
        return false;
      }
      setUsuarios(d);
      return true;
    } catch (e) {
      console.error('Error al cargar personas:', e);
      mostrarAviso('Error de conexión', 'No se pudo consultar el servicio de gestión.');
      return false;
    } finally { setCargando(false); }
  };

  const registrarPersona = async () => {
    setAviso(null);
    const primerNombre = primerNombrePersona.trim();
    const segundoNombre = segundoNombrePersona.trim();
    const primerApellido = primerApellidoPersona.trim();
    const segundoApellido = segundoApellidoPersona.trim();
    const fechaNacimiento = fechaNacimientoPersona.trim();
    const ciudadDomicilio = ciudadPersona.trim();

    if (!primerNombre || !primerApellido || !fechaNacimiento || !ciudadDomicilio) {
      mostrarAviso('Datos incompletos', 'Ingresa el primer nombre, primer apellido, fecha de nacimiento y ciudad.');
      return;
    }
    if (!token) {
      mostrarAviso('Sesión no disponible', 'Cierra sesión e inicia sesión nuevamente.');
      return;
    }

    setGuardandoPersona(true);
    try {
      const resultado = await api.crearUsuario(token, {
        primerNombre,
        segundoNombre,
        primerApellido,
        segundoApellido,
        fechaNacimiento,
        ciudadDomicilio
      });
      if (!resultado.ok) {
        const mensaje = resultado.status === 401
          ? await diagnosticarToken(token)
          : obtenerMensajeError(resultado.datos, 'Revisa los datos e inténtalo de nuevo.');
        mostrarAviso(
          'No se pudo registrar',
          mensaje
        );
        return;
      }

      setPrimerNombrePersona('');
      setSegundoNombrePersona('');
      setPrimerApellidoPersona('');
      setSegundoApellidoPersona('');
      setFechaNacimientoPersona('');
      setCiudadPersona('');
      setMostrarFormularioPersona(false);
      const listaActualizada = await cargarUsuarios();
      if (listaActualizada) {
        mostrarAviso('Registro exitoso', 'La persona se agregó a la lista.', 'exito');
      }
    } catch (error) {
      console.error('Error al registrar persona:', error);
      mostrarAviso('Error de conexión', 'No se pudo conectar con el servicio de gestión.');
    } finally {
      setGuardandoPersona(false);
    }
  };

  const cerrarSesion = async () => {
    await AsyncStorage.removeItem('@autenticacion_token');
    setToken(null);
    setPantalla('login');
  };

  const descargarReporte = async () => {
    setAviso(null);
    const t = await AsyncStorage.getItem('@autenticacion_token');
    if (!t) {
      mostrarAviso('Sesión no disponible', 'Inicia sesión para descargar el reporte.');
      return;
    }
    try {
      const r = await fetch(API_REPORTES + '/reportes/personas', {
        method: 'GET',
        headers: { 'Authorization': 'Bearer ' + t }
      });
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
        mostrarAviso('Descarga exitosa', 'El reporte se descargó correctamente.', 'exito');
      } else {
        mostrarAviso('No se pudo generar el reporte', 'El servicio rechazó la solicitud.');
      }
    } catch (e) {
      console.error('Error al descargar reporte:', e);
      mostrarAviso('Error de descarga', 'No se pudo descargar el reporte.');
    }
  };

  if (pantalla === 'login') {
    return (
      <ScrollView
        style={s.c}
        contentContainerStyle={s.loginContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.loginHeader}>
          <Text style={s.titulo}>Autenticación</Text>
          <Text style={s.subtitulo}>Inicia sesión</Text>
        </View>
        {renderAviso()}
        <View style={s.f}>
          <TextInput style={s.i} placeholder="Correo electrónico" value={correo} onChangeText={setCorreo} autoCapitalize="none" keyboardType="email-address" />
          <TextInput style={s.i} placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
          <TouchableOpacity style={s.b} onPress={login} disabled={cargando}><Text style={s.bt}>{cargando ? 'Ingresando...' : 'Ingresar'}</Text></TouchableOpacity>
          <View style={s.divider}>
            <View style={s.linea} />
            <Text style={s.lineaTexto}>o</Text>
            <View style={s.linea} />
          </View>
          <TouchableOpacity style={s.botonGoogle} onPress={iniciarGoogle} disabled={cargando}>
            <Text style={s.botonTextoGoogle}>{cargando ? 'Conectando...' : 'Continuar con Google'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.b} onPress={abrirVerificacion} disabled={cargando}>
            <Text style={s.bt}>Confirmar código</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={reenviarCodigo} disabled={cargando}>
            <Text style={s.btr}>{cargando ? 'Enviando...' : '¿No llegó el correo? Reenviar código'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={() => setPantalla('registro')}>
            <Text style={s.btr}>¿No tienes cuenta? Regístrate</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (pantalla === 'verificar') {
    return (
      <ScrollView style={s.c} keyboardShouldPersistTaps="handled">
        <View style={s.tc}>
          <Text style={s.titulo}>Verifica tu correo</Text>
          <Text style={s.subtitulo}>Ingresa el código enviado a {correo}.</Text>
        </View>
        {renderAviso()}
        <View style={s.f}>
          <TextInput
            style={s.i}
            placeholder="Código de 6 dígitos"
            value={codigoVerificacion}
            onChangeText={(valor) => setCodigoVerificacion(valor.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            maxLength={6}
            editable={!cargando}
          />
          <TouchableOpacity style={s.b} onPress={verificarCorreo} disabled={cargando}>
            <Text style={s.bt}>{cargando ? 'Verificando...' : 'Confirmar código'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={reenviarCodigo} disabled={cargando}>
            <Text style={s.btr}>{cargando ? 'Enviando...' : 'Reenviar código'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={() => setPantalla('login')} disabled={cargando}>
            <Text style={s.btr}>Volver al inicio de sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  if (pantalla === 'registro') {
    return (
      <ScrollView style={s.c}>
        <View style={s.tc}>
          <Text style={s.titulo}>Crear cuenta</Text>
          <Text style={s.subtitulo}>Regístrate gratis</Text>
        </View>
        {renderAviso()}
        <View style={s.f}>
          <TextInput style={s.i} placeholder="Nombre completo" value={nombre} onChangeText={setNombre} />
          <TextInput style={s.i} placeholder="Correo electrónico" value={correo} onChangeText={setCorreo} autoCapitalize="none" keyboardType="email-address" />
          <TextInput style={s.i} placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry />
          <Text style={s.textoAyuda}>Mínimo 8 caracteres, con una mayúscula, una minúscula y un número.</Text>
          <TouchableOpacity style={s.b} onPress={registrar} disabled={cargando}><Text style={s.bt}>{cargando ? 'Registrando...' : 'Crear cuenta'}</Text></TouchableOpacity>
          <TouchableOpacity style={s.br} onPress={() => setPantalla('login')}>
            <Text style={s.btr}>Ya tengo cuenta, iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Pantalla HOME
  return (
    <ScrollView style={s.c}>
      <View style={s.header}>
        <Text style={s.titulo}>Gestión de Personal</Text>
        <TouchableOpacity style={s.botonSalir} onPress={cerrarSesion}><Text style={s.botonTextoSalir}>Cerrar sesión</Text></TouchableOpacity>
      </View>
      {renderAviso()}
      {cargando ? (
        <View style={s.cargando}><Text>Cargando...</Text></View>
      ) : (
        <View style={s.listaContainer}>
          <TouchableOpacity
            style={s.botonAgregarPersona}
            onPress={() => setMostrarFormularioPersona(!mostrarFormularioPersona)}
          >
            <Text style={s.botonTextoAgregarPersona}>
              {mostrarFormularioPersona ? 'Cancelar' : 'Registrar persona'}
            </Text>
          </TouchableOpacity>
          {mostrarFormularioPersona && (
            <View style={s.formularioPersona}>
              <Text style={s.subtitulo}>Nueva persona</Text>
              <TextInput
                style={s.i}
                placeholder="Primer nombre *"
                value={primerNombrePersona}
                onChangeText={setPrimerNombrePersona}
                autoCapitalize="words"
                editable={!guardandoPersona}
              />
              <TextInput
                style={s.i}
                placeholder="Segundo nombre (opcional)"
                value={segundoNombrePersona}
                onChangeText={setSegundoNombrePersona}
                autoCapitalize="words"
                editable={!guardandoPersona}
              />
              <TextInput
                style={s.i}
                placeholder="Primer apellido *"
                value={primerApellidoPersona}
                onChangeText={setPrimerApellidoPersona}
                autoCapitalize="words"
                editable={!guardandoPersona}
              />
              <TextInput
                style={s.i}
                placeholder="Segundo apellido (opcional)"
                value={segundoApellidoPersona}
                onChangeText={setSegundoApellidoPersona}
                autoCapitalize="words"
                editable={!guardandoPersona}
              />
              <TextInput
                style={s.i}
                placeholder="Fecha de nacimiento (AAAA-MM-DD) *"
                value={fechaNacimientoPersona}
                onChangeText={setFechaNacimientoPersona}
                editable={!guardandoPersona}
              />
              <TextInput
                style={s.i}
                placeholder="Ciudad de domicilio *"
                value={ciudadPersona}
                onChangeText={setCiudadPersona}
                autoCapitalize="words"
                editable={!guardandoPersona}
              />
              <Text style={s.textoAyuda}>La edad se calcula a partir de la fecha de nacimiento.</Text>
              <TouchableOpacity
                style={s.b}
                onPress={registrarPersona}
                disabled={guardandoPersona}
              >
                <Text style={s.bt}>{guardandoPersona ? 'Guardando...' : 'Guardar persona'}</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={s.subtitulo}>Personas registradas ({usuarios.length})</Text>
          {usuarios.length === 0 ? (
            <Text style={s.listaVacia}>Aún no hay personas registradas.</Text>
          ) : (
            <FlatList
              data={usuarios}
              keyExtractor={(item) => String(item.id || Math.random())}
              renderItem={({ item }) => (
                <View style={s.tarjeta}>
                  <Text style={s.nombreTarjeta}>{item.nombreCompleto}</Text>
                  <Text style={s.detalleTarjeta}>{item.ciudadDomicilio} • Edad: {item.edad}</Text>
                </View>
              )}
            />
          )}
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  loginContent: { flexGrow: 1, paddingBottom: 24 },
  loginHeader: { alignItems: 'center', marginTop: 40, marginBottom: 24 },
  tc: { alignItems: 'center', marginTop: 80, marginBottom: 40 },
  t: { fontSize: 32, fontWeight: 'bold', color: '#1a3c5a' },
  s: { fontSize: 18, color: '#666', marginTop: 8 },
  f: { gap: 15 },
  i: { backgroundColor: '#fff', padding: 15, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 16 },
  textoAyuda: { color: '#666', fontSize: 13, marginTop: -8 },
  b: { backgroundColor: '#1a3c5a', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  bt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  br: { marginTop: 15, alignItems: 'center' },
  btr: { color: '#1a3c5a', fontSize: 14, fontWeight: '600' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
  linea: { flex: 1, height: 1, backgroundColor: '#ddd' },
  lineaTexto: { color: '#999', marginHorizontal: 10 },
  botonGoogle: { backgroundColor: '#4285f4', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  botonTextoGoogle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: '#1a3c5a' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  botonSalir: { backgroundColor: '#e74c3c', padding: 10, borderRadius: 8 },
  botonTextoSalir: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  aviso: { padding: 12, borderRadius: 8, marginBottom: 16, borderWidth: 1 },
  avisoError: { backgroundColor: '#fdecea', borderColor: '#e8a39c' },
  avisoExito: { backgroundColor: '#e8f5e9', borderColor: '#9ac99d' },
  avisoTitulo: { fontWeight: 'bold', marginBottom: 4, color: '#333' },
  avisoTexto: { color: '#333' },
  botonAgregarPersona: { backgroundColor: '#1a3c5a', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 16 },
  botonTextoAgregarPersona: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  formularioPersona: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 20, gap: 12 },
  listaVacia: { color: '#666', fontSize: 15, paddingVertical: 12 },
  subtitulo: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 15 },
  listaContainer: { paddingBottom: 20 },
  tarjeta: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 12 },
  nombreTarjeta: { fontSize: 18, fontWeight: 'bold', color: '#1a3c5a', marginBottom: 5 },
  detalleTarjeta: { fontSize: 14, color: '#666' },
  cargando: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});