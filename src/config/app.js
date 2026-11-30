// Configuración principal de la aplicación Express: middlewares globales,
// montaje de rutas y manejo de errores. No inicia el servidor (ver src/index.js).
const express = require('express');
const cors = require('cors');
const environment = require('./environment');
const rutas = require('../routes');
const errorHandler = require('../middleware/errorHandler');

const app = express();

// CORS abierto para que el cliente (React Native / Postman / navegador) consuma la API.
app.use(cors());

// Permite que Express interprete automáticamente el body de las peticiones como JSON.
app.use(express.json());

// Ruta de verificación rápida (útil para confirmar que el servicio está arriba).
app.get('/', (req, res) => {
  res.json({ mensaje: 'Servicio de autenticación funcionando correctamente' });
});

// Todas las rutas de la API quedan bajo el prefijo /api
app.use('/api', rutas);

// Middleware para rutas que no coinciden con ningún endpoint definido.
app.use((req, res) => {
  res.status(404).json({ error: 'Recurso no encontrado', detalles: [] });
});

// Middleware de manejo de errores (siempre debe ir al final).
app.use(errorHandler);

module.exports = app;
