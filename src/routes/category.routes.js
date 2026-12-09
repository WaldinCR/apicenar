const router = require('express').Router();
const verifyToken = require('../middlewares/verifyToken');
const authorizeRoles = require('../middlewares/authorizeRoles');
const validate = require('../middlewares/validate');
const { ROLES } = require('../utils/constants');
const v = require('../validators/catalog.validator');
const ctrl = require('../controllers/category.controller');

const commerceOnly = [verifyToken, authorizeRoles(ROLES.COMMERCE)];

/**
 * @openapi
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Categorias del comercio autenticado, con cantidad de productos
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/PageSize'
 *       - $ref: '#/components/parameters/Search'
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [name, createdAt] }
 *       - $ref: '#/components/parameters/SortDirection'
 *     responses:
 *       200: { description: Listado paginado }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   post:
 *     tags: [Categories]
 *     summary: Crea una categoria
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description]
 *             properties:
 *               name: { type: string, example: Pizzas }
 *               description: { type: string, example: Categoria de pizzas }
 *     responses:
 *       201: { description: Creada }
 *       400: { description: Datos invalidos }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/', ...commerceOnly, v.categoryListRules, validate, ctrl.list);
router.post('/', ...commerceOnly, v.categoryCreateRules, validate, ctrl.create);

/**
 * @openapi
 * /api/categories/{id}:
 *   get:
 *     tags: [Categories]
 *     summary: Categoria por id (solo del comercio autenticado)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Categoria }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   put:
 *     tags: [Categories]
 *     summary: Actualiza una categoria
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       200: { description: Actualizada }
 *       400: { description: Datos invalidos }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 *   delete:
 *     tags: [Categories]
 *     summary: Elimina una categoria (se bloquea si tiene productos asociados)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       204: { description: Eliminada }
 *       400: { description: Tiene productos asociados }
 *       404: { description: No existe o es de otro comercio }
 *       401: { description: Sin token o token invalido }
 *       403: { description: Solo Commerce }
 */
router.get('/:id', ...commerceOnly, v.categoryIdRules, validate, ctrl.getById);
router.put('/:id', ...commerceOnly, v.categoryUpdateRules, validate, ctrl.update);
router.delete('/:id', ...commerceOnly, v.categoryIdRules, validate, ctrl.remove);

module.exports = router;
