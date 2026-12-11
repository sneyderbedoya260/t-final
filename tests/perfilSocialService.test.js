const { test } = require('node:test');
const assert = require('node:assert/strict');

process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'postgres';
process.env.DB_PASSWORD = 'test';
process.env.DB_SSL = 'false';
process.env.JWT_SECRET = 'test-secret-for-perfil-service';

const { PerfilSocialService } = require('../src/services/perfilSocialService');
const { PerfilSocialRepository } = require('../src/repositories/perfilSocialRepository');

// Base de datos falsa en memoria con un perfil (red 2, persona 1) ya guardado
function simularRepositorio() {
  const filas = new Map([['2/1', { redsocialid: 2, usuarioid: 1, urlperfil: 'https://x.com/ana' }]]);
  const fila = (redSocialId, usuarioId, urlPerfil) => ({
    redsocialid: redSocialId, redsocialnombre: 'Red ' + redSocialId, redsocialurl: 'https://red.example.com',
    usuarioid: usuarioId, usuarioprimernombre: 'Ana', usuarioprimerapellido: 'Pérez', urlperfil: urlPerfil
  });
  const llamadas = [];
  const originales = {};
  const reemplazos = {
    existeDuplicado: async (r, u) => { llamadas.push(['existeDuplicado', r, u]); return filas.has(`${r}/${u}`); },
    insertar: async (perfil) => {
      const r = perfil.redSocial; const u = perfil.usuario;
      llamadas.push(['insertar', r, u]);
      filas.set(`${r}/${u}`, { urlperfil: perfil.urlPerfil });
    },
    buscarPorIds: async (r, u) => {
      llamadas.push(['buscarPorIds', r, u]);
      const guardada = filas.get(`${r}/${u}`);
      return guardada ? fila(Number(r), Number(u), guardada.urlperfil) : null;
    },
    actualizar: async (r, u, url) => { llamadas.push(['actualizar', r, u]); filas.set(`${r}/${u}`, { urlperfil: url }); },
    eliminar: async (r, u) => { llamadas.push(['eliminar', r, u]); filas.delete(`${r}/${u}`); }
  };
  for (const [nombre, funcion] of Object.entries(reemplazos)) {
    originales[nombre] = PerfilSocialRepository.prototype[nombre];
    PerfilSocialRepository.prototype[nombre] = funcion;
  }
  const restaurar = () => Object.assign(PerfilSocialRepository.prototype, originales);
  return { filas, llamadas, restaurar };
}

test('crear un perfil lo devuelve con su red y su persona (no responde 404)', async (t) => {
  const bd = simularRepositorio();
  t.after(bd.restaurar);

  const perfil = await new PerfilSocialService().crear({ redSocialId: 3, usuarioId: 1, urlPerfil: 'https://instagram.com/ana' });
  const json = perfil.toJSON();

  assert.equal(json.redSocialId, 3);
  assert.equal(json.usuarioId, 1);
  assert.equal(json.urlPerfil, 'https://instagram.com/ana');
  assert.equal(json.redSocial.nombre, 'Red 3');
  assert.deepEqual(bd.llamadas.find(([n]) => n === 'buscarPorIds'), ['buscarPorIds', 3, 1]);
});

test('crear un perfil repetido responde 409', async (t) => {
  const bd = simularRepositorio();
  t.after(bd.restaurar);

  await assert.rejects(
    new PerfilSocialService().crear({ redSocialId: 2, usuarioId: 1, urlPerfil: '' }),
    (error) => error.status === 409 || error.statusCode === 409 || /ya tiene un perfil/.test(error.message)
  );
  assert.equal(bd.llamadas.some(([n]) => n === 'insertar'), false);
});

test('actualizar y eliminar encuentran el perfil existente', async (t) => {
  const bd = simularRepositorio();
  t.after(bd.restaurar);
  const servicio = new PerfilSocialService();

  const actualizado = await servicio.actualizar('2', '1', 'https://x.com/ana.perez');
  assert.equal(actualizado.toJSON().urlPerfil, 'https://x.com/ana.perez');

  await servicio.eliminar('2', '1');
  assert.equal(bd.filas.has('2/1'), false);
});
