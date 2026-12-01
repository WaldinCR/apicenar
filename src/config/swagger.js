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
      // Parámetros comunes de todos los listados: $ref: '#/components/parameters/Page'
      parameters: {
        Page: { in: 'query', name: 'page', schema: { type: 'integer', minimum: 1, default: 1 } },
        PageSize: { in: 'query', name: 'pageSize', schema: { type: 'integer', minimum: 1, maximum: 100, default: 10 } },
        Search: { in: 'query', name: 'search', schema: { type: 'string' }, description: 'Texto a buscar' },
        SortBy: { in: 'query', name: 'sortBy', schema: { type: 'string' }, description: 'Campo por el que se ordena' },
        SortDirection: { in: 'query', name: 'sortDirection', schema: { type: 'string', enum: ['asc', 'desc'] } },
      },
    },
  },
  // Cada archivo de rutas documenta sus endpoints con comentarios @openapi
  apis: [routesGlob],
});