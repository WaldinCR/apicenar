const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middlewares/errorHandler');
const securityHeaders = require('./middlewares/securityHeaders');

const app = express();

// Railway pone un proxy delante: así req.ip es la IP real del cliente (la usa el límite de intentos)
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(securityHeaders);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Imágenes subidas con Multer
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Documentación Swagger
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api/docs.json', (_req, res) => res.json(swaggerSpec));

app.use('/api', require('./routes'));

// Ruta que no existe -> 404 en JSON
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

// El manejador de errores SIEMPRE va al final
app.use(errorHandler);

module.exports = app;