const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/address.validator');
const ctrl = require('../controllers/address.controller');

// Todo es solo para Client y solo sobre sus propias direcciones
router.use(verifyToken, authorizeRoles(ROLES.CLIENT));

/**
 * @openapi
 * /api/addresses:
 *   get:
 *     tags: [Addresses]
 *     summary: Lista paginada de mis direcciones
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
 *           enum: [label, createdAt]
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
router.get('/', v.addressListRules, validate, ctrl.list);

/**
 * @openapi
 * /api/addresses/{id}:
 *   get:
 *     tags: [Addresses]
 *     summary: Obtiene una de mis direcciones (una ajena responde 404)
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
 *         description: Dirección
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: No existe o no es tuya
 */
router.get('/:id', v.addressIdRules, validate, ctrl.getOne);

/**
 * @openapi
 * /api/addresses:
 *   post:
 *     tags: [Addresses]
 *     summary: Crea una dirección para el cliente autenticado
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [label, street, sector, city, reference]
 *             properties:
 *               label:
 *                 type: string
 *                 example: Casa
 *               street:
 *                 type: string
 *               sector:
 *                 type: string
 *               city:
 *                 type: string
 *               reference:
 *                 type: string
 *     responses:
 *       201:
 *         description: Dirección creada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 */
router.post('/', v.addressCreateRules, validate, ctrl.create);

/**
 * @openapi
 * /api/addresses/{id}:
 *   put:
 *     tags: [Addresses]
 *     summary: Edita una de mis direcciones (todos los campos son requeridos)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [label, street, sector, city, reference]
 *             properties:
 *               label:
 *                 type: string
 *               street:
 *                 type: string
 *               sector:
 *                 type: string
 *               city:
 *                 type: string
 *               reference:
 *                 type: string
 *     responses:
 *       200:
 *         description: Dirección actualizada
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: No existe o no es tuya
 */
router.put('/:id', v.addressUpdateRules, validate, ctrl.update);

/**
 * @openapi
 * /api/addresses/{id}:
 *   delete:
 *     tags: [Addresses]
 *     summary: Elimina una de mis direcciones (los pedidos ya hechos conservan su copia de la dirección)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Eliminada
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Client
 *       404:
 *         description: No existe o no es tuya
 */
router.delete('/:id', v.addressIdRules, validate, ctrl.remove);

module.exports = router;
