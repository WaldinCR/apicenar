const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// Aquí irán las rutas de cada módulo

// Ruta que no existe -> 404 en JSON
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// El manejador de errores SIEMPRE va al final
app.use(errorHandler);

module.exports = app;