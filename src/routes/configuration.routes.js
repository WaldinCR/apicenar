const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/orderConfig.validator');
const ctrl = require('../controllers/configuration.controller');

const adminOnly = [verifyToken, authorizeRoles(ROLES.ADMIN)];

/**
 * @openapi
 * /api/configurations:
 *   get:
 *     tags: [Configurations]
 *     summary: Lista las configuraciones del sistema
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [key, createdAt] }
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200: { description: Listado paginado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Admin }
 */
router.get('/', ...adminOnly, v.configListRules, validate, ctrl.list);

/**
 * @openapi
 * /api/configurations/{key}:
 *   get:
 *     tags: [Configurations]
 *     summary: Obtiene una configuracion por key (por ejemplo ITBIS)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: key, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Configuracion }
 *       404: { description: No existe }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Admin }
 *   put:
 *     tags: [Configurations]
 *     summary: Actualiza el valor de una configuracion (ITBIS entre 0 y 100)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: key, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               key: { type: string, example: ITBIS }
 *               value: { type: string, example: "18" }
 *     responses:
 *       200: { description: Actualizada }
 *       400: { description: Valor invalido }
 *       404: { description: No existe }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Admin }
 */
router.get('/:key', ...adminOnly, v.configKeyRules, validate, ctrl.getByKey);
router.put('/:key', ...adminOnly, v.configUpdateRules, validate, ctrl.update);

module.exports = router;
