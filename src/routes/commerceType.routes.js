const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const upload = require('../middlewares/upload');
const { ROLES } = require('../utils/constants');
const v = require('../validators/commerceType.validator');
const ctrl = require('../controllers/commerceType.controller');

const uploadIcon = upload('commerce-types').single('icon');
const adminOnly = [verifyToken, authorizeRoles(ROLES.ADMIN)];

/**
 * @openapi
 * /api/commerce-types:
 *   get:
 *     tags: [Commerce Types]
 *     summary: Lista paginada de tipos de comercio. Client recibe solo los activos (id, name, icon); Admin recibe todos con description, isActive y commercesCount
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
 *           enum: [name, createdAt]
 *       - $ref: '#/components/parameters/SortDirection'
 *       - in: query
 *         name: isActive
 *         description: Solo Admin
 *         schema:
 *           type: string
 *           enum: ['true', 'false']
 *     responses:
 *       200:
 *         description: Listado paginado
 *       400:
 *         description: Parámetros inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin o Client
 */
router.get('/', verifyToken, authorizeRoles(ROLES.ADMIN, ROLES.CLIENT), v.commerceTypeListRules, validate, ctrl.list);

/**
 * @openapi
 * /api/commerce-types/{id}:
 *   get:
 *     tags: [Commerce Types]
 *     summary: Obtiene un tipo de comercio (Admin)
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
 *         description: Tipo de comercio
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 *       404:
 *         description: No existe
 */
router.get('/:id', verifyToken, authorizeRoles(ROLES.ADMIN, ROLES.CLIENT), v.commerceTypeIdRules, validate, ctrl.getOne);

/**
 * @openapi
 * /api/commerce-types:
 *   post:
 *     tags: [Commerce Types]
 *     summary: Crea un tipo de comercio (Admin). El icono es obligatorio
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name, icon]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               icon:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Tipo de comercio creado
 *       400:
 *         description: Datos inválidos o imagen no permitida
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 *       409:
 *         description: Ya existe un tipo con ese nombre
 */
router.post('/', ...adminOnly, uploadIcon, v.commerceTypeCreateRules, validate, ctrl.create);

/**
 * @openapi
 * /api/commerce-types/{id}:
 *   put:
 *     tags: [Commerce Types]
 *     summary: Edita un tipo de comercio (Admin). El icono es opcional; si no se envía se conserva el actual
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               isActive:
 *                 type: boolean
 *               icon:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Tipo de comercio actualizado
 *       400:
 *         description: Datos inválidos
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 *       404:
 *         description: No existe
 *       409:
 *         description: Ya existe un tipo con ese nombre
 */
router.put('/:id', ...adminOnly, uploadIcon, v.commerceTypeUpdateRules, validate, ctrl.update);

/**
 * @openapi
 * /api/commerce-types/{id}:
 *   delete:
 *     tags: [Commerce Types]
 *     summary: Elimina definitivamente un tipo de comercio y, en cascada, sus comercios con productos, categorías, pedidos y favoritos (Admin)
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
 *         description: Eliminado
 *       400:
 *         description: id inválido
 *       401:
 *         description: Sin token o token inválido
 *       403:
 *         description: Solo Admin
 *       404:
 *         description: No existe
 *       409:
 *         description: No se puede eliminar sin borrar a medias (faltan módulos de los que depende la cascada)
 */
router.delete('/:id', ...adminOnly, v.commerceTypeIdRules, validate, ctrl.remove);

module.exports = router;
