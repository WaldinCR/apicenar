const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/favorite.validator');
const ctrl = require('../controllers/favorite.controller');

router.use(verifyToken, authorizeRoles(ROLES.CLIENT));

/**
 * @openapi
 * /api/favorites:
 *   get:
 *     tags: [Favorites]
 *     summary: Lista paginada de mis comercios favoritos (solo comercios activos)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt]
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
router.get('/', v.favoriteListRules, validate, ctrl.list);

/**
 * @openapi
 * /api/favorites:
 *   post:
 *     tags: [Favorites]
 *     summary: Agrega un comercio activo a mis favoritos
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [commerceId]
 *             properties:
 *               commerceId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Agregado
 *       400:
 *         description: commerceId inválido o comercio inactivo
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: El comercio no existe
 *       409:
 *         description: Ya está en favoritos
 */
router.post('/', v.favoriteAddRules, validate, ctrl.add);

/**
 * @openapi
 * /api/favorites/{commerceId}:
 *   delete:
 *     tags: [Favorites]
 *     summary: Quita un comercio de mis favoritos
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: commerceId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Quitado
 *       400:
 *         description: commerceId inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: No estaba en tus favoritos
 */
router.delete('/:commerceId', v.favoriteCommerceRules, validate, ctrl.remove);

module.exports = router;
