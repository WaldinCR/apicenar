const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

// glob solo entiende "/" (en Windows path.join usa "\"), por eso se convierte
const routesGlob = path.join(__dirname, '..', 'routes', '*.js').replace(/\\/g, '/');

module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'ApiCenar', version: '1.0.0', description: 'API de pedidos de comida' },
    servers: [{ url: '/' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  // Cada archivo de rutas documenta sus endpoints con comentarios @openapi
  apis: [routesGlob],
});