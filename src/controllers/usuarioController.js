// Controlador de Usuario: interpreta la petición HTTP, delega en el service y arma la respuesta.
const { UsuarioService } = require('../services/usuarioService');

const usuarioService = new UsuarioService();

async function listar(req, res, next) {
  try {
    const usuarios = await usuarioService.listar();
    res.status(200).json(usuarios.map(u => u.toJSON()));
  } catch (error) { next(error); }
}

async function listarCompleto(req, res, next) {
  try {
    const usuarios = await usuarioService.listarCompleto();
    res.status(200).json(usuarios.map(u => u.toJSON()));
  } catch (error) { next(error); }
}

async function obtener(req, res, next) {
  try {
    const usuario = await usuarioService.obtenerDetalle(req.params.id);
    res.status(200).json(usuario.toJSON());
  } catch (error) { next(error); }
}

async function crear(req, res, next) {
  try {
    const usuario = await usuarioService.crear(req.body);
    res.status(201).json(usuario.toJSON());
  } catch (error) { next(error); }
}

async function actualizar(req, res, next) {
  try {
    const usuario = await usuarioService.actualizar(req.params.id, req.body);
    res.status(200).json(usuario.toJSON());
  } catch (error) { next(error); }
}

async function eliminar(req, res, next) {
  try {
    await usuarioService.eliminar(req.params.id);
    res.status(200).json({ mensaje: 'Usuario desactivado correctamente (borrado lógico)' });
  } catch (error) { next(error); }
}

module.exports = { listar, listarCompleto, obtener, crear, actualizar, eliminar };
