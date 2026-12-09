const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/commerce.validator');
const ctrl = require('../controllers/commerce.controller');

router.use(verifyToken, authorizeRoles(ROLES.CLIENT));

/**
 * @openapi
 * /api/commerce:
 *   get:
 *     tags: [Commerce Catalog]
 *     summary: Lista paginada de comercios activos para el cliente, con isFavorite en cada uno
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: commerceTypeId
 *         description: Filtra por tipo de comercio
 *         schema:
 *           type: string
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - in: query
 *         name: search
 *         description: Busca por nombre del comercio
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, createdAt]
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 */
router.get('/', v.commerceListRules, validate, ctrl.list);

/**
 * @openapi
 * /api/commerce/{id}/catalog:
 *   get:
 *     tags: [Commerce Catalog]
 *     summary: Catálogo de un comercio activo, con los productos activos agrupados por categoría
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comercio y categorías con sus productos
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: El comercio no existe o está inactivo
 */
router.get('/:id/catalog', v.commerceCatalogRules, validate, ctrl.catalog);

module.exports = router;
